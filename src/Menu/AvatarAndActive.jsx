import { useState } from "react"
import { useTheme } from "../Contexts.jsx"

import Add from "../assets/icons/Add.svg?react"
import AddFriend from "../assets/icons/AddFriend.svg?react"
import BlockUser from "../assets/icons/BlockUser.svg?react"
import User from "../assets/icons/User.svg?react"
import Search from "../assets/icons/Search.svg?react"

import "./Menu.css"

function FriendsModal() {
    const [searchUsers, setSearchUsers] = useState("")
    const [searchResults, setSearchResults] = useState([
        "Gigel Frone", "Fane Baros", "Mișu Pișu"
    ])

    const [requests, setRequests] = useState([
        { id: 1, username: "Alex_Dev" },
        { id: 2, username: "Elena99" }
    ])

    const handleAccept = (username) => {}
    const handleReject = (username) => {}
    const handleAddFriend = (username) => {}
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
                    {searchResults.map((username, index) => (
                        <div className="searchResultCard" key={index}>
                            <div className="requestUserInfo">
                                <div className="avatarWrapper">
                                    <User />
                                </div>
                                <span>{username}</span>
                            </div>
                            
                            <div className="searchResultActions">
                                <button 
                                    className="iconActionBtn addBtn" 
                                    title="Add Friend"
                                    onClick={() => handleAddFriend(username)}
                                >
                                    <AddFriend />
                                </button>
                                <button 
                                    className="iconActionBtn blockBtn" 
                                    title="Block User"
                                    onClick={() => handleBlockUser(username)}
                                >
                                    <BlockUser />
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