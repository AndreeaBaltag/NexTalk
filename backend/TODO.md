 [x] make an endpoint that uploads custom notification sounds for group and 1:1 chats (2 in total)
    - the folder should be named custom_notification_sounds and the files should be named conversations and groups
    - FileSystem/users_files/uid/custom_notification_sounds/groups
    - FileSystem/users_files/uid/custom_notification_sounds/conversations


 [] make an endpoint that uploads chat custom backgrounds 
    - the folder should be named custom_backgrounds
    - FileSystem/users_files/uid/custom_backgrounds/chat_id 



 [ ] make privacy settings endpoints
      - a single endpoint that updates both fields (who can see my email and description)


------------------------------------------------------------------------------

 How the new endpoints look like:
    - "/api/user/update_group_notifications",  -- formdata should be audio
    - "/api/user/update_convo_notifications",
    - "/api/chat/update_chat_background?<chat_id>" -- formdata should be photo