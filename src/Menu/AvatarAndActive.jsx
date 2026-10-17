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

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const fetchSuggestions = async (username) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/user/search_users?username=${encodeURIComponent(username)}`, {
        method: "GET",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
    })

    if (!result.ok) return []
    return await result.json()
}

const fetchFriendRequests = async () => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/friends/get_requests`, {
        method: "GET",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
    })

    const data = await result.json()
    return data
}

const fetchContacts = async ()=> {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/friends`, {
        method: "GET",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
    })

    const data = await result.json()
    return data
}

const handleAddFriend = async (username) => {
    if (!username) return false

    const result = await customFetch(`https://${KEY_PATH}:3000/api/friends/friend_request`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username })
    })
    return result.ok
}

const answerFriendRequest = async (username, status) => {
    if (!username || !status) return false

    const result = await customFetch(`https://${KEY_PATH}:3000/api/friends/requests/answer`, {
        method: "PATCH",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, status })
    })
    return result.ok
}

const deleteFriendRequest = async (username) => {
    if (!username) return false

    const result = await customFetch(`https://${KEY_PATH}:3000/api/friends/friend_request`, {
        method: "DELETE",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username })
    })
    return result.ok
}

const handleBlockUserAPI = async (username) => {
    // API logic for blocking a user
    return true
}

function SearchResultCard({ user, onRemoveFromList }) {
    const [isDeleted, setIsDeleted] = useState(false)
    const [currentStatus, setCurrentStatus] = useState(user.friend_request_status)

    const handleDeleteRequest = async () => {
        const success = await deleteFriendRequest(user.username)

        if (success) {
            setIsDeleted(true)
            setTimeout(() => {onRemoveFromList(user.username)}, 3000)
        }
    }

    const onAddFriend = async () => {
        const success = await handleAddFriend(user.username)
        if (success) setCurrentStatus("pending")
    }

    const onAnswerRequest = async (status) => {
        const success = await answerFriendRequest(user.username, status)
        if (success) setCurrentStatus(status)
    }

    if (isDeleted) {
        return (
            <div className="searchResultCard friendRequestDeleted">
                <h3>Friend request deleted</h3>
            </div>
        )
    }

    return (
        <div className="searchResultCard">
            <div className="requestUserInfo">
                <div className="avatarWrapper">
                    {user.photo_base64 ? (
                        <img 
                            src={`data:image/png;base64,${user.photo_base64}`} 
                            alt={user.username} 
                        />
                    ) : (<User />)}
                </div>

                <span>{user.username}</span>
            </div>
            
            <div className="searchResultActions">
                {!currentStatus && (
                    <button className="iconActionBtn addBtn" title="Add Friend" onClick={onAddFriend}>
                        <AddFriendRequest />
                    </button>
                )}

                {currentStatus === "pending" && (
                    <button className="iconActionBtn addBtn" title="Accept Friend Request" onClick={() => onAnswerRequest("accepted")}>
                        <AddFriendRequest />
                    </button>
                )}

                {currentStatus === "accepted" && (
                    <button className="iconActionBtn addBtn" title="Remove Friend"
                        // Implement remove logic if needed
                    >
                        <RemoveFriend />
                    </button>
                )}

                <button 
                    className="iconActionBtn blockBtn" 
                    title={currentStatus === "pending" ? "Remove Friend Request" : "Block User"}
                    onClick={() => 
                        currentStatus === "pending" 
                            ? handleDeleteRequest() 
                            : handleBlockUserAPI(user.username)
                    }
                >
                    {currentStatus === "pending" ? <CancelFriendRequest className="red"/> : <BlockUser className="red"/>}
                </button>
            </div>
        </div>
    )
}

function FriendsModal() {
    const [searchUsers, setSearchUsers] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")

    const [searchResults, setSearchResults] = useState([])
    const [requests, setRequests] = useState([])

    useEffect(() => {
        const getRequests = async () => {
            try {
                const data = await fetchFriendRequests()
                setRequests(data)
            } catch (error) {
                console.error("Error fetching requests:", error)
            }
        }
        getRequests()
    }, [])

    useEffect(() => {
        const timer = setTimeout(() => {setDebouncedSearch(searchUsers)}, 400)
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

    const handleRemoveFromList = (username) => {
        setSearchResults(prev => prev.filter(user => user.username !== username))
    }

    const handleAnswerIncomingRequest = async (username, status) => {
        const success = await answerFriendRequest(username, status)
        
        if (success) {
            setRequests(prev => prev.filter(req => req.username !== username))
        }
    }

    return (
        <div id="friendsModal">
            <h2>Add friend</h2>

            <div id="searchContexts">
                <input 
                    type="text" placeholder="Search for users..."
                    onChange={(e) => setSearchUsers(e.target.value)}
                    value={searchUsers}
                />
                <Search />
            </div>

            {searchResults.length !== 0 && (
                <div id="userSearchResults">
                    {searchResults.map((user, index) => (
                        <SearchResultCard 
                            key={user.username || index} user={user} 
                            onRemoveFromList={handleRemoveFromList}
                        />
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
                            <div className="requestCard" key={user.id || user.username}>
                                <div className="requestUserInfo">
                                    <div className="avatarWrapper">
                                        {!user.photoBase64 ? 
                                        (<User />) : (
                                            <img 
                                                src={user.photoBase64.startsWith("data:") ? user.photoBase64 : `data:image/png;base64,${user.photoBase64}`} 
                                                alt="User avatar"
                                            />
                                        )}
                                    </div>
                                    <span>{user.username}</span>
                                </div>

                                <div className="requestActions">
                                    <button className="btnAccept" onClick={() => handleAnswerIncomingRequest(user.username, "accepted")}>
                                        Accept
                                    </button>

                                    <button className="btnReject" onClick={() => handleAnswerIncomingRequest(user.username, "rejected")}>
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

function MenuActiveUsers() {
    const [contacts, setContacts] = useState([])
    useEffect(() => {
        fetchContacts().then((data) => {setContacts(data)})
    }, [])

    return (
        <div id="menuActiveUsers">
            {contacts.map((contact, index) => (
                <div key={index} className="activeUserCard">
                    <div className="avatarWrapper">
                        {contact.photoBase64 ? (
                            <img src={`data:image/png;base64,${contact.photoBase64}`} alt="Profile" />
                        ) : (
                            <User />
                        )}
                        <div className="activeCircle"></div>
                        {/*verific mai incolo daca e activ <div className="activeCircle"></div>*/}
                    </div>
                    
                    <h4>{contact.username}</h4>
                </div>
            ))} 
        </div>
    )
}

export default function AvatarAndActive() {
    const [friendsOpen, setfriendsOpen] = useState(false)
    const { userInfo } = useTheme()
    const [searchConversations, setSearchConversations] = useState("")

    return (
        <div id="avatarAndActive">
            <div id="userDisplay"><h2 className="cursive">{userInfo.username}</h2></div>

            <div id="searchContexts">
                <Add className={friendsOpen ? "active" : ""} onClick={() => setfriendsOpen(!friendsOpen)}/>

                <input 
                    type="text" 
                    placeholder="Search for contacts and groups"
                    onChange={(e) => setSearchConversations(e.target.value)}
                    value={searchConversations}
                />
            </div>

            {<MenuActiveUsers />}

            {friendsOpen && <FriendsModal />}
        </div>
    )
}