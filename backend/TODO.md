 [ ] do a code clean-up on the endpoints that update/fetch user's assets
      - make one generic endpoint that updates one or more assets and one that fetches one or more


 [x] make a friend request endpoint 


 [ ] make an endpoint that returns the users based on a given name
     
 [ ] make a feature where the logged users map updates when the server starts

------------------------------------------------------------------------------

How the new endpoints look like:
   - "/api/user/update_group_notifications",  -- formdata should be audio
   - "/api/user/update_convo_notifications",
   - "/api/chat/update_chat_background?<chat_id>" -- formdata should be photo
   - "/api/chat/get_chat_background?<chat_id>"
   - "/api/user/update_privacy_settings"
   - "/api/user/get_privacy_settings"


