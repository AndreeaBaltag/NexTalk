use sqlx::{types::Json as SqlxJson, MySqlPool};
use serde_json::{Value};

use crate::user::models::{UserProfile, PrivacySettings, Visibility, User};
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

pub async fn get_username(pool: &MySqlPool, user_id: &str) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        r#"SELECT username FROM user WHERE user_id = ?"#, user_id
    )
    .fetch_optional(pool)
    .await
} // to delete

pub async fn set_new_username(pool: &MySqlPool, user_id: &str, username: &str) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        r#"UPDATE user SET username = ? WHERE user_id = ?"#, username, user_id
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
} // to delete

pub async fn get_description(pool: &MySqlPool, user_id: &str) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        r#"SELECT COALESCE(description, '') as "description!" FROM user WHERE user_id = ?"#, 
        user_id
    )
    .fetch_optional(pool)
    .await
} // to delete

pub async fn set_new_description(pool: &MySqlPool, user_id: &str, description: &str) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        r#"UPDATE user SET description = ? WHERE user_id = ?"#, description, user_id
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
} // to delete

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

pub async fn set_notification_preferences(pool: &MySqlPool, user_id: &str, notif_prefs: &Value) 
-> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        r#"UPDATE user_settings SET notification_preferences = ? WHERE user_id = ?"#,
        SqlxJson(notif_prefs),
        user_id
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
} // to delete

pub async fn set_theme_preferences(pool: &MySqlPool, user_id: &str, theme_prefs: &Value) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
            r#"UPDATE user_settings SET theme_preferences = ? WHERE user_id = ?"#,
            SqlxJson(theme_prefs), user_id
        )
        .execute(pool)
        .await?;

    Ok(result.rows_affected())
} // to delete

pub async fn set_global_conversation_preferences(
    pool: &MySqlPool, user_id: &str, 
    new_conv_requests: &str, auto_delete_on_message: bool, auto_delete_message: &str) 
-> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        r#"UPDATE user_settings 
           SET convo_delete_enabled = ?, 
               convo_delete_message = ?, 
               new_chat_availability = ? 
           WHERE user_id = ?"#,
        auto_delete_on_message, auto_delete_message, new_conv_requests, user_id                
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
} 


pub async fn change_privacy_settings(pool: &MySqlPool, user_id: &str, email_visibility: &Visibility, description_visibility: &Visibility) -> Result<u64, sqlx::Error> {

    let result = sqlx::query!(
        "UPDATE user_settings SET email_visibility = ?, description_visibility = ? WHERE user_id = ?",
         email_visibility, description_visibility, user_id)
         .execute(pool).await?;

    return Ok(result.rows_affected());
} 

pub async fn get_privacy_settings(pool: &MySqlPool, user_id: &str) -> Result<Option<PrivacySettings>, sqlx::Error> {

    sqlx::query_as!(PrivacySettings, 
        r#"SELECT email_visibility as "email_visibility!: Visibility", 
        description_visibility as "description_visibility!: Visibility"
        FROM user_settings 
        WHERE user_id = ?"#, user_id)
        .fetch_optional(pool).await

}

pub async fn search_users_by_name(pool: &MySqlPool, username: &str) -> Result<Vec<User>, sqlx::Error> {

    let users = sqlx::query_as!(User, 
        r#"SELECT user.user_id, user.username, 
        friend_request.status as "friend_request_status!: FriendRequestStatus" FROM user 
        JOIN friend_request on user.user_id = friend_request.receiver_id
        WHERE user.username like ?
        ORDER BY username ASC"#, format!("%{}%", username))
        .fetch_all(pool).await?;

    return Ok(users)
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

pub async fn update_user_settings(pool: &MySqlPool, user_id: &str, setting: &str, columns: &[&str]) -> Result<bool, sqlx::Error> {

    let mut columns_str = String::from("");
    for column in columns {
        columns_str.push_str(column);
        columns_str.push_str(" = ? ");
    }

    let query_string = format!("UPDATE user_settings SET {}WHERE user_id = ?", columns_str);
    let result = sqlx::query(&query_string)
        .bind(setting)
        .bind(user_id)
        .execute(pool)
        .await?;

    Ok(result.rows_affected() > 0)
}