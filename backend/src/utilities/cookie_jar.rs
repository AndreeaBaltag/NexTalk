use axum_extra::extract::cookie::{Cookie, CookieJar};
use time::Duration;

pub fn create_cookie(session_id: String) -> Cookie<'static> {
    let cookie = Cookie::build(("session_id", session_id.clone()))
        .http_only(true)
        .secure(true)
        .same_site(axum_extra::extract::cookie::SameSite::None)
        .partitioned(true)
        .path("/")
        .max_age(Duration::days(30))
        .build();

    return cookie;
}

pub fn extract_cookie(jar: &CookieJar) -> Option<String> {
    let session_cookie_count = jar
        .iter()
        .filter(|cookie| cookie.name() == "session_id")
        .count();

    if session_cookie_count > 1 {
        eprintln!(
            "Warning: possible session overriding attempt - {} duplicate 'session_id' simultaneous cookies",
            session_cookie_count
        );
        return None;
    }

    let session_cookie = jar.get("session_id")?;
    let session_id = session_cookie.value().to_string();

    return Some(session_id);
}

