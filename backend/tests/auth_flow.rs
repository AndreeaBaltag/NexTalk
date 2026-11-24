use axum::http::{StatusCode, header};
use serde_json::json;
use uuid::Uuid;

mod common;
use common::{register_user, send_request, set_up_backend};

fn credentials(email: &str, password: &str) -> serde_json::Value {
    json!({ "email": email, "password": password })
}

#[tokio::test]
async fn registers_user() {
    let app = set_up_backend().await;
    let payload = json!({
        "username": format!("test{}user", &Uuid::new_v4().to_string()[..4]),
        "password": "testpass123",
        "phone_number": "1234567890",
        "email": format!("test{}@example.com", &Uuid::new_v4().to_string()[..4])
    });

    let response = send_request(app, "POST", "/api/auth/register", payload, "").await;

    assert_eq!(response.status(), StatusCode::CREATED);
    assert!(response.headers().contains_key(header::SET_COOKIE));
}

#[tokio::test]
async fn logs_in_registered_user() {
    let app = set_up_backend().await;
    let (email, _username, _cookie) = register_user(app.clone()).await;

    let response = send_request(app, "POST", "/api/auth/login", credentials(&email, "testpass123"), "").await;

    assert_eq!(response.status(), StatusCode::OK);
    assert!(response.headers().contains_key(header::SET_COOKIE));
}

#[tokio::test]
async fn rejects_wrong_password() {
    let app = set_up_backend().await;
    let (email, _username, _cookie) = register_user(app.clone()).await;

    let response = send_request(app, "POST", "/api/auth/login", credentials(&email, "wrong pass"), "").await;

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn rejects_unknown_email() {
    let app = set_up_backend().await;

    let response = send_request(app, "POST", "/api/auth/login", credentials("unknown", "testpass123"), "").await;

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn protected_route_requires_login() {
    let app = set_up_backend().await;

    let response = send_request(app, "GET", "/api/user/profile", json!({}), "").await;

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn logs_out_user() {
    let app = set_up_backend().await;
    let (_email, _username, cookie) = register_user(app.clone()).await;

    let response = send_request(app.clone(), "DELETE", "/api/auth/logout", json!({}), &cookie).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app, "GET", "/api/user/profile", json!({}), &cookie).await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn logout_requires_login() {
    let app = set_up_backend().await;

    let response = send_request(app, "DELETE", "/api/auth/logout", json!({}), "").await;

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn delete_account_rejects_wrong_password() {
    let app = set_up_backend().await;
    let (_email, _username, cookie) = register_user(app.clone()).await;

    let response = send_request(
        app, "DELETE", "/api/auth", json!({ "password": "wrongpass" }), &cookie,
    )
    .await;

    assert_eq!(response.status(), StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn deletes_account() {
    let app = set_up_backend().await;
    let (email, _username, cookie) = register_user(app.clone()).await;

    let response = send_request(
        app.clone(), "DELETE", "/api/auth", json!({ "password": "testpass123" }), &cookie,
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app.clone(), "GET", "/api/user/profile", json!({}), &cookie).await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);

    let response = send_request(app, "POST", "/api/auth/login", credentials(&email, "testpass123"), "").await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}