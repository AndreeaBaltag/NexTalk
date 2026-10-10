use serde::{Deserialize, Serialize};
use serde_json::Value;
use serde_with::skip_serializing_none;
use sqlx::types::Json as SqlxJson;


use crate::friends::models::FriendRequestStatus;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
pub struct UserProfile {
    pub username: String,
    pub description: Option<String>,
    pub phone_number: Option<String>,
}

pub struct User {
    pub user_id: String,
    pub username: String,
    pub friend_request_status: FriendRequestStatus,
}

#[derive(Deserialize)]
pub struct ChangePasswordRequest {
    pub current_password: String,
    pub new_password: String,
}

#[derive(Deserialize)]
pub struct SearchUsersRequest {
    pub username: String,
}

#[derive(Serialize)]
pub struct SearchUsersResponse {
    pub username: String,
    pub photo_base64: Option<String>,
    pub friend_request_status: FriendRequestStatus,
}

#[derive(Deserialize)]

pub struct ChangeAssetRequest {
    pub new_asset: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
pub struct Theme {
    pub data_palette: i16,
    pub default_font: String,
    pub default_pattern_background: String,
    pub custom_bg_enabled: bool,
    pub custom_palette_enabled: bool,
    pub custom_colors: Value,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
pub struct NotifSettings {
    pub mute_all_messages: bool,
    pub mute_group_messages: bool,
    pub mute_all_calls: bool,
    pub mute_group_calls: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[sqlx(type_name = "VARCHAR", rename_all = "lowercase")]
pub enum Visibility {
    Private,
    Friends,
    Public,
}



pub struct User {
    pub user_id: String,
    pub username: String,
    pub friend_request_status: Option<FriendRequestStatus> 
}


#[derive(Deserialize)]
pub struct SearchUsersRequest {
    pub username: String
}

#[derive(Serialize)]
pub struct SearchUsersResponse {
    pub username: String,
    pub photo_base64: Option<String>,
    pub friend_request_status: Option<FriendRequestStatus> 
}