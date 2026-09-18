use sqlx::{types::Json as SqlxJson, MySqlPool};
use serde_json::{Value};

pub struct UserProfile {
    pub username: String, 
    pub description: Option<String>, 
    pub phone_number: Option<String>,
    pub preferences: SqlxJson<Value>
}


pub async fn get_user_data(pool: &MySqlPool, user_id: &str) -> Result<Option<UserProfile>, sqlx::Error> {
    sqlx::query_as!(
        UserProfile,
        r#"SELECT username, description, phone_number, preferences as "preferences!: SqlxJson<Value>" FROM user WHERE user_id = ?"#,
        user_id
    )
    .fetch_optional(pool)
    .await
}
