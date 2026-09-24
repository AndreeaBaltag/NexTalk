use axum::body::Body;
use axum::http::{Request, StatusCode};
use tower::ServiceExt;

mod common;
use common::{ set_up_backend, register_user_ };

#[tokio::test]
async fn handles_friend_requests() {
    let app = set_up_backend().await;
    let cookie1 = register_user_(app.clone(), "test1@gmail.com", "testuser1").await;
    let cookie2 = register_user_(app.clone(), "test2@gmail.com", "testuser2").await;


    let payload = serde_json::json!({
        "username": "testuser2"
    });

    let request = app.clone()
        .oneshot(
            Request::builder()
            .method("POST")
            .uri("/api/friends/send_friend_request")
            .header("content-type", "application/json")
            .header("cookie", cookie1)
            .body(Body::from(payload.to_string()))
            .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(request.status(), 200);

    let answer_request_payload = serde_json::json!({
        "username": "testuser1",
        "status":"accepted"
    });

    let answer_request =  app
        .oneshot(
            Request::builder()
            .method("POST")
            .uri("/api/friends/answer_request")
            .header("content-type", "application/json")
            .header("cookie", cookie2)
            .body(Body::from(answer_request_payload.to_string()))
            .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(answer_request.status(), 200);


}