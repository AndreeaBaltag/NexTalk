use axum::body::Body;
use axum::http::{Request, StatusCode};
use tower::ServiceExt;

mod common;
use common::{ set_up_backend, register_user };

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
        let response = app.clone()
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/api/auth/register")
                    .header("content-type", "application/json")
                    .body(Body::from(req_body.to_string()))
                    .unwrap(),
            )
            .await
            .unwrap();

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
