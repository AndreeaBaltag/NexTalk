use axum::body::Body;
use axum::http::{Request, StatusCode};
use tower::ServiceExt;

mod common;
use common::{set_up_backend};


async fn register_user(app: axum::Router) -> String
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

    let cookie_value = register_user(app.clone()).await;

    let boundary = "----testboundary1234";
    let fake_image_bytes = vec![0xFFu8, 0xD8, 0xFF, 0xE0];

    let body = format!("--{boundary}\r\n\
                                Content-Disposition: form-data; name=\"photo\"; filename=\"test.jpg\"\r\n\
                                Content-Type: image/jpeg\r\n\r\n").into_bytes();

    let mut full_body = body;
    full_body.extend_from_slice(&fake_image_bytes);
    full_body.extend_from_slice(format!("\r\n--{boundary}--\r\n").as_bytes());

    let response = app.clone().oneshot(Request::builder()
                                            .method("POST")
                                            .uri("/api/user/update_profile_photo")
                                            .header("content-type", format!("multipart/form-data; boundary={boundary}"))
                                            .header("cookie", cookie_value.clone())
                                            .body(Body::from(full_body)).unwrap()).await.unwrap();

    assert_eq!(response.status(), StatusCode::OK);

    let get_response = app
        .oneshot(
            Request::builder()
            .method("GET")
            .uri("/api/user/profile_photo")
            .header("cookie", cookie_value)
            .body(Body::empty())
            .unwrap()).await.unwrap();

    assert_eq!(get_response.status(), StatusCode::OK);
}


#[tokio::test]
async fn updates_notification_sounds() {
    let app = set_up_backend().await;
    let cookie_value = register_user(app.clone()).await;


    let boundary = "----testboundary1234";
    let fake_image_bytes = vec![0xFFu8, 0xD8, 0xFF, 0xE0];

    let body = format!("--{boundary}\r\n\
                                Content-Disposition: form-data; name=\"audio\"; filename=\"test.mp3\"\r\n\
                                Content-Type: audio/mpeg\r\n\r\n").into_bytes();

    let mut full_body = body;
    full_body.extend_from_slice(&fake_image_bytes);
    full_body.extend_from_slice(format!("\r\n--{boundary}--\r\n").as_bytes());

    let response = app.clone().oneshot(Request::builder()
                                            .method("POST")
                                            .uri("/api/user/update_group_notifications")
                                            .header("content-type", format!("multipart/form-data; boundary={boundary}"))
                                            .header("cookie", cookie_value.clone())
                                            .body(Body::from(full_body.clone())).unwrap()).await.unwrap();

    assert_eq!(response.status(), StatusCode::OK);

    let convo_response = app.clone().oneshot(Request::builder()
                                            .method("POST")
                                            .uri("/api/user/update_convo_notifications")
                                            .header("content-type", format!("multipart/form-data; boundary={boundary}"))
                                            .header("cookie", cookie_value.clone())
                                            .body(Body::from(full_body)).unwrap()).await.unwrap();

    assert_eq!(convo_response.status(), StatusCode::OK);


}