use sqlx::{types::Json as SqlxJson, MySqlPool};
use serde_json::{Value};

pub async fn verify_chat_membership(pool: &MySqlPool, user_id: &str, chat_id: &str) -> Result<bool, sqlx::Error> {

    let result = sqlx::query!(
        "SELECT membership_id FROM membership WHERE chat_id = ? AND user_id = ?", chat_id, user_id)
        .fetch_optional(pool).await?;

    Ok(result.is_some())
}