use serde::{Deserialize, Serialize};
use subtle::ConstantTimeEq;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SyntheticOption {
    pub option_id: String,
    pub masked_label: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StepUpChallenge {
    pub challenge_id: String,
    pub prompt: String,
    pub options: Vec<SyntheticOption>,
    pub expires_at_unix: i64,
}

pub type AuthChallengeQuestion = StepUpChallenge;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StepUpVerifyRequest {
    pub challenge_id: String,
    pub selected_option_id: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StepUpVerifyResponse {
    pub verified: bool,
    pub message: String,
}

pub fn build_synthetic_step_up_challenge(
    challenge_id: String,
    expires_at_unix: i64,
) -> (StepUpChallenge, String) {
    let options = vec![
        SyntheticOption {
            option_id: "opt-a".to_string(),
            masked_label: "Calle Ficticia 101 # 2*-3*, Ciudad Alfa".to_string(),
        },
        SyntheticOption {
            option_id: "opt-b".to_string(),
            masked_label: "Avenida Ejemplo 45 # 1*-0*, Sector Beta".to_string(),
        },
        SyntheticOption {
            option_id: "opt-c".to_string(),
            masked_label: "Carrera Simulada 88 # 0*-1*, Zona Gamma".to_string(),
        },
        SyntheticOption {
            option_id: "opt-d".to_string(),
            masked_label: "Transversal Prueba 14 # 3*-5*, Distrito Delta".to_string(),
        },
    ];

    let challenge = StepUpChallenge {
        challenge_id,
        prompt: "Por tu seguridad en Veloza Lab, confirma la dirección sintética asociada a tu cuenta de prueba:".to_string(),
        options,
        expires_at_unix,
    };

    (challenge, "opt-b".to_string())
}

pub fn verify_step_up_answer(
    expected_option_id: &str,
    selected_option_id: &str,
    now_unix: i64,
    expires_at_unix: i64,
) -> StepUpVerifyResponse {
    if now_unix > expires_at_unix {
        return StepUpVerifyResponse {
            verified: false,
            message: "No pudimos completar la verificación. Intenta nuevamente más tarde.".to_string(),
        };
    }

    let is_match = expected_option_id.as_bytes().len() == selected_option_id.as_bytes().len()
        && bool::from(
            expected_option_id
                .as_bytes()
                .ct_eq(selected_option_id.as_bytes()),
        );

    if is_match {
        StepUpVerifyResponse {
            verified: true,
            message: "Verificación completada.".to_string(),
        }
    } else {
        // Respuesta neutra para evitar enumeración o filtrado de información
        StepUpVerifyResponse {
            verified: false,
            message: "No pudimos completar la verificación. Verifica tu selección e intenta de nuevo.".to_string(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn synthetic_challenge_has_four_options_and_verifies_neutrally() {
        let (challenge, expected) = build_synthetic_step_up_challenge("chg-1".into(), 1_700_001_000);
        assert_eq!(challenge.options.len(), 4);

        let ok = verify_step_up_answer(&expected, "opt-b", 1_700_000_000, challenge.expires_at_unix);
        assert!(ok.verified);

        let fail = verify_step_up_answer(&expected, "opt-a", 1_700_000_000, challenge.expires_at_unix);
        assert!(!fail.verified);
    }
}
