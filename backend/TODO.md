 [ ] update the code in account/settings/conversations to support conversation auto-delete settings + uploading custom background images
 [ ] update the code for changing the notification sounds
 [ ] removing friends, blocking users

 [ ] The 30-day expiry exists only in the cookie. The server never checks started_at or last_active, so a stolen cookie works forever. 
     Startup also reloads every session with ended_at IS NULL, so expired sessions come back, and the in-memory map grows without bound.

 [ ] The database connection is probably unencrypted (Cargo.toml). sqlx is built with only ["runtime-tokio","mysql"], so TLS support is absent. 
     With a remote ip:port in DATABASE_URL, password hashes, emails and phone numbers cross the network in cleartext. 
     Add tls-rustls and ?ssl-mode=required to the URL.