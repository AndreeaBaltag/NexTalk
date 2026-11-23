import { useState, useEffect, useRef, useId } from "react"
import { customFetch, useTheme } from "../../Contexts.jsx"
import "../Account.css"

export default function NotificationSettings() {
    const KEY_PATH = import.meta.env.VITE_KEY_PATH
    const { userInfo, setUserInfo } = useTheme()

    const chatSoundId = useId()
    const chatSoundInfoId = useId()
    const groupSoundId = useId()
    const groupSoundInfoId = useId()

    const [notificationsData, setNotificationsData] = useState(userInfo.notificationPreferences || {})
    const [responseMessage, setResponseMessage] = useState({ status: 0, message: "" })
    const [busy, setBusy] = useState(false)

    const statusTimerRef = useRef(null)
    useEffect(() => () => clearTimeout(statusTimerRef.current), [])

    const showStatus = (status, message) => {
        setResponseMessage({ status, message })
        clearTimeout(statusTimerRef.current)
        statusTimerRef.current = setTimeout(() => setResponseMessage({ status: 0, message: "" }), 4000)
    }

    const audioFormats = ".wav, .mp3, .flac, .ogg, audio/wav, audio/mpeg, audio/flac, audio/ogg, audio/aac"

    const uploadSound = async (endpoint, file) => {
        if (!file) return

        const audioFormData = new FormData()
        audioFormData.append("audio", file)

        try {
            const result = await customFetch(`https://${KEY_PATH}:3000/api/user/${endpoint}`, {
                method: "POST",
                credentials: "include",
                body: audioFormData
            })

            const data = await result.json()
            showStatus(result.status, data.message)
        } catch {showStatus(500, "Server connection error")}
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setNotificationsData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }))
    }

    const updateProfileNotificationSettings = async (e) => {
        e.preventDefault()
        if (busy) return

        setBusy(true)
        try {
            const result = await customFetch(`https://${KEY_PATH}:3000/api/settings`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ notification_preferences: notificationsData })
            })

            const data = await result.json()
            const isOk = result.status === 200 || data.status === 200

            showStatus(
                isOk ? 200 : result.status,
                data.message || (isOk ? "Notification settings updated" : "Failed to update settings")
            )

            if (isOk) {
                setUserInfo((prevInfo) => ({
                    ...prevInfo,
                    notificationPreferences: {
                        ...prevInfo?.notificationPreferences,
                        ...(data.notificationPreferences || notificationsData)
                    }
                }))
            }
        } catch {
            showStatus(500, "Server connection error")
        } finally {setBusy(false)}
    }

    return (
        <form className="settingsContent profileContainer" onSubmit={updateProfileNotificationSettings}>
            <h1>Messages</h1>
            <div className="profileFields">
                <div className="profileField">
                    <label className="checkboxLabel">
                        <input
                            type="checkbox" name="muteAllMessages"
                            checked={notificationsData.muteAllMessages || false}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable all message notifications</span>
                    </label>
                </div>

                <div className="profileField">
                    <label className="checkboxLabel">
                        <input
                            type="checkbox" name="muteGroupMessages"
                            checked={notificationsData.muteAllMessages || notificationsData.muteGroupMessages || false}
                            disabled={notificationsData.muteAllMessages}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable group message notifications</span>
                    </label>
                </div>

                <div className="profileField">
                    <label htmlFor={chatSoundId}>Custom Chat Notification Sound</label>
                    <div className="inputWrapper">
                        <input
                            id={chatSoundId} type="file" name="chatSound"
                            accept={audioFormats}
                            disabled={notificationsData.muteAllMessages}
                            aria-describedby={chatSoundInfoId}
                            onChange={(e) => uploadSound("change_private_sound", e.target.files[0])}
                            className="settingsFileInput"
                        />
                    </div>
                    <p id={chatSoundInfoId} className="fieldInfo">Supported formats: WAV, MP3, FLAC, OGG, AAC</p>
                </div>

                <div className="profileField">
                    <label htmlFor={groupSoundId}>Custom Group Notification Sound</label>
                    <div className="inputWrapper">
                        <input
                            id={groupSoundId} type="file" name="groupSound"
                            accept={audioFormats}
                            disabled={notificationsData.muteAllMessages || notificationsData.muteGroupMessages}
                            aria-describedby={groupSoundInfoId}
                            onChange={(e) => uploadSound("change_group_sound", e.target.files[0])}
                            className="settingsFileInput"
                        />
                    </div>
                    <p id={groupSoundInfoId} className="fieldInfo">Supported formats: WAV, MP3, FLAC, OGG, AAC</p>
                </div>
            </div>

            <h2 className="sectionHeading" style={{ marginTop: "32px" }}>Calls</h2>
            <div className="profileFields">
                <div className="profileField">
                    <label className="checkboxLabel">
                        <input
                            type="checkbox" name="muteAllCalls"
                            checked={notificationsData.muteAllCalls || false}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable all call notifications</span>
                    </label>
                </div>

                <div className="profileField">
                    <label className="checkboxLabel">
                        <input
                            type="checkbox" name="muteGroupCalls"
                            checked={notificationsData.muteAllCalls || notificationsData.muteGroupCalls || false}
                            disabled={notificationsData.muteAllCalls}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable group call notifications</span>
                    </label>
                </div>
            </div>

            <button type="submit" className="saveProfileBtn" disabled={busy} style={{ marginTop: "16px" }}>
                {busy ? "Saving..." : "Save Notification Settings"}
            </button>

            <p role="status" aria-live="polite" className={responseMessage.status === 200 ? "green" : "red"} style={{ fontSize: "var(--fs-base)" }}>
                {responseMessage.message}
            </p>
        </form>
    )
}