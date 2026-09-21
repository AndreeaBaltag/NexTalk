use axum::{Json, extract::State, http::{StatusCode, header}, response::IntoResponse, body::Body};
use axum_extra::extract::cookie::CookieJar;
use axum::extract::Multipart;

use crate::state::AppState;
use crate::utilities::file_handling::{UploadError, FetchFileError};
use crate::utilities::{
    session::authorize_user, 
    file_handling::{ store_file, get_file }
};

use crate::auth::models::ApiResponse;


pub async fn set_profile_photo(State(state): State<AppState>, jar: CookieJar, mut multipart: Multipart) -> (CookieJar, impl IntoResponse) {

    let (session_id, user_id) = match authorize_user(&state, &jar).await {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };


    const ALLOWED: [(&str, &str); 2] =[
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];

    match store_file(multipart,"photo", &user_id, "FileSystem/profile_photos", 50*1024*1024, &ALLOWED).await {
        Ok(_) => (jar, (StatusCode::OK, Json(ApiResponse::success("Profile photo updated"))).into_response()),
        Err(UploadError::MissingField) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Missing file"))).into_response()),
        Err(UploadError::ReadFailed) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Failed to read file"))).into_response()),
        Err(UploadError::TooLarge) => (jar, (StatusCode::PAYLOAD_TOO_LARGE, Json(ApiResponse::error("Failed too large"))).into_response()),
        Err(UploadError::WriteFailed) => (jar, (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiResponse::error("Failed to store the file"))).into_response()),
        Err(UploadError::UnsupportedType) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Unsupported file type"))).into_response())
    }

}


pub async fn get_profile_photo(State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let (session_id, user_id) = match authorize_user(&state, &jar).await {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };
   
    const ALLOWED: [(&str, &str); 2] =[
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];

    println!("get_file");

    match get_file(&user_id, "FileSystem/profile_photos", &ALLOWED).await {
        Ok((bytes, content_type)) => {
            let response = axum::http::Response::builder()
                .header(header::CONTENT_TYPE, content_type)
                .body(Body::from(bytes))
                .unwrap();
            (jar, response.into_response())
        }
        Err(FetchFileError::NotFound) => (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("No profile photo set"))).into_response()),
        Err(FetchFileError::ReadFailed) => (jar, (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiResponse::error("Failed to read photo"))).into_response()),
    }
}