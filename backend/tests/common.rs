use sqlx::MySqlPool;
use backend::{build_router, state::AppState};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};


async fn clean_test_users(pool: &MySqlPool) {
    let _ = sqlx::query!("DELETE FROM user WHERE email like '%test%'")
        .execute(pool)
        .await;
}

pub async fn set_up_backend() -> axum::Router {
    dotenvy::dotenv().ok();
    let database_url =
        std::env::var("DATABASE_URL").expect("DATABASE_URL must be set in .env file");

    let pool = MySqlPool::connect(&database_url)
        .await
        .expect("Failed to connect to the database");

    clean_test_users(&pool).await;

    let state = AppState {
        pool,
        logged_users: Arc::new(Mutex::new(HashMap::new())),
    };
    return build_router(state);


}
