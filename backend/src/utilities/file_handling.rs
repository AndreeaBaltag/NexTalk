use axum::extract::Multipart;
use std::path::PathBuf;
use tokio::fs;

pub enum UploadError {
    TooLarge,
    WriteFailed, 
    ReadFailed,
    MissingField,
    UnsupportedType
}

pub async fn store_file(mut multipart: Multipart, field_name :&str, file_name: &str, destination: &str, max_size: usize, allowed_types: &[(&str, &str)]) 
-> Result<PathBuf, UploadError> {

    while let Some(field) = multipart.next_field().await.map_err(|e| {
        eprintln!("error here: {:?}", e);
         UploadError::ReadFailed})? {

        if field.name() != Some(field_name) {
            continue;
        }

        let content_type = field.content_type().unwrap_or("").to_string();
        let extention = allowed_types.iter().find(|(ct, _)| *ct == content_type)
                                            .map(|(_, ext)| *ext).ok_or(UploadError::UnsupportedType)?;

        let data = field.bytes().await.map_err(|e|{
            eprintln!("error here {}", e);
            UploadError::ReadFailed})?;

        if data.len() > max_size {
            return Err(UploadError::TooLarge);
        }

        fs::create_dir_all(destination).await.map_err(|_| UploadError::WriteFailed)?;

        let path = PathBuf::from(destination).join(format!("{}.{}", file_name, extention));
        fs::write(&path, &data).await.map_err(|_| UploadError::WriteFailed)?;

        
        return Ok(path);
    }

    return Err(UploadError::MissingField);


}