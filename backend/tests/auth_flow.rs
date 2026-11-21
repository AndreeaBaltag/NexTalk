use axum::body::Body;
use axum::http::{Request, StatusCode};
use tower::ServiceExt;

mod common;
use common::{register_user, send_request, set_up_backend};

#[tokio::test]
async fn registers_user() {
    let app = set_up_backend().await;

    let payload = serde_json::json!({
        "username": "testuser",
        "password": "testpass123",
        "phone_number": "1234567890",
        "email": "test@example.com"
    });

    let response = send_request(app, "POST", "/api/auth/register", payload, "");

    assert_eq!(response.status(), StatusCode::CREATED);
}

#[tokio::test]
async fn handles_duplicate_emails_and_usernames() {
    let app = set_up_backend().await;
    let _cookie_value = register_user(app.clone()).await;

    let payloads: [serde_json::Value; 2] = [
        serde_json::json!({
            "username": "testuser123",
            "password": "testpass123",
            "phone_number": "1234567890",
            "email": "test@example.com"
        }),
        serde_json::json!({
            "username": "testuser",
            "password": "testpass123",
            "phone_number": "1234567890",
            "email": "newtest@example.com"
        }),
    ];

    for req_body in payloads {
        let response = send_request(app.clone(), "POST", "/api/auth/register", req_body, "");
        assert_eq!(response.status(), StatusCode::CONFLICT);
    }
}

#[tokio::test]
async fn log_in_user() {
    let app = set_up_backend().await;
    let payload = serde_json::json!({
        "email":"test@example.com",
        "password":"testpass123"
    });

    let response = send_request(app, "POST", "/api/auth/login", payload, "");

    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn logs_out_user() {
    let app = set_up_backend().await;
}
