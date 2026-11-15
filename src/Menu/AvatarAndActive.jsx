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
const API = `https://${KEY_PATH}:3000/api`

const getList = async (path) => {
    const result = await customFetch(`${API}${path}`, { method: "GET", credentials: 'include' })
    if (!result.ok) return []

    const data = await result.json()
    return Array.isArray(data) ? data : []
}

const sendRequest = async (method, path, body) => {
    const options = { method, credentials: 'include' }

    if (body !== undefined) {
        options.headers = { 'Content-Type': 'application/json' }
        options.body = JSON.stringify(body)
    }

    const result = await customFetch(`${API}${path}`, options)

    let message = ""
    try { message = (await result.json()).message ?? "" } catch {}

    return { ok: result.ok, status: result.status, message }
}

const fetchSuggestions = (username) => getList(`/user/search_users?username=${encodeURIComponent(username)}`)
const fetchFriendRequests = () => getList("/friends/get_requests")
const fetchContacts = () => getList("/friends")

const sendFriendRequest = (username) => sendRequest("POST", "/friends/friend_request", { username })
const cancelFriendRequest = (username) => sendRequest("DELETE", "/friends/friend_request", { username })
const answerFriendRequest = (username, status) => sendRequest("PATCH", "/friends/requests/answer", { username, status })
const removeFriend = (username) => sendRequest("DELETE", `/friends/user/${encodeURIComponent(username)}`)

const blockUserRequest = (username) => sendRequest("POST", "/user/block", { username })
const unblockUserRequest = (username) => sendRequest("DELETE", "/user/block", { username })

function SearchResultCard({ user, onRemoveFromList, onAnswered, onFriendsChanged }) {
    const [relation, setRelation] = useState(user.relation ?? null)
    const [isDeleted, setIsDeleted] = useState(false)
    const [isBlocked, setIsBlocked] = useState(false) 
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")

    const run = async (action, onSuccess) => {
        if (busy) return

        setBusy(true)
        setError("")

        try {
            const { ok, message } = await action()

            if (ok) onSuccess()
            else setError(message || "Something went wrong")
        } catch {
            setError("Server connection error")
        } finally {
            setBusy(false)
        }
    }

    const onAddFriend = () => run(
        () => sendFriendRequest(user.username),
        () => setRelation("outgoing")
    )

    const onCancelRequest = () => run(
        () => cancelFriendRequest(user.username),
        () => {
            setIsDeleted(true)
            setTimeout(() => onRemoveFromList(user.username), 3000)
        }
    )

    const onAccept = () => run(
        () => answerFriendRequest(user.username, "accepted"),
        () => {
            setRelation("friends")
            onAnswered(user.username, "accepted")
        }
    )

    const onReject = () => run(
        () => answerFriendRequest(user.username, "rejected"),
        () => {
            setRelation(null)
            onAnswered(user.username, "rejected")
        }
    )

    const onRemoveFriend = () => run(
        () => removeFriend(user.username),
        () => {
            setRelation(null)
            onFriendsChanged()
        }
    )

    const onBlockUser = () => run(
        () => blockUserRequest(user.username),
        () => {
            setIsBlocked(true)
            if (relation === "friends") onFriendsChanged()
            setTimeout(() => onRemoveFromList(user.username), 3000)
        }
    )

    if (isDeleted) {
        return (
            <div className="searchResultCard friendRequestDeleted">
                <h3>Friend request deleted</h3>
            </div>
        )
    }

    return (
        <div className="searchResultCard" style={{ position: 'relative' }}>
            <div className="requestUserInfo">
                <div className="avatarWrapper">
                    {user.photo_base64 ? (
                        <img 
                            src={`data:image/png;base64,${user.photo_base64}`} 
                            alt={user.username} 
                        />
                    ) : (<User />)}
                </div>

                <div>
                    <h2>{user.username}</h2>
                    {relation === "outgoing" && <small>Request sent</small>}
                    {relation === "incoming" && <small>Wants to be your friend</small>}
                    {error && <small className="red">{error}</small>}
                </div>
            </div>
            
            <div className="searchResultActions">
                {relation === null && !isBlocked && (
                    <>
                        <button className="iconActionBtn addBtn" title="Add friend" disabled={busy} onClick={onAddFriend}>
                            <AddFriendRequest />
                        </button>

                        <button className="iconActionBtn blockBtn" title={`Block ${user.username}`} disabled={busy} onClick={onBlockUser}>
                            <BlockUser className="red" />
                        </button>
                    </>
                )}

                {relation === "outgoing" && !isBlocked && (
                    <button className="iconActionBtn blockBtn" title="Cancel friend request" disabled={busy} onClick={onCancelRequest}>
                        <CancelFriendRequest className="red" />
                    </button>
                )}

                {relation === "incoming" && !isBlocked && (
                    <>
                        <button className="iconActionBtn addBtn" title="Accept friend request" disabled={busy} onClick={onAccept}>
                            <AddFriendRequest />
                        </button>

                        <button className="iconActionBtn blockBtn" title="Reject friend request" disabled={busy} onClick={onReject}>
                            <CancelFriendRequest className="red" />
                        </button>
                    </>
                )}

                {relation === "friends" && !isBlocked && (
                    <>
                        <button className="iconActionBtn blockBtn" title="Remove friend" disabled={busy} onClick={onRemoveFriend}>
                            <RemoveFriend className="red" />
                        </button>

                        <button className="iconActionBtn blockBtn" title={`Block ${user.username}`} disabled={busy} onClick={onBlockUser}>
                            <BlockUser className="red" />
                        </button>
                    </>
                )}
            </div>

            {isBlocked && (
                <div className="contactActionMenu" style={{ right: '0', width: 'auto' }}>
                    <button style={{ pointerEvents: 'none' }}>
                        <BlockUser className="red" />
                        <span>{`${user.username} blocked`}</span>
                    </button>
                </div>
            )}
        </div>
    )
}

function FriendsModal({ requests, setRequests, onFriendsChanged }) {
    const [searchUsers, setSearchUsers] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")

    const [searchResults, setSearchResults] = useState([])
    const [requestsError, setRequestsError] = useState("")

    useEffect(() => {
        const timer = setTimeout(() => {setDebouncedSearch(searchUsers)}, 400)
        return () => clearTimeout(timer)
    }, [searchUsers])

    useEffect(() => {
        const query = debouncedSearch.trim()

        if (query === "") {
            setSearchResults([])
            return
        }

        let cancelled = false

        fetchSuggestions(query)
            .then((data) => { if (!cancelled) setSearchResults(data) })
            .catch((error) => {
                console.error("Error fetching user suggestions:", error)
                if (!cancelled) setSearchResults([])
            })

        return () => { cancelled = true }
    }, [debouncedSearch])

    const handleRemoveFromList = (username) => {
        setSearchResults(prev => prev.filter(user => user.username !== username))
    }

    const handleAnsweredFromSearch = (username, status) => {
        setRequests(prev => prev.filter(req => req.username !== username))
        if (status === "accepted") onFriendsChanged()
    }

    const handleAnswerIncomingRequest = async (username, status) => {
        setRequestsError("")

        try {
            const { ok, message } = await answerFriendRequest(username, status)

            if (ok) {
                setRequests(prev => prev.filter(req => req.username !== username))
                if (status === "accepted") onFriendsChanged()
            } else setRequestsError(message || "Something went wrong")
        } catch {
            setRequestsError("Server connection error")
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
                    {searchResults.map((user) => (
                        <SearchResultCard 
                            key={`${user.username}:${user.relation ?? "none"}`} user={user} 
                            onRemoveFromList={handleRemoveFromList}
                            onAnswered={handleAnsweredFromSearch}
                            onFriendsChanged={onFriendsChanged}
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
                            <div className="requestCard" key={user.username}>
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

                {requestsError && <p className="red">{requestsError}</p>}
            </div>
        </div>
    )
}

function MenuActiveUsers({ refreshKey }) {
    const [contacts, setContacts] = useState([])

    useEffect(() => {
        let cancelled = false

        fetchContacts()
            .then((data) => { if (!cancelled) setContacts(data) })
            .catch((error) => console.error("Error fetching contacts:", error))

        return () => { cancelled = true }
    }, [refreshKey])

    return (
        <div id="menuActiveUsers">
            {/* websocket cu conexiunea + schimbat contacts in ce returneaza socketul */}
            {/*h2-ul e dacă lista/starea e goală*/}
            <h2>No active friends at the moment</h2>
            {contacts.map((contact) => (
                <div key={contact.username} className="activeUserCard">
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
    const { userInfo } = useTheme()

    const [friendsOpen, setfriendsOpen] = useState(false)
    const [requests, setRequests] = useState([])

    const [searchConversations, setSearchConversations] = useState("")
    const [friendsVersion, setFriendsVersion] = useState(0)

    useEffect(() => {
        let cancelled = false

        fetchFriendRequests()
            .then((data) => { if (!cancelled) setRequests(data) })
            .catch((error) => console.error("Error fetching requests:", error))

        return () => { cancelled = true }
    }, [])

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

                {requests.length > 0 && (<div id="notifications">{requests.length}</div>)}
            </div>

            <MenuActiveUsers refreshKey={friendsVersion} />

            {friendsOpen && (
                <FriendsModal
                    requests={requests}
                    setRequests={setRequests}
                    onFriendsChanged={() => setFriendsVersion(v => v + 1)}
                />
            )}
        </div>
    )
}