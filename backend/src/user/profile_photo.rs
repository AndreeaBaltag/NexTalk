use axum::{Json, extract::State, http::{StatusCode, header}, response::IntoResponse, body::Body};
use axum_extra::extract::cookie::CookieJar;
use axum::extract::Multipart;

use crate::state::AppState;
use crate::utilities::{
    session::authorize_user, 
    file_handling::{ store_file, get_file },
    error_handling::{ map_fetch_error, map_upload_error }
};

use crate::auth::models::ApiResponse;


pub async fn set_profile_photo(State(state): State<AppState>, jar: CookieJar, multipart: Multipart) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };


    const ALLOWED: [(&str, &str); 2] =[
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];

    match store_file(multipart,"photo", &user_id, "FileSystem/profile_photos", 5*1024*1024, &ALLOWED).await {
        Ok(_) => (jar, (StatusCode::OK, Json(ApiResponse::success("Profile photo updated"))).into_response()),
        Err(err) => {
            let (status, body) = map_upload_error(err);
            return (jar, (status, body).into_response());
        } 
    }

}


pub async fn get_profile_photo(State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };
   
    const ALLOWED: [(&str, &str); 2] =[
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];


    match get_file(&user_id, "FileSystem/profile_photos", &ALLOWED).await {
        Ok((bytes, content_type)) => {
            let response = axum::http::Response::builder()
                .header(header::CONTENT_TYPE, content_type)
                .body(Body::from(bytes))
                .unwrap();
            (jar, response.into_response())
        }
        Err(err) => {
            let (status, body) = map_fetch_error(err);
            return (jar, (status, body).into_response());
        }
    }
}