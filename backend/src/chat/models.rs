use serde::{ Serialize, Deserialize };
use serde_with::skip_serializing_none;
use sqlx::types::Json as SqlxJson;

#[derive(Deserialize)]
pub struct ChatBackgroundRequest {
    pub chat_id: String
}


#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[serde(rename_all = "camelCase")]
pub struct ChatTheme {
    pub data_pallete: Option<i8>,
    pub default_font: Option<String>,
    pub default_pattern_background: Option<String>,
    pub custom_bg_enabled: Option<bool>,
    pub custom_pallete_enabled: Option<bool>
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[serde(rename_all = "camelCase")]
pub struct ChatColors {
    pub array: Vec<String>
}


#[skip_serializing_none]         
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[serde(deny_unknown_fields)] 
pub struct ChatSettings {
    pub chat_theme: Option<SqlxJson<ChatTheme>>,
    pub custom_colors: Option<SqlxJson<ChatColors>>
}