use axum::http::{StatusCode, header};
use serde_json::json;

mod common;
use common::{register_user, send_request, set_up_backend};

fn credentials(password: &str) -> serde_json::Value {
    json!({ "email": "test@example.com", "password": password })
}

#[tokio::test]
async fn registers_user() {
    let app = set_up_backend().await;
    let payload = json!({
        "username": "testuser",
        "password": "testpass123",
        "phone_number": "1234567890",
        "email": "test@example.com"
    });

    let response = send_request(app, "POST", "/api/auth/register", payload, "").await;

    assert_eq!(response.status(), StatusCode::CREATED);
    assert!(response.headers().contains_key(header::SET_COOKIE));
}

#[tokio::test]
async fn logs_in_registered_user() {
    let app = set_up_backend().await;
    register_user(app.clone()).await;

    let response = send_request(app, "POST", "/api/auth/login", credentials("testpass123"), "").await;

    assert_eq!(response.status(), StatusCode::OK);
    assert!(response.headers().contains_key(header::SET_COOKIE));
}

#[tokio::test]
async fn rejects_wrong_password() {
    let app = set_up_backend().await;
    register_user(app.clone()).await;

    let response = send_request(app, "POST", "/api/auth/login", credentials("wrongpass"), "").await;

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn rejects_unknown_email() {
    let app = set_up_backend().await;

    let response = send_request(app, "POST", "/api/auth/login", credentials("testpass123"), "").await;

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
    let cookie = register_user(app.clone()).await;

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
    let cookie = register_user(app.clone()).await;

    let response = send_request(
        app, "DELETE", "/api/auth", json!({ "password": "wrongpass" }), &cookie,
    )
    .await;

    assert_eq!(response.status(), StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn deletes_account() {
    let app = set_up_backend().await;
    let cookie = register_user(app.clone()).await;

    let response = send_request(
        app.clone(), "DELETE", "/api/auth", json!({ "password": "testpass123" }), &cookie,
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app.clone(), "GET", "/api/user/profile", json!({}), &cookie).await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);

    let response = send_request(app, "POST", "/api/auth/login", credentials("testpass123"), "").await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}