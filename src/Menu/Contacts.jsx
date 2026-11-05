import { useState, useEffect } from "react"
import { customFetch } from "../Contexts.jsx"
import AvatarAndActive from "./AvatarAndActive.jsx"

import User from "../assets/icons/User.svg?react"
import More from "../assets/icons/More.svg?react"
import RemoveFriend from "../assets/icons/RemoveFriend.svg?react"
import BlockUser from "../assets/icons/BlockUser.svg?react"

import "./Menu.css"

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const fetchContacts = async () => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/friends`, {
        method: "GET",
        credentials: 'include'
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

function ContactListItem({ contact, isActive, onToggleActive, onRemove, handleBlockUser }) {
    const [isClosing, setIsClosing] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        if (!isActive && !isClosing) {
            setIsClosing(true)
            const timer = setTimeout(() => setIsClosing(false), 200)
            return () => clearTimeout(timer)
        }
    }, [isActive])

    const handleRemoveClick = async () => {
        onToggleActive()
        setError("")

        try {
            const { ok, message } = await onRemove(contact.username)
            if (!ok) setError(message || "Could not remove this friend")
        } catch {
            setError("Server connection error")
        }
    }

    return (
        <div className={`listItem ${isActive ? "active" : ""}`}>
            <div className="activeUserCard">
                <div className="avatarWrapper">
                    {contact.photoBase64 ? (
                        <img 
                            src={contact.photoBase64.startsWith("data:") 
                                ? contact.photoBase64 
                                : `data:image/png;base64,${contact.photoBase64}`} 
                            alt={contact.username} 
                        />
                    ) : (<User />)}
                </div>

                <div>
                    <h2>{contact.username}</h2>
                    {error && <small className="red">{error}</small>}
                </div>
            </div>

            <More 
                className="contactOptionsBtn"
                onClick={(e) => {
                    e.stopPropagation() 
                    onToggleActive()
                }}
            />

            {(isActive || isClosing) && (
                <div 
                    className={`contactActionMenu ${isClosing ? "closing" : ""}`} 
                    onClick={(e) => e.stopPropagation()}
                >
                    <button onClick={handleRemoveClick}>
                        <RemoveFriend className="red" />
                        <span>Remove friend</span>
                    </button>

                    <button onClick={() => { onToggleActive(); handleBlockUser(contact.username) }}>
                        <BlockUser className="red" />
                        <span>Block</span>
                    </button>
                </div>
            )}
        </div>
    )
}

export default function Contacts() {
    const [contacts, setContacts] = useState([])
    const [activeContact, setActiveContact] = useState(null) 
    const [listVersion, setListVersion] = useState(0) 

    const reloadContacts = () => fetchContacts().then(setContacts).catch(console.error)

    useEffect(() => {
        let cancelled = false

        fetchContacts()
            .then((data) => { if (!cancelled) setContacts(data) })
            .catch(console.error)

        return () => { cancelled = true }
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
            let result = await customFetch(`https://${KEY_PATH}:3000/api/user/block`, {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ username })
            })
    
            let data = await result.json()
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

    return (
        <div className="conversationList">
            <AvatarAndActive refreshKey={listVersion} onFriendsChanged={reloadContacts} />

            <h1>Contacts</h1>
            
            <div className="menuList">
                {contacts.map((contact) => (
                    <ContactListItem
                        key={contact.username}
                        contact={contact}
                        isActive={activeContact === contact.username}
                        onToggleActive={() => setActiveContact(activeContact === contact.username ? null : contact.username)}
                        onRemove={handleRemoveFriend}
                        handleBlockUser={handleBlockUser}
                    />
                ))}                    
            </div>
        </div>
    )
}