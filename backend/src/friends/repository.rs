use sqlx::{MySqlPool};
use crate::friends::models::FriendRequestStatus;

pub async fn get_uid_by_username(pool: &MySqlPool, username: &str) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        "SELECT user_id FROM user WHERE username = ?", username)
        .fetch_optional(pool).await
}

pub async fn friendship_exists(pool: &MySqlPool, user_a: &str, user_b: &str) -> Result<bool, sqlx::Error> {
    let result = sqlx::query_scalar!(
        r#"SELECT COUNT(*) as "count!: i64" FROM friend_request 
           WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)"#,
        user_a, user_b, user_b, user_a
    )
    .fetch_one(pool)
    .await?;

    Ok(result > 0)
}

pub async fn create_friend_request(pool: &MySqlPool, sender_id: &str, receiver_id: &str) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "INSERT INTO friend_request (sender_id, receiver_id) VALUES (?, ?)",
        sender_id, receiver_id
    )
    .execute(pool)
    .await?;

    Ok(())
}

pub async fn modify_friend_request(pool: &MySqlPool, sender_id: &str, receiver_id: &str, status: &FriendRequestStatus) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "UPDATE friend_request SET status = ?, answered_at = CURRENT_TIMESTAMP() WHERE sender_id = ? and receiver_id = ?", 
        status, sender_id, receiver_id)
        .execute(pool).await?;
    Ok(())
}

pub async fn delete_friend_request(pool: &MySqlPool, sender_id: &str, receiver_id: &str) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "DELETE FROM friend_request WHERE sender_id = ? AND receiver_id = ?",
        sender_id, receiver_id
    )
    .execute(pool)
    .await?;

    Ok(())
}