import { useState, useEffect, useRef, useId } from "react"
import { customFetch } from "../Contexts.jsx"
import AvatarAndActive from "./AvatarAndActive.jsx"

import User from "../assets/icons/User.svg?react"
import More from "../assets/icons/More.svg?react"
import RemoveFriend from "../assets/icons/RemoveFriend.svg?react"
import BlockUser from "../assets/icons/BlockUser.svg?react"

import "./Menu.css"

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const fetchContacts = async (signal) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/friends`, {
        method: "GET",
        credentials: "include",
        signal
    })

    if (!result.ok) return []

    const data = await result.json()
    return Array.isArray(data) ? data : []
}

const removeFriend = async (username) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/friends/${encodeURIComponent(username)}`, {
        method: "DELETE",
        credentials: "include"
    })

    let message = ""
    try { message = (await result.json()).message ?? "" } catch {}

    return { ok: result.ok, status: result.status, message }
}

function ContactListItem({ contact, isActive, onToggleActive, onCloseMenu, onRemove, handleBlockUser }) {
    const [isClosing, setIsClosing] = useState(false)
    const [error, setError] = useState("")
    const wasActiveRef = useRef(isActive)
    const optionsBtnRef = useRef(null)
    const menuId = useId()

    useEffect(() => {
        if (wasActiveRef.current && !isActive) {
            setIsClosing(true)
            const timer = setTimeout(() => setIsClosing(false), 200)
            wasActiveRef.current = isActive
            return () => clearTimeout(timer)
        }
        wasActiveRef.current = isActive
    }, [isActive])

    useEffect(() => {
        if (!isActive) return

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                e.stopPropagation()
                onCloseMenu()
                requestAnimationFrame(() => optionsBtnRef.current?.focus())
            }
        }

        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [isActive, onCloseMenu])

    const handleRemoveClick = async () => {
        onCloseMenu()
        setError("")

        try {
            const { ok, message } = await onRemove(contact.username)
            if (!ok) setError(message || "Could not remove this friend")
        } catch {
            setError("Server connection error")
        }
    }

    const handleBlockClick = async () => {
        onCloseMenu()
        setError("")

        const ok = await handleBlockUser(contact.username)
        if (!ok) setError("Could not block this user")
    }

    const avatarSrc = contact.photoBase64
        ? (contact.photoBase64.startsWith("data:")
            ? contact.photoBase64
            : `data:image/png;base64,${contact.photoBase64}`)
        : null

    return (
        <li className={`listItem ${isActive ? "active" : ""}`}>
            <div className="activeUserCard">
                <div className="avatarWrapper">
                    {avatarSrc ? (
                        <img src={avatarSrc} alt="" />
                    ) : (
                        <User aria-hidden="true" />
                    )}
                </div>

                <div>
                    <span className="contactName">{contact.username}</span>
                    {error && <small className="red" role="alert">{error}</small>}
                </div>
            </div>

            <button
                ref={optionsBtnRef}
                type="button"
                className="contactOptionsBtn"
                aria-expanded={isActive}
                aria-controls={menuId}
                aria-label={`Options for ${contact.username}`}
                onClick={(e) => {
                    e.stopPropagation()
                    onToggleActive()
                }}
            >
                <More aria-hidden="true" />
            </button>

            {(isActive || isClosing) && (
                <div
                    id={menuId}
                    className={`contactActionMenu ${isClosing ? "closing" : ""}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        aria-label={`Remove ${contact.username} from friends`}
                        onClick={handleRemoveClick}
                    >
                        <RemoveFriend className="red" aria-hidden="true" />
                        <span>Remove friend</span>
                    </button>

                    <button
                        type="button"
                        aria-label={`Block ${contact.username}`}
                        onClick={handleBlockClick}
                    >
                        <BlockUser className="red" aria-hidden="true" />
                        <span>Block</span>
                    </button>
                </div>
            )}
        </li>
    )
}

export default function Contacts() {
    const [contacts, setContacts] = useState([])
    const [activeContact, setActiveContact] = useState(null)
    const [listVersion, setListVersion] = useState(0)
    const [searchQuery, setSearchQuery] = useState("")

    const reloadContacts = () => {
        fetchContacts().then(setContacts).catch(console.error)
    }

    useEffect(() => {
        const controller = new AbortController()

        fetchContacts(controller.signal)
            .then((data) => {
                if (!controller.signal.aborted) setContacts(data)
            })
            .catch((err) => {
                if (!controller.signal.aborted) console.error(err)
            })

        return () => controller.abort()
    }, [])

    useEffect(() => {
        const handleClickOutside = () => setActiveContact(null)

        document.addEventListener("click", handleClickOutside)
        return () => document.removeEventListener("click", handleClickOutside)
    }, [])

    const handleRemoveFriend = async (username) => {
        const result = await removeFriend(username)

        if (result.ok || result.status === 404) {
            setContacts(prev => prev.filter(contact => contact.username !== username))
            setListVersion(v => v + 1)
        }

        return result
    }

    const handleBlockUser = async (username) => {
        try {
            const result = await customFetch(`https://${KEY_PATH}:3000/api/user/block`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ username })
            })

            const data = await result.json()
            const isSuccess = data.status === "success" || result.status === 200

            if (isSuccess) {
                setContacts(prev => prev.filter(contact => contact.username !== username))
                setListVersion(v => v + 1)
            }

            return isSuccess
        } catch (err) {
            console.error(err)
            return false
        }
    }

    const normalizedQuery = searchQuery.trim().toLowerCase()
    const visibleContacts = normalizedQuery
        ? contacts.filter(c => c.username.toLowerCase().includes(normalizedQuery))
        : contacts

    return (
        <div className="conversationList">
            <AvatarAndActive
                refreshKey={listVersion}
                onFriendsChanged={reloadContacts}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
            />

            <h1>Contacts</h1>

            <ul className="menuList">
                {visibleContacts.map((contact) => (
                    <ContactListItem
                        key={contact.username}
                        contact={contact}
                        isActive={activeContact === contact.username}
                        onToggleActive={() =>
                            setActiveContact(activeContact === contact.username ? null : contact.username)
                        }
                        onCloseMenu={() => setActiveContact(null)}
                        onRemove={handleRemoveFriend}
                        handleBlockUser={handleBlockUser}
                    />
                ))}
            </ul>
        </div>
    )
}