import { useState, useEffect } from "react"
import { useTheme, customFetch } from "../Contexts.jsx"

import Add from "../assets/icons/Add.svg?react"
import AddFriendRequest from "../assets/icons/AddFriendRequest.svg?react"
import CancelFriendRequest from "../assets/icons/CancelFriendRequest.svg?react"
import RemoveFriend from "../assets/icons/RemoveFriend.svg?react"
import BlockUser from "../assets/icons/BlockUser.svg?react"
import User from "../assets/icons/User.svg?react"
import Search from "../assets/icons/Search.svg?react"

import "./Menu.css"

const fetchSuggestions = async (username) => {
    const KEY_PATH = import.meta.env.VITE_KEY_PATH

    const result = await customFetch(`https://${KEY_PATH}:3000/api/user/search_users?username=${username}`, {
        method: "GET",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
    })

    const data = await result.json()
    return data
}

function FriendsModal() {
    const [searchUsers, setSearchUsers] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")

    const [searchResults, setSearchResults] = useState([])

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchUsers)
        }, 400)

        return () => clearTimeout(timer)
    }, [searchUsers])

    useEffect(() => {
        const getSuggestions = async () => {
            if (debouncedSearch.trim() !== "") {
                try {
                    const data = await fetchSuggestions(debouncedSearch)
                    
                    if (Array.isArray(data) && data.length > 0) setSearchResults(data)
                    else setSearchResults([])
                } catch (error) {
                    console.error("Error fetching user suggestions:", error)
                    setSearchResults([])
                }
            } else setSearchResults([])
        }

        getSuggestions()
    }, [debouncedSearch])

    const [requests, setRequests] = useState([
        { id: 1, username: "Alex_Dev" },
        { id: 2, username: "Elena99" }
    ])

    const handleAddFriend = async (username) => {
        if (!username) return
        const KEY_PATH = import.meta.env.VITE_KEY_PATH

        await customFetch(`https://${KEY_PATH}:3000/api/friends/send_friend_request`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({username: username})
        })
    }

    const answerFriendRequest = async (username, status) => {
        if (!username || !status) return

        const KEY_PATH = import.meta.env.VITE_KEY_PATH

        await customFetch(`https://${KEY_PATH}:3000/api/friends/answer_request`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({username: username, status: status})
        })
    }

    const handleBlockUser = (username) => {}
    
    return (
        <div id="friendsModal">
            <h2>Add friend</h2>

            <div id="searchContexts">
                <input 
                    type="text" 
                    placeholder="Search for users..."
                    onChange={(e) => setSearchUsers(e.target.value)}
                    value={searchUsers}
                />
                <Search />
            </div>

            {searchResults.length !== 0 && (
                <div id="userSearchResults">
                    {searchResults.map((user, index) => (
                        <div className="searchResultCard" key={user.username || index}>
                            <div className="requestUserInfo">
                                <div className="avatarWrapper">
                                    {user.photo_base64 ? (
                                        <img 
                                            src={
                                                user.photo_base64.startsWith("data:") 
                                                    ? user.photo_base64 
                                                    : `data:image/png;base64,${user.photo_base64}`
                                            } 
                                            alt={user.username} 
                                        />
                                    ) : (
                                        <User />
                                    )}
                                </div>
                                <span>{user.username}</span>
                            </div>
                            
                            <div className="searchResultActions">
                                <button 
                                    className="iconActionBtn addBtn" 
                                    title={user.friend_request_status == "pending" ? "Accept Friend Request" :
                                    user.friend_request_status == "accepted" ? "Remove Friend" :
                                    "Add Friend"}
                                    onClick={() => {user.friend_request_status == "pending" && answerFriendRequest(user.username, "accepted")}}
                                >
                                    {user.friend_request_status == "accepted" ? <RemoveFriend /> : <AddFriendRequest />}
                                </button>

                                <button 
                                    className="iconActionBtn blockBtn" 
                                    title={user.friend_request_status == "pending" ? "Remove Friend Request" : "Block User"}
                                    onClick={() => 
                                        user.friend_request_status == "pending" ? answerFriendRequest(user.username, "rejected") :
                                        handleBlockUser(user.username)
                                    }
                                >
                                    {user.friend_request_status == "pending" ? <CancelFriendRequest className="red"/> : <BlockUser className="red"/>}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="requestsSection">
                <h3>Friend requests</h3>
                {requests.length === 0 ? (
                    <p className="noRequests">No pending requests</p>
                ) : (
                    <div className="requestsList">
                        {requests.map((user) => (
                            <div className="requestCard" key={user.id}>
                                <div className="requestUserInfo">
                                    <div className="avatarWrapper">
                                        <User />
                                    </div>
                                    <span>{user.username}</span>
                                </div>
                                <div className="requestActions">
                                    <button 
                                        className="btnAccept" 
                                        onClick={() => handleAccept(user.id)}
                                    >
                                        Accept
                                    </button>
                                    <button 
                                        className="btnReject" 
                                        onClick={() => handleReject(user.id)}
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default function AvatarAndActive() {
    const [friendsOpen, setfriendsOpen] = useState(false)
    const { userInfo } = useTheme()

    const [searchConversations, setSearchConversations] = useState("")

    return (
        <div id="avatarAndActive">
            <div id="userDisplay">
                <h2 className="cursive">{userInfo.username}</h2>
            </div>

            <div id="searchContexts">
                <Add className={friendsOpen ? "active" : ""} onClick={() => setfriendsOpen(!friendsOpen)}/>
                    
                <input 
                    type="text" 
                    placeholder="Search for contacts and groups"
                    onChange={(e) => setSearchConversations(e.target.value)}
                    value={searchConversations}
                />
            </div>

            <div id="menuActiveUsers">
                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>
            </div>

            {friendsOpen && <FriendsModal />}
        </div>
    )
}