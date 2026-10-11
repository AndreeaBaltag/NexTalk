use sqlx::{types::Json as SqlxJson, MySqlPool};

use crate::user::models::{UserProfile, UserSettings, ChatAvailability, Theme, NotifSettings, User, Visibility};
use crate::friends::models::FriendRequestStatus;


pub async fn get_user_data(pool: &MySqlPool, user_id: &str) -> Result<Option<UserProfile>, sqlx::Error> {
    sqlx::query_as!(
        UserProfile,
        r#"SELECT 
            username, 
            description, 
            phone_number
        FROM user WHERE user_id = ?"#,
        user_id
    )
    .fetch_optional(pool)
    .await
}



pub async fn get_password(pool: &MySqlPool, user_id: &str) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        r#"SELECT password FROM user WHERE user_id = ?"#, user_id
    )
    .fetch_optional(pool)
    .await
}

pub async fn set_new_password(pool: &MySqlPool, user_id: &str, password: &str) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        r#"UPDATE user SET password = ? WHERE user_id = ?"#, password, user_id
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
}


pub async fn search_users_by_name(pool: &MySqlPool, username: &str) -> Result<Vec<User>, sqlx::Error> {

    let users = sqlx::query_as!(User, 
        r#"SELECT user.user_id, user.username, 
        friend_request.status as "friend_request_status!: FriendRequestStatus" FROM user 
        JOIN friend_request on user.user_id = friend_request.receiver_id
        WHERE user.username like ?
        ORDER BY username ASC"#, format!("%{}%", username))
        .fetch_all(pool).await?;

    Ok(users)
} 


pub async fn set_user_asset(pool: &MySqlPool, user_id: &str, asset: &str, column: &str) -> Result<bool, sqlx::Error> {

    let query_string = format!("UPDATE user SET {} = ? WHERE user_id = ?", column);
    let result = sqlx::query(&query_string)
        .bind(asset)
        .bind(user_id)
        .execute(pool)
        .await?;

    Ok(result.rows_affected() > 0)
}

pub async fn set_user_settings(pool: &MySqlPool, user_id: &str, settings: &[&str], columns: &[&str]) -> Result<bool, sqlx::Error> {

    let joined = columns.join(" = ?, ") + " = ?";

    let query_string = format!("UPDATE user_settings SET {} WHERE user_id = ?", joined);
<<<<<<< HEAD
    println!("Query string: {}", query_string);
=======
>>>>>>> f572e245c4afda0019cf057a82d9716aa9bc65a1
    let mut query = sqlx::query(&query_string);

    for setting in settings {
        query = query.bind(setting);
    }
    
    let result = query.bind(user_id).execute(pool).await?;

    
    Ok(result.rows_affected() > 0)
}

pub async fn get_user_settings(pool: &MySqlPool, user_id: &str) -> Result<Option<UserSettings>, sqlx::Error> {
  
    sqlx::query_as!(
        UserSettings,
        r#"SELECT
            theme_preferences        AS "theme_preferences: SqlxJson<Theme>",
            notification_preferences AS "notification_preferences: SqlxJson<NotifSettings>",
            email_visibility         AS "email_visibility: Visibility",
            description_visibility   AS "description_visibility: Visibility",
            convo_delete_enabled     AS "convo_delete_enabled: bool",
            convo_delete_message,
            new_chat_availability    AS "new_chat_availability: ChatAvailability"
        FROM user_settings WHERE user_id = ?"#,
        user_id
    )
    .fetch_optional(pool)
    .await
}