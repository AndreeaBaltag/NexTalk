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
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
    })

    if (!result.ok) return []
    const data = await result.json()
    return data
}

function ContactListItem({ contact, isActive, onToggleActive, handleRemoveFriend, handleBlockUser }) {
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        if (!isActive && !isClosing) {
            setIsClosing(true)
            const timer = setTimeout(() => setIsClosing(false), 200)
            return () => clearTimeout(timer);
        }
    }, [isActive])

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
                <h2>{contact.username}</h2>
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
                    <button onClick={() => { onToggleActive(); handleRemoveFriend(contact.username); }}>
                        <RemoveFriend className="red" />
                        <span>Remove friend</span>
                    </button>

                    <button onClick={() => { onToggleActive(); handleBlockUser(contact.username); }}>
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

    useEffect(() => {
        fetchContacts().then((data) => {
            if (Array.isArray(data)) setContacts(data)
        })
    }, [])

    useEffect(() => {
        const handleClickOutside = () => setActiveContact(null) 
        
        document.addEventListener("click", handleClickOutside)
        return () => document.removeEventListener("click", handleClickOutside)
    }, [])

    const handleRemoveFriend = async (username) => {
        // API pentru remove
    }

    const handleBlockUser = async (username) => {
        // API pentru block
    }

    return (
        <div className="conversationList">
            <AvatarAndActive />
            <h1>Contacts</h1>
            <div className="menuList">
                {contacts.map((contact, index) => (
                    <ContactListItem
                        key={contact.username || index}
                        contact={contact}
                        isActive={activeContact === contact.username}
                        onToggleActive={() => setActiveContact(activeContact === contact.username ? null : contact.username)}
                        handleRemoveFriend={handleRemoveFriend}
                        handleBlockUser={handleBlockUser}
                    />
                ))}                    
            </div>
        </div>
    )
}