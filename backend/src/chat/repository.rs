use crate::chat::models::{ChatColors, ChatSettings, ChatTheme};
use sqlx::{MySqlPool, types::Json as SqlxJson};

pub async fn verify_chat_membership(pool: &MySqlPool, user_id: &str, chat_id: &str) -> Result<bool, sqlx::Error> {
    let result = sqlx::query!(
        "SELECT membership_id FROM membership WHERE chat_id = ? AND user_id = ?",
        chat_id,
        user_id
    )
    .fetch_optional(pool)
    .await?;

    Ok(result.is_some())
}

pub async fn get_chat_settings(pool: &MySqlPool, user_id: &str, chat_id: &str) -> Result<Option<ChatSettings>, sqlx::Error> {
    sqlx::query_as!(
        ChatSettings,
        r#"SELECT 
                chat_theme      AS "chat_theme: SqlxJson<ChatTheme>",
                custom_colors   AS "custom_colors: SqlxJson<ChatColors>"
            FROM chat_settings
            JOIN membership on membership.chat_id = chat_settings.chat_id
            WHERE membership.user_id = ? AND chat_settings.chat_id = ?"#,
        user_id,
        chat_id
    )
    .fetch_optional(pool)
    .await
}

pub async fn set_chat_settings(
    pool: &MySqlPool, user_id: &str, chat_id: &str, theme: &ChatTheme, colors: &ChatColors,
) -> Result<bool, sqlx::Error> {
    let result = sqlx::query!(
        "UPDATE chat_settings SET chat_theme = ?, custom_colors = ?
            WHERE chat_id = ?
            AND EXISTS (
                SELECT 1 from membership
                WHERE membership.chat_id = chat_settings.chat_id AND membership.user_id = ?
            )",
        SqlxJson(theme) as _,
        SqlxJson(colors) as _,
        chat_id,
        user_id
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected() > 0)
}
