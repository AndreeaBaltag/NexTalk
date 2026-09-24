use serde::{ Deserialize, Serialize };
use sqlx::types::Json as SqlxJson;
use serde_json::Value;

#[derive(Deserialize)]
pub struct ChatBackgroundRequest {
    pub chat_id: String
}


