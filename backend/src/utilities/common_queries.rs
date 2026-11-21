use crate::utilities::common_models::LoggedUsersEntry;
use sqlx::MySqlPool;

pub async fn get_sessions(pool: &MySqlPool) -> Result<Vec<LoggedUsersEntry>, sqlx::Error> {
    let sessions = sqlx::query_as!(LoggedUsersEntry, "SELECT session_id, user_id FROM session WHERE ended_at is null")
        .fetch_all(pool)
        .await?;

    Ok(sessions)
}
