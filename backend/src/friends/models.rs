use serde::{ Deserialize, Serialize };


#[derive(Deserialize)]
pub struct FriendRequest {
    pub username: String
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
#[sqlx(type_name = "VARCHAR", rename_all = "lowercase")]
#[serde(rename_all = "lowercase")]
pub enum FriendRequestStatus { Pending, Rejected, Accepted }

#[derive(Deserialize)]
pub struct AnswerRequest {
    pub username: String, 
    pub status: FriendRequestStatus
}