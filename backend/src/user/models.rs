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
#[serde(rename_all = "camelCase")]
pub struct Theme {
<<<<<<< HEAD
    pub data_palette: i8,
    pub default_font: String,
    pub default_pattern_background: String,
    pub custom_bg_enabled: bool,
    pub custom_palette_enabled: bool,
    pub custom_colors: Value,
=======
    pub data_palette: Option<i8>,
    pub default_font: Option<String>,
    pub default_pattern_background: Option<String>,
    pub custom_bg_enabled: Option<bool>,
    pub custom_palette_enabled: Option<bool>,
    pub custom_colors: Option<Value>,
>>>>>>> f572e245c4afda0019cf057a82d9716aa9bc65a1
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[serde(rename_all = "camelCase")]
pub struct NotifSettings {
    pub mute_all_messages: Option<bool>,
    pub mute_group_messages: Option<bool>,
    pub mute_all_calls: Option<bool>,
    pub mute_group_calls: Option<bool>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[sqlx(type_name = "VARCHAR", rename_all = "lowercase")]
pub enum Visibility {
    Private,
    Friends,
    Public,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
pub enum ChatAvailability { Private, Friends }


#[skip_serializing_none]         
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[serde(deny_unknown_fields)] 
pub struct UserSettings {
    pub theme_preferences: Option<SqlxJson<Theme>>,
    pub notification_preferences: Option<SqlxJson<NotifSettings>>,
    pub email_visibility: Option<Visibility>,
    pub description_visibility: Option<Visibility>,
    pub convo_delete_enabled: Option<bool>,
    pub convo_delete_message: Option<String>,
    pub new_chat_availability: Option<ChatAvailability>
}


impl UserSettings {
    pub fn to_columns(&self) -> (Vec<String>, Vec<String>) {
        let Ok(Value::Object(map)) = serde_json::to_value(self) else {
            return (vec![], vec![]);
        };

        let mut columns = Vec::with_capacity(map.len());
        let mut values = Vec::with_capacity(map.len());

        for (key, value) in map {
            columns.push(key);
            values.push(match value {
                Value::String(s) => s,
                Value::Bool(b) => (b as u8).to_string(),
                other => other.to_string(),
            });
        }
        (columns, values)
    }
}