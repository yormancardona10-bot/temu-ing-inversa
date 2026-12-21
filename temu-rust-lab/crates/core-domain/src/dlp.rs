use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DlpViolationKind {
    ExternalPhone,
    ExternalEmail,
    ExternalLink,
    OffPlatformPayment,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DlpScanResult {
    pub is_clean: bool,
    pub violations: Vec<DlpViolationKind>,
    pub masked_text: String,
}

const REDACTED: &str = "[REDACTADO]";

const PAYMENT_KEYWORDS: &[&str] = &[
    "transferencia directa",
    "nequi directo",
    "daviplata directo",
    "pago por fuera",
];

pub fn scan_dlp_violations(input: &str) -> DlpScanResult {
    let mut violations = Vec::new();
    let mut ranges: Vec<(usize, usize)> = Vec::new();

    detect_phone_numbers(input, &mut violations, &mut ranges);
    detect_tokens(input, &mut violations, &mut ranges);
    detect_payment_keywords(input, &mut violations, &mut ranges);

    let is_clean = violations.is_empty();
    let masked_text = if is_clean {
        input.to_string()
    } else {
        mask_ranges(input, ranges)
    };

    DlpScanResult {
        is_clean,
        violations,
        masked_text,
    }
}

fn push_violation(violations: &mut Vec<DlpViolationKind>, kind: DlpViolationKind) {
    if !violations.contains(&kind) {
        violations.push(kind);
    }
}

fn detect_phone_numbers(
    input: &str,
    violations: &mut Vec<DlpViolationKind>,
    ranges: &mut Vec<(usize, usize)>,
) {
    let bytes = input.as_bytes();
    let mut index = 0;

    while index < bytes.len() {
        if bytes[index].is_ascii_digit() {
            let start = index;
            while index < bytes.len() && bytes[index].is_ascii_digit() {
                index += 1;
            }
            if index - start >= 7 {
                push_violation(violations, DlpViolationKind::ExternalPhone);
                ranges.push((start, index));
            }
        } else {
            index += 1;
        }
    }
}

fn detect_tokens(
    input: &str,
    violations: &mut Vec<DlpViolationKind>,
    ranges: &mut Vec<(usize, usize)>,
) {
    let bytes = input.as_bytes();
    let mut index = 0;

    while index < bytes.len() {
        while index < bytes.len() && bytes[index].is_ascii_whitespace() {
            index += 1;
        }
        let start = index;
        while index < bytes.len() && !bytes[index].is_ascii_whitespace() {
            index += 1;
        }
        if start == index {
            continue;
        }

        let token = &input[start..index];
        let trimmed = token.trim_matches(|c: char| {
            matches!(
                c,
                ',' | ';' | '.' | ':' | ')' | '(' | '[' | ']' | '<' | '>' | '"' | '\''
            )
        });
        let leading = token.len() - token.trim_start_matches(|c: char| {
            matches!(
                c,
                ',' | ';' | '.' | ':' | ')' | '(' | '[' | ']' | '<' | '>' | '"' | '\''
            )
        }).len();
        let token_start = start + leading;
        let token_end = token_start + trimmed.len();

        let has_email = detect_email(trimmed);
        let has_link = detect_link(trimmed);

        if has_email || has_link {
            if has_email {
                push_violation(violations, DlpViolationKind::ExternalEmail);
            }
            if has_link {
                push_violation(violations, DlpViolationKind::ExternalLink);
            }
            ranges.push((token_start, token_end));
        }
    }
}

fn detect_email(token: &str) -> bool {
    let Some(at) = token.find('@') else {
        return false;
    };
    if at == 0 {
        return false;
    }
    let domain = &token[at + 1..];
    let Some(dot) = domain.find('.') else {
        return false;
    };
    dot > 0 && dot + 1 < domain.len()
}

fn detect_link(token: &str) -> bool {
    let lower = token.to_ascii_lowercase();
    lower.contains("wa.me")
        || lower.contains("t.me")
        || lower.contains("http://")
        || lower.contains("https://")
        || lower.starts_with("http")
}

fn detect_payment_keywords(
    input: &str,
    violations: &mut Vec<DlpViolationKind>,
    ranges: &mut Vec<(usize, usize)>,
) {
    for keyword in PAYMENT_KEYWORDS {
        for (start, end) in find_ascii_case_insensitive(input, keyword) {
            push_violation(violations, DlpViolationKind::OffPlatformPayment);
            ranges.push((start, end));
        }
    }
}

fn find_ascii_case_insensitive(haystack: &str, needle: &str) -> Vec<(usize, usize)> {
    let needle_bytes = needle.as_bytes();
    if needle_bytes.is_empty() || needle_bytes.len() > haystack.len() {
        return Vec::new();
    }

    let haystack_bytes = haystack.as_bytes();
    let mut matches = Vec::new();
    let mut index = 0;

    while index + needle_bytes.len() <= haystack_bytes.len() {
        let candidate = &haystack_bytes[index..index + needle_bytes.len()];
        if candidate.eq_ignore_ascii_case(needle_bytes) {
            matches.push((index, index + needle_bytes.len()));
            index += needle_bytes.len();
        } else {
            index += 1;
        }
    }

    matches
}

fn mask_ranges(input: &str, mut ranges: Vec<(usize, usize)>) -> String {
    if ranges.is_empty() {
        return input.to_string();
    }

    ranges.sort_unstable_by_key(|(start, _)| *start);
    let mut merged: Vec<(usize, usize)> = Vec::with_capacity(ranges.len());
    for (start, end) in ranges {
        if let Some(last) = merged.last_mut() {
            if start <= last.1 {
                if end > last.1 {
                    last.1 = end;
                }
                continue;
            }
        }
        merged.push((start, end));
    }

    let mut masked = String::with_capacity(input.len());
    let mut cursor = 0;
    for (start, end) in merged {
        masked.push_str(&input[cursor..start]);
        masked.push_str(REDACTED);
        cursor = end;
    }
    masked.push_str(&input[cursor..]);
    masked
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clean_message_has_no_violations() {
        let input = "Hola, quiero comprar un producto en Veloza Lab.";
        let result = scan_dlp_violations(input);

        assert!(result.is_clean);
        assert!(result.violations.is_empty());
        assert_eq!(result.masked_text, input);
    }

    #[test]
    fn detects_and_masks_phone_number() {
        let result = scan_dlp_violations("Llama al 3001234567 para coordinar");

        assert!(!result.is_clean);
        assert!(result.violations.contains(&DlpViolationKind::ExternalPhone));
        assert!(!result.masked_text.contains("3001234567"));
        assert!(result.masked_text.contains(REDACTED));
    }

    #[test]
    fn detects_and_masks_email() {
        let result = scan_dlp_violations("Escribe a vendedor@example.com");

        assert!(!result.is_clean);
        assert!(result.violations.contains(&DlpViolationKind::ExternalEmail));
        assert!(!result.masked_text.contains("vendedor@example.com"));
    }

    #[test]
    fn detects_and_masks_external_links() {
        let result = scan_dlp_violations("Mira https://example.com o wa.me/573001234567");

        assert!(!result.is_clean);
        assert!(result.violations.contains(&DlpViolationKind::ExternalLink));
        assert!(!result.masked_text.contains("https://example.com"));
        assert!(!result.masked_text.contains("wa.me"));
    }

    #[test]
    fn detects_case_insensitive_payment_keywords() {
        let result = scan_dlp_violations("Hagamos TRANSFERENCIA DIRECTA y pago por fuera");

        assert!(!result.is_clean);
        assert!(result
            .violations
            .contains(&DlpViolationKind::OffPlatformPayment));
        assert!(!result.masked_text.to_ascii_lowercase().contains("transferencia directa"));
        assert!(!result.masked_text.to_ascii_lowercase().contains("pago por fuera"));
    }

    #[test]
    fn short_digit_sequence_is_clean() {
        let result = scan_dlp_violations("Pedido 123456 confirmado");

        assert!(result.is_clean);
        assert_eq!(result.masked_text, "Pedido 123456 confirmado");
    }

    #[test]
    fn reports_all_violation_kinds_once() {
        let input = "Llama 3001234567, correo a@b.co, link https://veloza.example y transferencia directa";
        let result = scan_dlp_violations(input);

        assert!(!result.is_clean);
        assert_eq!(result.violations.len(), 4);
        assert!(result.violations.contains(&DlpViolationKind::ExternalPhone));
        assert!(result.violations.contains(&DlpViolationKind::ExternalEmail));
        assert!(result.violations.contains(&DlpViolationKind::ExternalLink));
        assert!(result
            .violations
            .contains(&DlpViolationKind::OffPlatformPayment));
    }
}
