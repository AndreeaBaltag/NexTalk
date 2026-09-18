use serde::{ Deserialize, Serialize };
use sqlx::types::Json as SqlxJson;
use serde_json::Value;

#[derive(Serialize)]
pub struct GlobalUserInfo {
    pub username: String,
    pub preferences: SqlxJson<Value>,
    pub description: Option<String>,
    pub phone_number: Option<String>,
    pub notification_preferences: SqlxJson<Value>
}

pub struct UserProfile {
    pub username: String, 
    pub description: Option<String>, 
    pub phone_number: Option<String>,
    pub preferences: SqlxJson<Value>,
    pub notification_preferences: SqlxJson<Value>
}

#[derive(Deserialize)]
pub struct ChangeUsernameRequest {
    pub username: String,
}
#[derive(Deserialize)]
pub struct ChangeDescriptionRequest {
    pub description: String,
}

#[derive(Deserialize)]
pub struct ChangePasswordRequest {
    pub password: String,
    pub confirmPassword: String,
}
#[derive(Deserialize)]
pub struct DeleteAccountRequest {
    pub password: String,
}

#[derive(Deserialize)]
pub struct NotifSettingsRequest {
    pub muteAllMessages: bool,
    pub muteGroupMessages: bool,
    pub muteAllCalls: bool,
    pub muteGroupCalls: bool
}