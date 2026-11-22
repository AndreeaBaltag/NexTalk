import { useState, useEffect, useRef, useId } from "react"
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

const visuallyHiddenStyle = {
    position: "absolute",
    clipPath: "inset(50%)",
    overflow: "hidden",
    width: "1px", height: "1px",
    margin: "-1px", padding: 0,
    border: 0,
    whiteSpace: "nowrap"
}

const iconButtonResetStyle = {
    background: "none", border: "none",
    padding: 0,
    display: "inline-flex",
    alignItems: "center",
    color: "inherit",
    cursor: "pointer"
}

const getList = async (path) => {
    const result = await customFetch(`${API}${path}`, { method: "GET", credentials: "include" })
    if (!result.ok) return []

    const data = await result.json()
    return Array.isArray(data) ? data : []
}

const sendRequest = async (method, path, body) => {
    const options = { method, credentials: "include" }

    if (body !== undefined) {
        options.headers = { "Content-Type": "application/json" }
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
        } finally {setBusy(false)}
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
            <div className="searchResultCard friendRequestDeleted" role="listitem">
                <h3 role="status">Friend request deleted</h3>
            </div>
        )
    }

    return (
        <div className="searchResultCard" role="listitem" style={{ position: "relative" }}>
            <div className="requestUserInfo">
                <div className="avatarWrapper">
                    {user.photo_base64 ? (
                        <img
                            src={`data:image/png;base64,${user.photo_base64}`}
                            alt=""
                        />
                    ) : (<User aria-hidden="true" />)}
                </div>

                <div>
                    <h2>{user.username}</h2>
                    {relation === "outgoing" && <small>Request sent</small>}
                    {relation === "incoming" && <small>Wants to be your friend</small>}
                    {error && <small className="red" role="alert">{error}</small>}
                </div>
            </div>

            <div className="searchResultActions">
                {relation === null && !isBlocked && (
                    <>
                        <button
                            type="button" className="iconActionBtn addBtn" title="Add friend"
                            aria-label={`Add ${user.username} as friend`}
                            disabled={busy} onClick={onAddFriend}
                        >
                            <AddFriendRequest aria-hidden="true" />
                        </button>

                        <button
                            type="button" className="iconActionBtn blockBtn"
                            title={`Block ${user.username}`}
                            aria-label={`Block ${user.username}`}
                            disabled={busy} onClick={onBlockUser}
                        >
                            <BlockUser className="red" aria-hidden="true" />
                        </button>
                    </>
                )}

                {relation === "outgoing" && !isBlocked && (
                    <button
                        type="button" className="iconActionBtn blockBtn"
                        title="Cancel friend request"
                        aria-label={`Cancel friend request to ${user.username}`}
                        disabled={busy} onClick={onCancelRequest}
                    >
                        <CancelFriendRequest className="red" aria-hidden="true" />
                    </button>
                )}

                {relation === "incoming" && !isBlocked && (
                    <>
                        <button
                            type="button" className="iconActionBtn addBtn" title="Accept friend request"
                            aria-label={`Accept friend request from ${user.username}`}
                            disabled={busy} onClick={onAccept}
                        >
                            <AddFriendRequest aria-hidden="true" />
                        </button>

                        <button
                            type="button" className="iconActionBtn blockBtn"
                            title="Reject friend request"
                            aria-label={`Reject friend request from ${user.username}`}
                            disabled={busy} onClick={onReject}
                        >
                            <CancelFriendRequest className="red" aria-hidden="true" />
                        </button>
                    </>
                )}

                {relation === "friends" && !isBlocked && (
                    <>
                        <button
                            type="button" className="iconActionBtn blockBtn"
                            title="Remove friend"
                            aria-label={`Remove ${user.username} from friends`}
                            disabled={busy} onClick={onRemoveFriend}
                        >
                            <RemoveFriend className="red" aria-hidden="true" />
                        </button>

                        <button
                            type="button" className="iconActionBtn blockBtn"
                            title={`Block ${user.username}`}
                            aria-label={`Block ${user.username}`}
                            disabled={busy} onClick={onBlockUser}
                        >
                            <BlockUser className="red" aria-hidden="true" />
                        </button>
                    </>
                )}
            </div>

            {isBlocked && (
                <div className="contactActionMenu" role="status" style={{ right: "0", width: "auto" }}>
                    <button type="button" disabled style={{ pointerEvents: "none" }}>
                        <BlockUser className="red" aria-hidden="true" />
                        <span>{`${user.username} blocked`}</span>
                    </button>
                </div>
            )}
        </div>
    )
}

function FriendsModal({ requests, setRequests, onFriendsChanged, onClose }) {
    const [searchUsers, setSearchUsers] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")

    const [searchResults, setSearchResults] = useState([])
    const [requestsError, setRequestsError] = useState("")

    const modalTitleId = useId()
    const userSearchInputId = useId()
    const searchInputRef = useRef(null)

    useEffect(() => {
        searchInputRef.current?.focus()

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                e.stopPropagation()
                onClose()
            }
        }

        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [onClose])

    useEffect(() => {
        const timer = setTimeout(() => { setDebouncedSearch(searchUsers) }, 400)
        return () => clearTimeout(timer)
    }, [searchUsers])

    useEffect(() => {
        const query = debouncedSearch.trim()
        if (query === "") return setSearchResults([])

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
        <div id="friendsModal" role="dialog" aria-labelledby={modalTitleId}>
            <h2 id={modalTitleId}>Add friend</h2>

            <search>
                <div id="searchContexts">
                    <label htmlFor={userSearchInputId} className="visually-hidden" style={visuallyHiddenStyle}>
                        Search for users
                    </label>
                    <input
                        ref={searchInputRef} id={userSearchInputId} type="text"
                        placeholder="Search for users..."
                        autoCorrect="off" autoCapitalize="none" spellCheck={false}
                        onChange={(e) => setSearchUsers(e.target.value)}
                        value={searchUsers}
                    />
                    <Search aria-hidden="true" />
                </div>
            </search>

            {searchResults.length !== 0 && (
                <div id="userSearchResults" role="list">
                    {searchResults.map((user) => (
                        <SearchResultCard
                            key={`${user.username}:${user.relation ?? "none"}`}
                            user={user}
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
                    <div className="requestsList" role="list">
                        {requests.map((user) => (
                            <div className="requestCard" role="listitem" key={user.username}>
                                <div className="requestUserInfo">
                                    <div className="avatarWrapper">
                                        {!user.photoBase64 ? (
                                            <User aria-hidden="true" />
                                        ) : (
                                            <img
                                                src={user.photoBase64.startsWith("data:") ? user.photoBase64 : `data:image/png;base64,${user.photoBase64}`}
                                                alt=""
                                            />
                                        )}
                                    </div>
                                    <span>{user.username}</span>
                                </div>

                                <div className="requestActions">
                                    <button
                                        type="button" className="btnAccept"
                                        aria-label={`Accept friend request from ${user.username}`}
                                        onClick={() => handleAnswerIncomingRequest(user.username, "accepted")}
                                    >
                                        Accept
                                    </button>

                                    <button
                                        type="button" className="btnReject"
                                        aria-label={`Reject friend request from ${user.username}`}
                                        onClick={() => handleAnswerIncomingRequest(user.username, "rejected")}
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {requestsError && <p className="red" role="alert">{requestsError}</p>}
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
        <div id="menuActiveUsers" role="region" aria-label="Active friends">
            {/* websocket cu conexiunea + schimbat contacts in ce returneaza socketul */}
            {contacts.length === 0 && <h2>No active friends at the moment</h2>}
            {contacts.map((contact) => (
                <div key={contact.username} className="activeUserCard">
                    <div className="avatarWrapper">
                        {contact.photoBase64 ? (
                            <img src={`data:image/png;base64,${contact.photoBase64}`} alt="" />
                        ) : (
                            <User aria-hidden="true" />
                        )}
                        <div className="activeCircle" aria-hidden="true"></div>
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

    const contextSearchId = useId()
    const addFriendBtnRef = useRef(null)

    useEffect(() => {
        let cancelled = false

        fetchFriendRequests()
            .then((data) => { if (!cancelled) setRequests(data) })
            .catch((error) => console.error("Error fetching requests:", error))

        return () => { cancelled = true }
    }, [])

    const handleCloseModal = () => {
        setfriendsOpen(false)
        requestAnimationFrame(() => addFriendBtnRef.current?.focus())
    }

    return (
        <div id="avatarAndActive">
            <div id="userDisplay"><h2 className="cursive">{userInfo.username}</h2></div>

            <search>
                <div id="searchContexts">
                    <button
                        ref={addFriendBtnRef} type="button"
                        aria-expanded={friendsOpen} aria-controls="friendsModal"
                        aria-label={
                            requests.length > 0
                                ? `Add friend (${requests.length} pending requests)`
                                : "Add friend"
                        }
                        style={iconButtonResetStyle}
                        onClick={() => setfriendsOpen(!friendsOpen)}
                    >
                        <Add className={friendsOpen ? "active" : ""} aria-hidden="true" />
                    </button>

                    <label htmlFor={contextSearchId} className="visually-hidden" style={visuallyHiddenStyle}>
                        Search for contacts and groups
                    </label>
                    <input
                        id={contextSearchId} type="text"
                        placeholder="Search for contacts and groups"
                        autoCorrect="off" autoCapitalize="none" spellCheck={false}
                        onChange={(e) => setSearchConversations(e.target.value)}
                        value={searchConversations}
                    />

                    {requests.length > 0 && (
                        <div id="notifications" aria-hidden="true">
                            {requests.length}
                        </div>
                    )}
                </div>
            </search>

            <MenuActiveUsers refreshKey={friendsVersion} />

            {friendsOpen && (
                <FriendsModal
                    requests={requests}
                    setRequests={setRequests}
                    onFriendsChanged={() => setFriendsVersion(v => v + 1)}
                    onClose={handleCloseModal}
                />
            )}
        </div>
    )
}