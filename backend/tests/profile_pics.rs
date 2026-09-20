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

async fn registerUser(app: axum::Router) -> String
{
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


    let cookie_header = response
        .headers()
        .get("set-cookie")
        .expect("login response should set a session cookie")
        .to_str()
        .unwrap()
        .to_string();

    return cookie_header.split(';').next().unwrap().to_string();
}

#[tokio::test]
async fn updates_profile_phtoto() {
    let app = set_up_backend().await;

    let cookie_value = registerUser(app.clone()).await;

    let boundary = "----testboundary1234";
    let fake_image_bytes = vec![0xFFu8, 0xD8, 0xFF, 0xE0];

    let body = format!("--{boundary}\r\n\
                                Content-Disposition: form-data; name=\"photo\"; filename=\"test.jpg\"\r\n\
                                Content-Type: image/jpeg\r\n\r\n").into_bytes();

    let mut full_body = body;
    full_body.extend_from_slice(&fake_image_bytes);
    full_body.extend_from_slice(format!("\r\n--{boundary}--\r\n").as_bytes());

    let response = app.oneshot(Request::builder()
                                            .method("POST")
                                            .uri("/api/user/update_profile_photo")
                                            .header("content-type", format!("multipart/form-data; boundary={boundary}"))
                                            .header("cookie", cookie_value)
                                            .body(Body::from(full_body)).unwrap()).await.unwrap();

    assert_eq!(response.status(), StatusCode::OK);
}