use axum::body::Body;
use axum::http::{Request, StatusCode};
use backend::{build_router, state::AppState};
use sqlx::MySqlPool;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tower::ServiceExt;

async fn set_up_backend() -> axum::Router {
    dotenvy::dotenv().ok();
    let database_url =
        std::env::var("DATABASE_URL").expect("DATABASE_URL must be set in .env file");

    let pool = MySqlPool::connect(&database_url)
        .await
        .expect("Failed to connect to the database");

    let state = AppState {
        pool,
        logged_users: Arc::new(Mutex::new(HashMap::new())),
    };
    return build_router(state);
}

#[tokio::test]
async fn registers_user() {
    let app = set_up_backend().await;

    let payload = serde_json::json!({
        "username": "testuser",
        "password": "testpass123",
        "phone_number": "1234567890",
        "email": "test@example.com"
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

    assert_eq!(response.status(), StatusCode::CREATED);
}

#[tokio::test]
async fn log_in_user() {
    let app = set_up_backend().await;
    let payload = serde_json::json!({
        "email":"test@example.com",
        "password":"testpass123"
    });

    let response = app
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/auth/login")
                .header("content-type", "application/json")
                .body(Body::from(payload.to_string()))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
}
