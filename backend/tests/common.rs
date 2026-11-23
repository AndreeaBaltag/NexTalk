use axum::{body::Body, http::Request, response::Response};
use backend::{build_router, state::AppState};
use sqlx::MySqlPool;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tower::ServiceExt;
use argon2::{Argon2, PasswordHasher, password_hash::{SaltString, rand_core::OsRng}};
use tokio::sync::Semaphore;
use http_body_util::BodyExt;
use uuid::Uuid;


pub async fn body_json(response: Response) -> serde_json::Value {
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    serde_json::from_slice(&bytes).unwrap()
}

async fn clean_test_users(pool: &MySqlPool) {
    let _ = sqlx::query("DELETE FROM user WHERE email like '%test%'").execute(pool).await;
}

pub async fn set_up_backend() -> axum::Router {
    dotenvy::dotenv().ok();
    let database_url = std::env::var("DATABASE_URL").expect("DATABASE_URL must be set in .env file");

    let pool = MySqlPool::connect(&database_url).await.expect("Failed to connect to the database");

    let host_ip = std::env::var("KEY_PATH").expect("KEY_PATH must be set in .env file");

    clean_test_users(&pool).await;

    let dummy_hash = Argon2::default()
    .hash_password(b"dummy-password", &SaltString::generate(&mut OsRng))
    .unwrap()
    .to_string();

    let state = AppState {
        pool,
        logged_users: Arc::new(Mutex::new(HashMap::new())),
        host_ip: host_ip.clone(),
        hash_permits: Arc::new(Semaphore::new(4)),
        dummy_hash: Arc::new(dummy_hash),
        last_write: Arc::new(Mutex::new(HashMap::new())),
    };
    
    build_router(state)
}

pub async fn register_user(app: axum::Router) -> (String, String, String) {
    let uid =  Uuid::new_v4().to_string();
    let uid = &uid[0..4];
    let email = format!("test{}@example.com", uid);
    let username = format!("testuser{}", uid);
    (email.clone(), username.clone(), register_user_(app, &email, &username).await)
}

pub async fn register_user_(app: axum::Router, email: &str, username: &str) -> String {
    let payload = serde_json::json!({
        "username": username,
        "password": "testpass123",
        "phone_number": "1234567890",
        "email": email
    });

    let response = app
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/auth/register")
                .header("content-type", "application/json")
                .body(Body::from(payload.to_string()))
                .unwrap(),
        )
        .await
        .unwrap();

    let cookie_header = response
        .headers()
        .get("set-cookie")
        .expect("register response should set a session cookie")
        .to_str()
        .unwrap()
        .to_string();

    return cookie_header.split(';').next().unwrap().to_string();
}

pub async fn send_request(app: axum::Router, method: &str, url: &str, payload: serde_json::Value, cookie: &str) -> Response {
    app.oneshot(
        Request::builder()
            .method(method)
            .uri(url)
            .header("content-type", "application/json")
            .header("cookie", cookie)
            .body(Body::from(payload.to_string()))
            .unwrap(),
    )
    .await
    .unwrap()
}
