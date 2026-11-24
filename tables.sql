drop table calendar;
drop table chat;
drop table event;
drop table friend_request;
drop table membership;
drop table message;
drop table notification;
drop table poll;
drop table poll_option;
drop table poll_vote;
drop table session;
drop table user;
drop table user_block;
drop table user_settings;



create table user  (user_id varchar(255) primary key,
					username varchar(20) unique not null,
					password varchar(512) not null,
                    email varchar(50) unique not null,
                    join_date timestamp default CURRENT_TIMESTAMP,
                    description varchar(50),
					phone_number varchar(15),
					public_key text,
                    encrypted_private_key text);


create table session   (session_id varchar(255) primary key,
						user_id varchar(255) not null,
                        started_at timestamp default CURRENT_TIMESTAMP,
                        ended_at timestamp default null,
                        last_active timestamp default CURRENT_TIMESTAMP,

                        foreign key (user_id) references user (user_id) on delete cascade);
	
                    
create table chat   (chat_id varchar(255) primary key,
					chat_name varchar(50),
                    description text,
                    is_group boolean default false,
                    created_at timestamp default CURRENT_TIMESTAMP);
                    
create table membership(membership_id varchar(255) primary key,
						user_id varchar(255) not null,
                        chat_id varchar(255) not null,
                        encrypted_chat_key text not null,
                        join_date timestamp default CURRENT_TIMESTAMP,
                        last_read_message_id varchar(255),
                        last_read_at timestamp default CURRENT_TIMESTAMP,
                        
                        unique(chat_id, user_id),
                        foreign key (user_id) references user (user_id) on delete cascade,
                        foreign key (chat_id) references chat (chat_id) on delete cascade);
                    
create table message   (message_id varchar(255) primary key,
						sender_id varchar(255),
						chat_id varchar(255),
                        content text,
                        created_at timestamp default CURRENT_TIMESTAMP,
                        type varchar(50) default 'TEXT',
                        
                        foreign key (chat_id) references chat (chat_id) on delete cascade,
                        foreign key (sender_id) references user (user_id) on delete cascade);
                        
create table user_block(blocker_id varchar(255),
						blocked_id varchar(255),
                        blocked_at timestamp default CURRENT_TIMESTAMP,
                        
                        primary key (blocker_id, blocked_id),
                        
                        foreign key (blocker_id) references user (user_id) on delete cascade,
						foreign key(blocked_id) references user (user_id) on delete cascade,
                        
                        constraint self_block_constraint check (blocked_id != blocker_id));


create table poll  (poll_id varchar(255) primary key,
					message_id varchar(255) unique not null,
                    question varchar(255) not null,
                    allows_multiple_choices boolean default false,
				
                    foreign key (message_id) references message (message_id) on delete cascade);
                    
create table poll_option   (option_id varchar(255) primary key,
							poll_id varchar(255) not null,
                            option_text varchar(50),
                            foreign key (poll_id) references poll (poll_id) on delete cascade);
                            
create table poll_vote (option_id varchar(255) not null,
						poll_id varchar(255) not null,
                        user_id varchar(255) not null,
                        voted_at timestamp default CURRENT_TIMESTAMP,
                        
                        primary key (option_id, user_id),
                        foreign key (option_id) references poll_option (option_id) on delete cascade,
                        foreign key (poll_id) references poll (poll_id) on delete cascade,
                        foreign key (user_id) references user (user_id) on delete cascade);
                        
                        
create table notification  (notification_id varchar(255) primary key,
							chat_id varchar(255),
                            sender_id varchar(255),
                            receiver_id varchar(255),
                            info json,
                            
                            foreign key (sender_id) references user (user_id) on delete set null,
                            foreign key (receiver_id) references user (user_id) on delete set null,
                            foreign key (chat_id) references chat (chat_id) on delete set null);
                            
                            
create table calendar  (calendar_id varchar(255) primary key,
						chat_id varchar(255) unique not null,
                        created_at timestamp default CURRENT_TIMESTAMP,
                        foreign key (chat_id) references chat (chat_id) on delete cascade);
                        
create table event (event_id varchar(255) primary key,
					calendar_id varchar(255) not null,
                    user_id varchar(255) not null,
                    name text,
                    description text,
                    starts_at timestamp not null,
                    ends_at timestamp not null,
                    is_all_day bool default false,
                    created_at timestamp default CURRENT_TIMESTAMP,
                    
                    foreign key (calendar_id) references calendar (calendar_id) on delete cascade,
                    foreign key (user_id) references user (user_id) on delete cascade,
                    
                    constraint chk_event_times check (ends_at > starts_at));
			

create table friend_request (sender_id varchar(255),
							receiver_id varchar(255),
                            
                            primary key(sender_id, receiver_id),
							sent_at timestamp default current_timestamp,
                            answered_at timestamp default current_timestamp,
                            status enum('accepted', 'pending', 'rejected')
                            constraint no_self_friend_request check (sender_id != receiver_id));


create table user_settings( user_id varchar(255),
							theme_preferences json default ('{ "data-palette": 1, "defaultFont": "font1", "defaultPatternBackground": "bg1" }'),
							notification_preferences json default ('{"muteAllMessages": false, "muteGroupMessages": false, "muteAllCalls": false, "muteGroupCalls": false}'),
                            email_visibility enum ('public', 'friends', 'private') default 'friends',
							description_visibility enum ('public', 'friends', 'private') default 'public',
							new_chat_availability enum ('public', 'friends') default 'public',
                            convo_delete_enabled bool default false,
                            convo_delete_message varchar(512),
                            
                            foreign key (user_id) references user (user_id) on delete cascade);
                            
create table chat_settings (chat_id varchar(255),
							chat_theme json default ('{ "data_palette": 1,
														"default_font": "font1", 
														"default_pattern_background": "bg1",
														"custom_bg_enabled": "0",
														"custom_pallete_enabled": "0"}'),
                            custom_colors json default (json_array("#000000", "#333333", "#666666", "#999999", "#cccccc")),
                            
                            foreign key (chat_id) references chat(chat_id) on delete cascade);
						

set global event_scheduler = on;

show variables like 'session_scheduler';
    
create event expire_sessions
on schedule every 1 day
do 
	update nextalk_db.session
    set end_time = NOW()
    where end_time is null and last_active < NOW() - interval 30 day;
    
select * from user_settings;