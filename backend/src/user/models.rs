use axum::middleware::FromExtractorLayer;
use serde::{ Deserialize, Serialize };
use sqlx::types::Json as SqlxJson;
use serde_json::Value;

use crate::friends::models::FriendRequestStatus;

#[derive(Serialize)]
pub struct GlobalUserInfo {
    pub username: String,
    pub preferences: SqlxJson<Value>,
    pub description: Option<String>,
    pub phone_number: Option<String>,
    pub notification_preferences: SqlxJson<Value>,
    pub global_conversation_autodelete: bool,
    pub global_conversation_autodelete_message: String,
    pub new_chat_availability: String,
}

pub struct UserProfile {
    pub username: String, 
    pub description: Option<String>, 
    pub phone_number: Option<String>,
    pub preferences: SqlxJson<Value>,
    pub notification_preferences: SqlxJson<Value>,
    pub global_conversation_autodelete: bool,
    pub global_conversation_autodelete_message: String,
    pub new_chat_availability: String,
}

#[derive(Deserialize)]
pub struct ChangeUsernameRequest {
    pub username: String,
} // to wipe out
#[derive(Deserialize)]
pub struct ChangeDescriptionRequest {
    pub description: String,
} // to wipe out

#[derive(Deserialize)]
pub struct ChangePasswordRequest {
    pub current_password: String,
    pub new_password: String,
}

#[derive(Deserialize)]
pub struct NotifSettingsRequest {
    pub muteAllMessages: bool,
    pub muteGroupMessages: bool,
    pub muteAllCalls: bool,
    pub muteGroupCalls: bool
}

#[derive(Deserialize)]
pub struct ChangeThemeRequest {
    pub dataPalette: i16,
    pub defaultFont: String,
    pub defaultPatternBackground: String,
    pub customBgEnabled: bool,
    pub customPaletteEnabled: bool,
    pub customColors: Value, 
}

#[derive(Deserialize)] 
pub struct GlobalConvSettings {
    pub newConvRequests: String,
    #[serde(default)]
    pub autoDeleteOnMessage: bool,
    #[serde(default)]
    pub autoDeleteMessage: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[sqlx(type_name = "VARCHAR", rename_all = "lowercase")]
pub enum Visibility { Private, Friends, Public }

#[derive(Deserialize, Serialize)]
pub struct PrivacySettings {
    pub email_visibility: Visibility, 
    pub description_visibility: Visibility
}



pub struct User {
    pub user_id: String,
    pub username: String,
    pub friend_request_status: FriendRequestStatus
}


#[derive(Deserialize)]
pub struct SearchUsersRequest {
    pub username: String
}

#[derive(Serialize)]
pub struct SearchUsersResponse {
    pub username: String,
    pub photo_base64: Option<String>,
    pub friend_request_status: FriendRequestStatus
}

#[derive(Deserialize)]

pub struct ChangeAssetRequest {
    pub new_asset : String
}