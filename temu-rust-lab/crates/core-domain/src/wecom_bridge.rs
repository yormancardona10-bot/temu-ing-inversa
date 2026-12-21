use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WecomTableName {
    Products,
    Categories,
    CartItems,
    EscrowOrders,
    ChatMessages,
    DlpEvents,
    SyncOutbox,
    AuthSessions,
    PromoSlots,
    UserPreferences,
}

impl WecomTableName {
    pub const ALL: [Self; 10] = [
        Self::Products,
        Self::Categories,
        Self::CartItems,
        Self::EscrowOrders,
        Self::ChatMessages,
        Self::DlpEvents,
        Self::SyncOutbox,
        Self::AuthSessions,
        Self::PromoSlots,
        Self::UserPreferences,
    ];

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Products => "products",
            Self::Categories => "categories",
            Self::CartItems => "cart_items",
            Self::EscrowOrders => "escrow_orders",
            Self::ChatMessages => "chat_messages",
            Self::DlpEvents => "dlp_events",
            Self::SyncOutbox => "sync_outbox",
            Self::AuthSessions => "auth_sessions",
            Self::PromoSlots => "promo_slots",
            Self::UserPreferences => "user_preferences",
        }
    }

    pub fn from_table_name(name: &str) -> Option<Self> {
        match name {
            "products" => Some(Self::Products),
            "categories" => Some(Self::Categories),
            "cart_items" => Some(Self::CartItems),
            "escrow_orders" => Some(Self::EscrowOrders),
            "chat_messages" => Some(Self::ChatMessages),
            "dlp_events" => Some(Self::DlpEvents),
            "sync_outbox" => Some(Self::SyncOutbox),
            "auth_sessions" => Some(Self::AuthSessions),
            "promo_slots" => Some(Self::PromoSlots),
            "user_preferences" => Some(Self::UserPreferences),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SyncEnvelope<T> {
    pub table: WecomTableName,
    pub record_id: String,
    pub updated_at_unix: i64,
    pub version: u32,
    pub payload: T,
}

pub trait OfflineSyncRecord: Sized {
    const TABLE: WecomTableName;

    fn record_id(&self) -> &str;

    fn updated_at_unix(&self) -> i64;

    fn version(&self) -> u32;

    fn into_sync_envelope(self) -> SyncEnvelope<Self> {
        SyncEnvelope {
            table: Self::TABLE,
            record_id: self.record_id().to_string(),
            updated_at_unix: self.updated_at_unix(),
            version: self.version(),
            payload: self,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
    struct SampleRecord {
        id: String,
        amount_cop: i64,
        updated_at_unix: i64,
        version: u32,
    }

    impl OfflineSyncRecord for SampleRecord {
        const TABLE: WecomTableName = WecomTableName::EscrowOrders;

        fn record_id(&self) -> &str {
            &self.id
        }

        fn updated_at_unix(&self) -> i64 {
            self.updated_at_unix
        }

        fn version(&self) -> u32 {
            self.version
        }
    }

    #[test]
    fn table_names_match_dexie_schema() {
        let names: Vec<&str> = WecomTableName::ALL.iter().map(|t| t.as_str()).collect();
        assert_eq!(
            names,
            vec![
                "products",
                "categories",
                "cart_items",
                "escrow_orders",
                "chat_messages",
                "dlp_events",
                "sync_outbox",
                "auth_sessions",
                "promo_slots",
                "user_preferences",
            ]
        );
        for table in WecomTableName::ALL {
            assert_eq!(WecomTableName::from_table_name(table.as_str()), Some(table));
        }
        assert_eq!(WecomTableName::from_table_name("unknown"), None);
    }

    #[test]
    fn envelope_roundtrips_as_integer_json() {
        let record = SampleRecord {
            id: "order-001".to_string(),
            amount_cop: 70_787,
            updated_at_unix: 1_735_689_600,
            version: 3,
        };
        let envelope = record.clone().into_sync_envelope();

        assert_eq!(envelope.table, WecomTableName::EscrowOrders);
        assert_eq!(envelope.record_id, "order-001");
        assert_eq!(envelope.updated_at_unix, 1_735_689_600);
        assert_eq!(envelope.version, 3);

        let json = serde_json::to_string(&envelope).expect("serialize envelope");
        assert!(json.contains("\"table\":\"escrow_orders\""));
        assert!(!json.contains('.'));

        let decoded: SyncEnvelope<SampleRecord> =
            serde_json::from_str(&json).expect("deserialize envelope");
        assert_eq!(decoded, envelope);
    }
}
