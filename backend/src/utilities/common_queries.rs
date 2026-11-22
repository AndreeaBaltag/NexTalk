use crate::utilities::common_models::LoggedUsersEntry;
use sqlx::MySqlPool;

pub async fn get_sessions(pool: &MySqlPool) -> Result<Vec<LoggedUsersEntry>, sqlx::Error> {
    let sessions = sqlx::query_as!(LoggedUsersEntry, "SELECT session_id, user_id FROM session WHERE ended_at is null")
        .fetch_all(pool)
        .await?;

    Ok(sessions)
}

pub async fn touch_session(pool: &MySqlPool, session_id: &str) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "UPDATE session SET last_active = CURRENT_TIMESTAMP WHERE session_id = ? AND ended_at IS NULL",
        session_id
    )
    .execute(pool)
    .await?;
    Ok(())
}