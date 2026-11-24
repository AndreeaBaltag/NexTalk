use argon2::{
    Argon2, PasswordHasher,
    password_hash::{SaltString, rand_core::OsRng},
};
use axum::{body::Body, http::Request, response::Response};
use backend::{build_router, state::AppState};
use http_body_util::BodyExt;
use sqlx::MySqlPool;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tokio::sync::Semaphore;
use tower::ServiceExt;
use uuid::Uuid;



pub const TINY_PNG: &[u8] = &[
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00,
    0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0xF8, 0xFF, 0xFF, 0x3F, 0x00, 0x05, 0xFE, 0x02, 0xFE, 0xA7, 0x35, 0x81,
    0x84, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82,
];

pub async fn body_json(response: Response) -> serde_json::Value {
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    serde_json::from_slice(&bytes).unwrap()
}

pub fn generate_username() -> String {
    format!("testuser{}", &Uuid::new_v4().to_string()[..4])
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

    let dummy_hash = Argon2::default().hash_password(b"dummy-password", &SaltString::generate(&mut OsRng)).unwrap().to_string();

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
    let uid = Uuid::new_v4().to_string();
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

pub async fn send_multipart(app: axum::Router, method: &str, url: &str, field: &str, filename: &str, content_type: &str, data: &[u8], cookie: &str) -> Response {
    let boundary = "X-TEST-BOUNDARY";

    let mut body: Vec<u8> = Vec::new();
    body.extend_from_slice(format!("--{boundary}\r\n").as_bytes());
    body.extend_from_slice(format!("Content-Disposition: form-data; name=\"{field}\"; filename=\"{filename}\"\r\n").as_bytes());
    body.extend_from_slice(format!("Content-Type: {content_type}\r\n\r\n").as_bytes());
    body.extend_from_slice(data);
    body.extend_from_slice(format!("\r\n--{boundary}--\r\n").as_bytes());

    app.oneshot(
        Request::builder()
            .method(method)
            .uri(url)
            .header("content-type", format!("multipart/form-data; boundary={boundary}"))
            .header("cookie", cookie)
            .body(Body::from(body))
            .unwrap(),
    )
    .await
    .unwrap()
}
