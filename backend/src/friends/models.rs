use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
pub struct FriendRequest {
    pub username: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[sqlx(type_name = "VARCHAR", rename_all = "lowercase")]
#[serde(rename_all = "lowercase")]
pub enum FriendRequestStatus {
    Pending,
    Rejected,
    Accepted,
}

#[derive(Deserialize)]
pub struct AnswerRequest {
    pub username: String,
    pub status: FriendRequestStatus,
}

pub struct FriendRequestRow {
    pub sender_id: String,
    pub username: String,
    pub status: Option<FriendRequestStatus>,
}

pub struct RelationRow {
    pub sender_id: String,
    pub status: Option<FriendRequestStatus>
}

pub struct RelationRow {
    pub sender_id: String,
    pub status: Option<FriendRequestStatus>
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FriendRequestResponse {
    pub username: String,
    pub photo_base64: Option<String>,
    pub status: Option<FriendRequestStatus>,
}

pub struct FriendRow {
    pub friend_id: String,
    pub username: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BlockUser {
    pub blocked_id: String,
    pub username: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FriendResponse {
    pub username: String,
    pub photo_base64: Option<String>
}