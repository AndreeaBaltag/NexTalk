use serde::{ Deserialize };

#[derive(Deserialize)]
pub struct ChatBackgroundRequest {
    pub chat_id: String
}


