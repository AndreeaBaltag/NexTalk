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
    pub current_password: String,
    pub new_password: String,
}

#[derive(Deserialize)]
pub struct NotifSettingsRequest {
    pub mute_all_messages: bool,
    pub mute_group_messages: bool,
    pub mute_all_calls: bool,
    pub mute_group_calls: bool
}
