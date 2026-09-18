use serde::{ Serialize };
use sqlx::types::Json as SqlxJson;
use serde_json::Value;

#[derive(Serialize)]
pub struct GlobalUserInfo {
    pub username: String,
    pub preferences: SqlxJson<Value>,
    pub description: Option<String>,
    pub phone_number: Option<String>
}

