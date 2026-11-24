use axum::http::StatusCode;
use serde_json::json;

mod common;
use common::{body_json, register_user_, send_request, set_up_backend};

#[tokio::test]
async fn handles_friend_requests() {
    let app = set_up_backend().await;
    let cookie1 = register_user_(app.clone(), "test1@gmail.com", "testuser1").await;
    let cookie2 = register_user_(app.clone(), "test2@gmail.com", "testuser2").await;

    let response = send_request(app.clone(), "POST", "/api/friends/requests", json!({ "username": "testuser2" }), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app.clone(), "GET", "/api/friends/requests", json!({}), &cookie2).await;
    assert_eq!(response.status(), StatusCode::OK);
    let requests = body_json(response).await;
    assert_eq!(requests[0]["username"], "testuser1");

    let response = send_request(
        app.clone(),
        "PATCH",
        "/api/friends/requests/answer",
        json!({ "username": "testuser1", "status": "accepted" }),
        &cookie2,
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);

    let friends1 = body_json(send_request(app.clone(), "GET", "/api/friends", json!({}), &cookie1).await).await;
    let friends2 = body_json(send_request(app, "GET", "/api/friends", json!({}), &cookie2).await).await;
    assert_eq!(friends1[0]["username"], "testuser2");
    assert_eq!(friends2[0]["username"], "testuser1");
}

#[tokio::test]
async fn friend_request_to_unknown_user_is_not_found() {
    let app = set_up_backend().await;
    let cookie = register_user_(app.clone(), "test3@gmail.com", "testuser3").await;

    let response = send_request(app, "POST", "/api/friends/requests", json!({ "username": "nobody" }), &cookie).await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn friend_routes_require_login() {
    let app = set_up_backend().await;

    let response = send_request(app, "GET", "/api/friends", json!({}), "").await;

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn deletes_friend_requests() {
    let app = set_up_backend().await;

    let cookie1 = register_user_(app.clone(), "test4@gmail.com", "testuser4").await;
    let _cookie2 = register_user_(app.clone(), "test5@gmail.com", "testuser5").await;

    let response = send_request(app.clone(), "POST", "/api/friends/requests", json!({ "username": "testuser5" }), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app.clone(), "DELETE", "/api/friends/requests", json!({"username":"testuser5"}), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn deletes_friends() {
    let app = set_up_backend().await;

    let cookie1 = register_user_(app.clone(), "test6@gmail.com", "testuser6").await;
    let cookie2 = register_user_(app.clone(), "test7@gmail.com", "testuser7").await;

    let response = send_request(app.clone(), "POST", "/api/friends/requests", json!({ "username": "testuser7" }), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(
        app.clone(),
        "PATCH",
        "/api/friends/requests/answer",
        json!({ "username": "testuser6", "status":"accepted" }),
        &cookie2,
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(app.clone(), "DELETE", "/api/friends", json!({ "username": "testuser6" }), &cookie2).await;
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn cannot_accept_own_request() {
    let app = set_up_backend().await;

    let cookie1 = register_user_(app.clone(), "test8@gmail.com", "testuser8").await;
    let _cookie2 = register_user_(app.clone(), "test9@gmail.com", "testuser9").await;

    let response = send_request(app.clone(), "POST", "/api/friends/requests", json!({ "username": "testuser9" }), &cookie1).await;
    assert_eq!(response.status(), StatusCode::OK);

    let response = send_request(
        app.clone(),
        "PATCH",
        "/api/friends/requests/answer",
        json!({ "username": "testuser8", "status":"accepted" }),
        &cookie1,
    )
    .await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn cannot_send_request_to_yourself() {
    let app = set_up_backend().await;

    let cookie1 = register_user_(app.clone(), "test10@gmail.com", "testuser10").await;
    let response = send_request(app.clone(), "POST", "/api/friends/requests", json!({ "username": "testuser10" }), &cookie1).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
}

#[tokio::test]
async fn sending_friend_requests_requires_login() {
    let app = set_up_backend().await;

    let response = send_request(app.clone(), "POST", "/api/friends/requests", json!({ "username": "testuser10" }), "").await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}
