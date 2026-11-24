use crate::friends::models::{FriendRequestRow, FriendRequestStatus, FriendRow, RelationRow, BlockUser};
use sqlx::MySqlPool;

pub async fn get_uid_by_username(pool: &MySqlPool, username: &str) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!("SELECT user_id FROM user WHERE username = ?", username)
        .fetch_optional(pool)
        .await
}

pub async fn get_uid_by_part_username(pool: &MySqlPool, username: &str, user_id: &str) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        "SELECT user_id FROM user WHERE username LIKE ? AND user_id != ?", format!("%{}%", username), user_id)
        .fetch_optional(pool).await
}

pub async fn get_relation(pool: &MySqlPool, me: &str, other: &str) -> Result<Option<RelationRow>, sqlx::Error> {
    sqlx::query_as!(
        RelationRow,
        r#"SELECT sender_id, status AS "status?: FriendRequestStatus"
           FROM friend_request
           WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
           ORDER BY FIELD(status, 'rejected', 'pending', 'accepted') DESC
           LIMIT 1"#,
        me, other, other, me
    )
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

pub async fn get_relation(pool: &MySqlPool, me: &str, other: &str) -> Result<Option<RelationRow>, sqlx::Error> {
    sqlx::query_as!(
        RelationRow,
        r#"SELECT sender_id, status AS "status?: FriendRequestStatus"
           FROM friend_request
           WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
           ORDER BY FIELD(status, 'rejected', 'pending', 'accepted') DESC
           LIMIT 1"#,
        me, other, other, me
    )
    .fetch_optional(pool)
    .await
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
) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        "UPDATE friend_request SET status = ?, answered_at = CURRENT_TIMESTAMP() WHERE sender_id = ? and receiver_id = ?
            and status = 'pending'",
        status,
        sender_id,
        receiver_id
    )
    .execute(pool)
    .await?;
    Ok(result.rows_affected())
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

pub async fn reopen_rejected_request(pool: &MySqlPool, new_sender: &str, new_receiver: &str) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        "UPDATE friend_request 
         SET sender_id = ?, receiver_id = ?, status = 'pending', 
             sent_at = CURRENT_TIMESTAMP(), answered_at = NULL
         WHERE sender_id = ? AND receiver_id = ? AND status = 'rejected'",
        new_sender, new_receiver, new_receiver, new_sender
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
}


pub async fn delete_friend(pool: &MySqlPool, user_id: &str, target_id: &str) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        r#"DELETE FROM friend_request 
           WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)) 
           AND status = 'accepted'"#,
        user_id, target_id, target_id, user_id
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
}

pub async fn block(pool: &MySqlPool, blocker_id: &str, blocked_id: &str) -> Result<(), sqlx::Error> {
    let mut tx = pool.begin().await?;

    sqlx::query!(
        "DELETE FROM friend_request
         WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)",
        blocker_id, blocked_id, blocked_id, blocker_id
    )
    .execute(&mut *tx)
    .await?;

    sqlx::query!(
        "INSERT INTO user_block (blocker_id, blocked_id) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE blocker_id = blocker_id",
        blocker_id, blocked_id
    )
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(())
}

pub async fn unblock(pool: &MySqlPool, blocker_id: &str, blocked_id: &str) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        "DELETE FROM user_block WHERE blocker_id = ? AND blocked_id = ?",
        blocker_id, blocked_id
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
}

pub async fn get_blocked_users(pool: &MySqlPool, user_id: &str) -> Result<Vec<BlockUser>, sqlx::Error> {
    let blocked_users = sqlx::query_as!(
        BlockUser,
        "SELECT blocked_id, username FROM user_block 
        JOIN user ON user.user_id = user_block.blocked_id
        WHERE blocker_id = ?",
        user_id
    )
    .fetch_all(pool)
    .await?;

    Ok(blocked_users)
}