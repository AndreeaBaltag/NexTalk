use sqlx::MySqlPool;

pub async fn insert_user(pool: &MySqlPool, user_id:&str, password_hash:&str, username: &str, phone_number: &str, email: &str, session_id: &str) -> Result<(),sqlx::Error>
{
    let mut tx = pool.begin().await?;

    sqlx::query!(
        "INSERT INTO user (user_id, username, password, phone_number, email) VALUES (?, ?, ?, ?, ?)", 
            user_id, username, password_hash, phone_number, email)
        .execute(&mut *tx)
        .await?;

    sqlx::query!(
            "INSERT INTO session (user_id, session_id) VALUES (?, ?)",
            user_id,
            session_id
        )
        .execute(&mut *tx)
        .await?;
<<<<<<< HEAD

    sqlx::query!(
        "INSERT INTO user_settings (user_id) VALUES (?)",
        user_id)
    .execute(&mut *tx)
    .await?;
=======
>>>>>>> f572e245c4afda0019cf057a82d9716aa9bc65a1

    sqlx::query!(
            "INSERT INTO user_settings (user_id) VALUES (?)",
            user_id)
        .execute(&mut *tx)
        .await?;
    
    tx.commit().await?;
    Ok(())
}

pub struct UserAuthRow {
    pub user_id: String, pub password: String
}

pub async fn get_user_by_email(pool: &MySqlPool, email: &str) -> Result <Option<UserAuthRow>, sqlx::Error> {
    
    return sqlx::query_as!(UserAuthRow, 
            "SELECT user_id, password FROM user WHERE email=?", email)
            .fetch_optional(pool)
            .await;

}

pub async fn create_session(pool :&MySqlPool, user_id: &str, session_id: &str) -> Result<(), sqlx::Error> {
    
    sqlx::query!(
                "INSERT INTO session (user_id, session_id) VALUES (?, ?)",
                user_id,
                session_id
            )
            .execute(pool)
            .await?;
    
    Ok(())
}

pub async fn expire_session(pool: &MySqlPool, session_id: &str) -> Result<(), sqlx::Error> {

    sqlx::query!(
        "UPDATE session SET ended_at = CURRENT_TIMESTAMP WHERE session_id = ?", 
        session_id)
        .execute(pool)
        .await?;

    Ok(())
}

pub async fn delete_acc(pool: &MySqlPool, user_id: &str) -> Result<u64, sqlx::Error> {
    let result = sqlx::query!(
        r#"DELETE FROM user WHERE user_id = ?"#, user_id
    )
    .execute(pool)
    .await?;

    Ok(result.rows_affected())
}

pub async fn get_password(pool: &MySqlPool, user_id: &str) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar!(
        r#"SELECT password FROM user WHERE user_id = ?"#, user_id
    )
    .fetch_optional(pool)
    .await
}