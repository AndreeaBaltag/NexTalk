import { useState, useEffect, useRef, useId } from "react"
import { customFetch, useTheme } from "../../Contexts.jsx"
import User from "../../assets/icons/User.svg?react"
import BlockUser from "../../assets/icons/BlockUser.svg?react"
import "../Account.css"

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const getBlockedUsers = async (signal) => {
    try {
        const result = await customFetch(`https://${KEY_PATH}:3000/api/user/block`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            signal
        })

        const data = await result.json()
        const isOk = result.status === 200 || data.status === 200
        return isOk ? data : []
    } catch (err) {
        if (err.name !== "AbortError") console.error(err)
        return null
    }
}

const unblockUser = async (username) => {
    try {
        const result = await customFetch(`https://${KEY_PATH}:3000/api/user/block`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ username })
        })

        const data = await result.json()
        return data.status === "success" || result.status === 200
    } catch (err) {
        console.error(err)
        return false
    }
}

export default function Privacy() {
    const emailVisId = useId()
    const descVisId = useId()

    const [blockedUsers, setBlockedUsers] = useState([])
    const { privacyPreferences, setPrivacyPreferences } = useTheme()
    const [privacyData, setPrivacyData] = useState(privacyPreferences || {})
    const [responseMessage, setResponseMessage] = useState({ status: 0, message: "" })
    const [busy, setBusy] = useState(false)

    const timerRef = useRef(null)
    useEffect(() => () => clearTimeout(timerRef.current), [])

    const handleChange = (e) => {
        const { name, value } = e.target
        setPrivacyData(prev => ({ ...prev, [name]: value }))
    }

    const updateProfilePrivacy = async (e) => {
        e.preventDefault()
        if (busy) return

        setBusy(true)
        try {
            const result = await customFetch(`https://${KEY_PATH}:3000/api/settings`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    email_visibility: privacyData.email_visibility || "Public",
                    description_visibility: privacyData.description_visibility || "Public"
                })
            })

            const data = await result.json()
            const isOk = result.status === 200 || data.status === 200

            setResponseMessage({
                status: isOk ? 200 : result.status,
                message: data.message || (isOk ? "Privacy settings saved" : "Failed to save privacy settings")
            })

            if (isOk) setPrivacyPreferences(privacyData)
            clearTimeout(timerRef.current)
            timerRef.current = setTimeout(() => setResponseMessage({ status: 0, message: "" }), 4000)
        } catch {
            setResponseMessage({ status: 500, message: "Server connection error" })
            clearTimeout(timerRef.current)
            timerRef.current = setTimeout(() => setResponseMessage({ status: 0, message: "" }), 4000)
        } finally {setBusy(false)}
    }

    useEffect(() => {
        const controller = new AbortController()
        getBlockedUsers(controller.signal).then(users => {
            if (Array.isArray(users)) setBlockedUsers(users)
        })
        return () => controller.abort()
    }, [])

    return (
        <div className="settingsContent profileContainer">
            <h1>Privacy</h1>

            <div className="profileFields">
                <form className="profileFields" onSubmit={updateProfilePrivacy}>
                    <div className="profileField">
                        <label htmlFor={emailVisId}>Who can see your email</label>

                        <div className="inputWrapper">
                            <select
                                id={emailVisId} name="email_visibility"
                                value={privacyData.email_visibility || "Public"}
                                onChange={handleChange}
                                className="settingsSelect"
                            >
                                <option value="Public">Public</option>
                                <option value="Friends">Friends</option>
                                <option value="Private">Private</option>
                            </select>
                        </div>
                    </div>

                    <div className="profileField">
                        <label htmlFor={descVisId}>Who can see your description</label>

                        <div className="inputWrapper">
                            <select
                                id={descVisId} name="description_visibility"
                                value={privacyData.description_visibility || "Public"}
                                onChange={handleChange}
                                className="settingsSelect"
                            >
                                <option value="Private">Private</option>
                                <option value="Friends">Friends</option>
                                <option value="Public">Public</option>
                            </select>
                        </div>
                    </div>

                    <button type="submit" className="saveProfileBtn" disabled={busy} style={{ marginTop: "-8px" }}>
                        {busy ? "Saving..." : "Save Privacy Settings"}
                    </button>

                    <p role="status" aria-live="polite" className={responseMessage.status === 200 ? "green" : "red"} style={{ fontSize: "var(--fs-base)", marginTop: "-16px" }}>
                        {responseMessage.message}
                    </p>
                </form>

                <h2 style={{ marginTop: "20px", marginBottom: "-10px" }}>Blocked Accounts</h2>

                <div className="menuList" id="overflow" style={{ paddingInline: "0" }}>
                    {blockedUsers.map((user) => (
                        <div className="listItem" key={user.username}>
                            <div className="activeUserCard">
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
                                <span className="settingsItemTitle">{user.username}</span>
                            </div>

                            <button
                                type="button"
                                className="unblockBtn"
                                aria-label={`Unblock ${user.username}`}
                                onClick={() => {
                                    unblockUser(user.username).then((result) => {
                                        if (result === true)
                                            setBlockedUsers(prev => prev.filter(u => u.username !== user.username))
                                    })
                                }}
                            >
                                <BlockUser aria-hidden="true" className="contactOptionsBtn" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}