 [ ] do a code clean-up on the endpoints that update/fetch user's assets
      - make one generic endpoint that updates one or more assets and one that fetches one or more


 [x] make the search_users endpoint also return the friend_request status

------------------------------------------------------------------------------

How the new endpoints look like:
   - "/api/user/update_group_notifications",  -- formdata should be audio
   - "/api/user/update_convo_notifications",
   - "/api/chat/update_chat_background?<chat_id>" -- formdata should be photo
   - "/api/chat/get_chat_background?<chat_id>"
   - "/api/user/update_privacy_settings"
   - "/api/user/get_privacy_settings"


