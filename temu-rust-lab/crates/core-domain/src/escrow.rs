use argon2::{
    password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Algorithm, Argon2, Params, Version,
};
use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::Sha256;
use thiserror::Error;

type HmacSha256 = Hmac<Sha256>;

pub const ESCROW_MAX_PIN_ATTEMPTS: u8 = 5;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EscrowStatus {
    Created,
    FundedHeld,
    InTransit,
    ReleasedToSeller,
    LockedTooManyAttempts,
    Expired,
    Disputed,
    Refunded,
}

#[derive(Debug, Error, PartialEq, Eq)]
pub enum EscrowError {
    #[error("el PIN debe tener exactamente 6 dígitos numéricos")]
    InvalidPinFormat,
    #[error("transición de estado inválida")]
    InvalidStateTransition,
    #[error("orden expirada")]
    OrderExpired,
    #[error("orden bloqueada por exceso de intentos fallidos")]
    OrderLocked,
    #[error("PIN incorrecto")]
    InvalidPin,
    #[error("error interno de criptografía")]
    CryptoFailure,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EscrowOrder {
    pub order_id: String,
    pub idempotency_key: String,
    pub buyer_id: String,
    pub total_cop: i64,
    pub status: EscrowStatus,
    pub pin_hash_phc: String,
    pub failed_attempts: u8,
    pub max_attempts: u8,
    pub created_at_unix: i64,
    pub expires_at_unix: i64,
}

fn validate_six_digit_pin(pin: &str) -> Result<(), EscrowError> {
    if pin.len() != 6 || !pin.bytes().all(|b| b.is_ascii_digit()) {
        return Err(EscrowError::InvalidPinFormat);
    }
    Ok(())
}

fn peppered_pin(pin: &str, pepper: &[u8]) -> Result<Vec<u8>, EscrowError> {
    let mut mac = HmacSha256::new_from_slice(pepper).map_err(|_| EscrowError::CryptoFailure)?;
    mac.update(pin.as_bytes());
    Ok(mac.finalize().into_bytes().to_vec())
}

fn build_argon2() -> Result<Argon2<'static>, EscrowError> {
    let params = Params::new(19_456, 2, 1, None).map_err(|_| EscrowError::CryptoFailure)?;
    Ok(Argon2::new(Algorithm::Argon2id, Version::V0x13, params))
}

pub fn hash_escrow_pin(pin: &str, pepper: &[u8]) -> Result<String, EscrowError> {
    validate_six_digit_pin(pin)?;
    let keyed = peppered_pin(pin, pepper)?;
    let mut salt_bytes = [0u8; 16];
    getrandom::getrandom(&mut salt_bytes).map_err(|_| EscrowError::CryptoFailure)?;
    let salt = SaltString::encode_b64(&salt_bytes).map_err(|_| EscrowError::CryptoFailure)?;
    let argon2 = build_argon2()?;
    let hash = argon2
        .hash_password(&keyed, &salt)
        .map_err(|_| EscrowError::CryptoFailure)?;
    Ok(hash.to_string())
}

impl EscrowOrder {
    pub fn new(
        order_id: String,
        idempotency_key: String,
        buyer_id: String,
        total_cop: i64,
        pin: &str,
        pepper: &[u8],
        now_unix: i64,
        ttl_seconds: i64,
    ) -> Result<Self, EscrowError> {
        let pin_hash_phc = hash_escrow_pin(pin, pepper)?;
        Ok(Self {
            order_id,
            idempotency_key,
            buyer_id,
            total_cop,
            status: EscrowStatus::Created,
            pin_hash_phc,
            failed_attempts: 0,
            max_attempts: ESCROW_MAX_PIN_ATTEMPTS,
            created_at_unix: now_unix,
            expires_at_unix: now_unix.saturating_add(ttl_seconds),
        })
    }

    pub fn mark_funded(&mut self) -> Result<(), EscrowError> {
        if self.status != EscrowStatus::Created {
            return Err(EscrowError::InvalidStateTransition);
        }
        self.status = EscrowStatus::FundedHeld;
        Ok(())
    }

    pub fn mark_in_transit(&mut self) -> Result<(), EscrowError> {
        if self.status != EscrowStatus::FundedHeld {
            return Err(EscrowError::InvalidStateTransition);
        }
        self.status = EscrowStatus::InTransit;
        Ok(())
    }

    pub fn verify_pin_and_release(
        &mut self,
        pin: &str,
        pepper: &[u8],
        now_unix: i64,
    ) -> Result<(), EscrowError> {
        if self.status == EscrowStatus::LockedTooManyAttempts {
            return Err(EscrowError::OrderLocked);
        }
        if now_unix > self.expires_at_unix {
            self.status = EscrowStatus::Expired;
            return Err(EscrowError::OrderExpired);
        }
        if self.status != EscrowStatus::FundedHeld && self.status != EscrowStatus::InTransit {
            return Err(EscrowError::InvalidStateTransition);
        }
        if validate_six_digit_pin(pin).is_err() {
            return self.record_failed_attempt();
        }

        let keyed = peppered_pin(pin, pepper)?;
        let parsed = PasswordHash::new(&self.pin_hash_phc).map_err(|_| EscrowError::CryptoFailure)?;
        if Argon2::default().verify_password(&keyed, &parsed).is_ok() {
            self.status = EscrowStatus::ReleasedToSeller;
            Ok(())
        } else {
            self.record_failed_attempt()
        }
    }

    fn record_failed_attempt(&mut self) -> Result<(), EscrowError> {
        self.failed_attempts = self.failed_attempts.saturating_add(1);
        if self.failed_attempts >= self.max_attempts {
            self.status = EscrowStatus::LockedTooManyAttempts;
            return Err(EscrowError::OrderLocked);
        }
        Err(EscrowError::InvalidPin)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const TEST_PEPPER: &[u8] = b"veloza_lab_test_pepper_32_bytes!";

    #[test]
    fn escrow_releases_on_valid_pin() {
        let mut order = EscrowOrder::new(
            "ord-1".into(),
            "idem-1".into(),
            "buyer-1".into(),
            70_787,
            "482910",
            TEST_PEPPER,
            1_700_000_000,
            3600,
        )
        .expect("order created");

        order.mark_funded().unwrap();
        order.mark_in_transit().unwrap();
        order
            .verify_pin_and_release("482910", TEST_PEPPER, 1_700_000_100)
            .expect("valid pin releases");
        assert_eq!(order.status, EscrowStatus::ReleasedToSeller);
    }

    #[test]
    fn escrow_locks_after_five_failed_attempts() {
        let mut order = EscrowOrder::new(
            "ord-2".into(),
            "idem-2".into(),
            "buyer-1".into(),
            50_000,
            "123456",
            TEST_PEPPER,
            1_700_000_000,
            3600,
        )
        .unwrap();
        order.mark_funded().unwrap();

        for _ in 0..4 {
            let res = order.verify_pin_and_release("000000", TEST_PEPPER, 1_700_000_010);
            assert_eq!(res, Err(EscrowError::InvalidPin));
        }
        let fifth = order.verify_pin_and_release("000000", TEST_PEPPER, 1_700_000_020);
        assert_eq!(fifth, Err(EscrowError::OrderLocked));
        assert_eq!(order.status, EscrowStatus::LockedTooManyAttempts);

        // Even the right PIN cannot unlock once locked
        let after_lock = order.verify_pin_and_release("123456", TEST_PEPPER, 1_700_000_030);
        assert_eq!(after_lock, Err(EscrowError::OrderLocked));
    }

    #[test]
    fn escrow_rejects_expired_order() {
        let mut order = EscrowOrder::new(
            "ord-3".into(),
            "idem-3".into(),
            "buyer-1".into(),
            25_000,
            "654321",
            TEST_PEPPER,
            1_700_000_000,
            60,
        )
        .unwrap();
        order.mark_funded().unwrap();

        let res = order.verify_pin_and_release("654321", TEST_PEPPER, 1_700_000_100);
        assert_eq!(res, Err(EscrowError::OrderExpired));
        assert_eq!(order.status, EscrowStatus::Expired);
    }
}
