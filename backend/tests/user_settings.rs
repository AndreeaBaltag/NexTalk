use axum::http::{StatusCode, header};
use http_body_util::BodyExt;
use serde_json::json;

mod common;
use common::{TINY_PNG, body_json, generate_username, register_user, send_multipart, send_request, set_up_backend};

#[tokio::test]
async fn updates_profile_photo() {
    let app = set_up_backend().await;

    let (_email, _username, cookie) = register_user(app.clone()).await;

    let response = send_multipart(app.clone(), "PUT", "/api/user/profile_photo", "photo", "me.png", "image/png", TINY_PNG, &cookie).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app, "GET", "/api/user/profile_photo", json!({}), &cookie).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(response.headers()[header::CONTENT_TYPE], "image/png");

    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    assert_eq!(bytes.as_ref(), TINY_PNG);
}

#[tokio::test]
async fn rejects_unsupported_file_type() {
    let app = set_up_backend().await;
    let (_email, _username, cookie) = register_user(app.clone()).await;

    let response = send_multipart(
        app.clone(),
        "PUT",
        "/api/user/profile_photo",
        "profile_pic",
        "me.png",
        "application/json",
        TINY_PNG,
        &cookie,
    )
    .await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
}

#[tokio::test]
async fn uploading_requires_login() {
    let app = set_up_backend().await;

    let response = send_multipart(app.clone(), "PUT", "/api/user/profile_photo", "profile_pic", "me.png", "application/json", TINY_PNG, "").await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn rejects_oversized_profile_photo() {
    let app = set_up_backend().await;
    let (_, _, cookie) = register_user(app.clone()).await;

    let mut big = vec![0u8; 5 * 1024 * 1024 + 1];
    big[..8].copy_from_slice(&[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

    let response = send_multipart(app, "PUT", "/api/user/profile_photo", "photo", "big.png", "image/png", &big, &cookie).await;

    assert_eq!(response.status(), StatusCode::PAYLOAD_TOO_LARGE);
}

#[tokio::test]
async fn doesnt_update_wrong_password() {
    let app = set_up_backend().await;
    let (_, _, cookie) = register_user(app.clone()).await;

    let response = send_request(
        app,
        "PUT",
        "/api/user/password",
        json!({"current_password":"wrongpass", "new_password":"testpass1234"}),
        &cookie,
    )
    .await;
    assert_eq!(response.status(), StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn doesnt_update_the_same_password() {
    let app = set_up_backend().await;
    let (_, _, cookie) = register_user(app.clone()).await;

    let response = send_request(
        app,
        "PUT",
        "/api/user/password",
        json!({"current_password":"testpass123", "new_password":"testpass123"}),
        &cookie,
    )
    .await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
}

#[tokio::test]
async fn updates_user_password() {
    let app = set_up_backend().await;
    let (_, _, cookie) = register_user(app.clone()).await;

    let response = send_request(
        app,
        "PUT",
        "/api/user/password",
        json!({"current_password":"testpass123", "new_password":"testpass1234"}),
        &cookie,
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn updates_username_and_description() {
    let app = set_up_backend().await;
    let (_email, _username, cookie) = register_user(app.clone()).await;

    let new_username = generate_username();
    let response = send_request(app.clone(), "PUT", "/api/user/assets/username", json!({"new_asset":new_username.as_str()}), &cookie).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app.clone(), "PUT", "/api/user/assets/description", json!({"new_asset":"hello pookies!"}), &cookie).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = body_json(send_request(app, "GET", "/api/user/profile", json!({}), &cookie).await).await;
    assert_eq!(response["username"], new_username.as_str());
    assert_eq!(response["description"], "hello pookies!");
}

#[tokio::test]
async fn blocks_users() {
    let app = set_up_backend().await;

    let (_email1, _username1, cookie1) = register_user(app.clone()).await;
    let (_email2, username2, _cookie2) = register_user(app.clone()).await;

    let response = send_request(app.clone(), "POST", "/api/user/block", json!({"username":username2}), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let blocked = body_json(send_request(app, "GET", "/api/user/block", json!({}), &cookie1).await).await;
    assert_eq!(blocked[0]["username"], username2);
}

#[tokio::test]
async fn unblocks_users() {
    let app = set_up_backend().await;

    let (_email1, _username1, cookie1) = register_user(app.clone()).await;
    let (_email2, username2, _cookie2) = register_user(app.clone()).await;

    let response = send_request(app.clone(), "POST", "/api/user/block", json!({"username":username2}), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app.clone(), "DELETE", "/api/user/block", json!({"username":username2}), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let blocked = body_json(send_request(app, "GET", "/api/user/block", json!({}), &cookie1).await).await;
    assert_eq!(blocked.as_array().unwrap().len(), 0);
}

#[tokio::test]
async fn cannot_block_or_unblock_yourself() {
    let app = set_up_backend().await;

    let (_email1, username1, cookie1) = register_user(app.clone()).await;

    let response = send_request(app.clone(), "POST", "/api/user/block", json!({"username":username1}), &cookie1).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);

    let blocked = body_json(send_request(app.clone(), "GET", "/api/user/block", json!({}), &cookie1).await).await;
    assert_eq!(blocked.as_array().unwrap().len(), 0);

    let response = send_request(app, "DELETE", "/api/user/block", json!({"username":username1}), &cookie1).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
}

#[tokio::test]
async fn blocking_users_deletes_friendship_status() {
    let app = set_up_backend().await;

    let (_email1, _username1, cookie1) = register_user(app.clone()).await;
    let (_email2, username2, _cookie2) = register_user(app.clone()).await;

    let response = send_request(app.clone(), "POST", "/api/friends/requests", json!({ "username": username2 }), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app.clone(), "POST", "/api/user/block", json!({"username":username2}), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let friends = body_json(send_request(app.clone(), "GET", "/api/friends/requests", json!({}), &cookie1).await).await;
    assert_eq!(friends.as_array().unwrap().len(), 0);
}
