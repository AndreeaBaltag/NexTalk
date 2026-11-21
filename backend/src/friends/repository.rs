use crate::friends::models::{FriendRequestRow, FriendRequestStatus, FriendRow};
use sqlx::MySqlPool;

pub async fn get_uid_by_username(pool: &MySqlPool, username: &str) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!("SELECT user_id FROM user WHERE username = ?", username)
        .fetch_optional(pool)
        .await
}

pub async fn friendship_exists(pool: &MySqlPool, user_a: &str, user_b: &str) -> Result<bool, sqlx::Error> {
    let result = sqlx::query_scalar!(
        r#"SELECT COUNT(*) as "count!: i64" FROM friend_request 
           WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)"#,
        user_a,
        user_b,
        user_b,
        user_a
    )
    .fetch_one(pool)
    .await?;

    Ok(result > 0)
}

pub async fn get_friends(pool: &MySqlPool, user_id: &str) -> Result<Vec<FriendRow>, sqlx::Error> {
    let friends = sqlx::query_as!(
        FriendRow,
        r#"SELECT 
            u.user_id as "friend_id!",
            u.username as "username!"
        FROM friend_request fr
        JOIN user u ON u.user_id = CASE 
            WHEN fr.sender_id = ? THEN fr.receiver_id 
            ELSE fr.sender_id 
        END
        WHERE (fr.sender_id = ? OR fr.receiver_id = ?) AND fr.status = 'accepted'"#,
        user_id,
        user_id,
        user_id
    )
    .fetch_all(pool)
    .await?;

    Ok(friends)
}

pub async fn get_friend_requests(pool: &MySqlPool, user_id: &str) -> Result<Vec<FriendRequestRow>, sqlx::Error> {
    let requests = sqlx::query_as!(
        FriendRequestRow,
        r#"SELECT 
            fr.sender_id, u.username as "username!", 
            fr.status as "status?: FriendRequestStatus"
           FROM friend_request fr
           JOIN user u ON fr.sender_id = u.user_id
           WHERE fr.receiver_id = ? AND fr.status = 'pending'"#,
        user_id
    )
    .fetch_all(pool)
    .await?;

    Ok(requests)
}

pub async fn create_friend_request(pool: &MySqlPool, sender_id: &str, receiver_id: &str) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "INSERT INTO friend_request (sender_id, receiver_id) VALUES (?, ?)",
        sender_id,
        receiver_id
    )
    .execute(pool)
    .await?;

    Ok(())
}

pub async fn modify_friend_request(
    pool: &MySqlPool, sender_id: &str, receiver_id: &str, status: &FriendRequestStatus,
) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "UPDATE friend_request SET status = ?, answered_at = CURRENT_TIMESTAMP() WHERE sender_id = ? and receiver_id = ?",
        status,
        sender_id,
        receiver_id
    )
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn delete_friend_request(pool: &MySqlPool, sender_id: &str, receiver_id: &str) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "DELETE FROM friend_request WHERE sender_id = ? AND receiver_id = ?",
        sender_id,
        receiver_id
    )
    .execute(pool)
    .await?;

    Ok(())
}
