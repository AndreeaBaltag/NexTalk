import { useState } from "react"
import { customFetch, useTheme } from "../../Contexts.jsx"
import "../Account.css"

export default function NotificationSettings() {
    const KEY_PATH = import.meta.env.VITE_KEY_PATH
    const { userInfo, setUserInfo } = useTheme()

    const [notificationsData, setNotificationsData] = useState(userInfo.notificationPreferences || {})
    const [responseMessage, setResponseMessage] = useState({ status: 0, message: "" })
    
    const audioFormats = ".wav, .mp3, .flac, .ogg, audio/wav, audio/mpeg, audio/flac, audio/ogg, audio/aac"

    const updateChatNotificationSound = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const audioFormData = new FormData()
        audioFormData.append("audio", file)

        try {
            let response = await customFetch(`https://${KEY_PATH}:3000/api/user/change_private_sound`, {
                method: "POST",
                credentials: "include",
                body: audioFormData
            })

            let data = await response.json()
            setResponseMessage({ status: response.status, message: data.message })
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        } catch (err) {
            setResponseMessage({ status: 500, message: "Server connection error" })
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        }
    }

    const updateGroupNotificationSound = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const audioFormData = new FormData()
        audioFormData.append("audio", file)

        try {
            let response = await customFetch(`https://${KEY_PATH}:3000/api/user/change_group_sound`, {
                method: "POST",
                credentials: "include",
                body: audioFormData
            })

            let data = await response.json()
            setResponseMessage({ status: response.status, message: data.message })
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        } catch (err) {
            setResponseMessage({ status: 500, message: "Server connection error" })
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        }
    }
    
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target

        setNotificationsData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }))
    }

    const updateProfileNotificationSettings = async () => {
        try {
            let response = await customFetch(`https://${KEY_PATH}:3000/api/user/change_notification_settings`, {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(notificationsData)
            })

            let data = await response.json()
            const isOk = response.status === 200 || data.status === 200

            setResponseMessage({ 
                status: isOk ? 200 : response.status, 
                message: data.message || (isOk ? "Notification settings updated" : "Failed to update settings") 
            })

            if (isOk) {
                setUserInfo((prevInfo) => ({
                    ...prevInfo,
                    notificationPreferences: {
                        ...prevInfo?.notificationPreferences,
                        ...(data.notificationPreferences || notificationsData)
                    }
                }))
            }

            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        } catch (err) {
            setResponseMessage({ status: 500, message: "Server connection error" })
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        }
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Messages</h1>
            <div className="profileFields">
                <div className="profileField">
                    <label className="checkboxLabel">
                        <input
                            type="checkbox"
                            name="muteAllMessages"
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
                            type="checkbox"
                            name="muteGroupMessages"
                            checked={notificationsData.muteAllMessages || notificationsData.muteGroupMessages || false}
                            disabled={notificationsData.muteAllMessages}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable group message notifications</span>
                    </label>
                </div>

                <div className="profileField">
                    <label>Custom Chat Notification Sound</label>
                    <div className="inputWrapper">
                        <input
                            type="file"
                            name="chatSound"
                            accept={audioFormats}
                            disabled={notificationsData.muteAllMessages}
                            onChange={updateChatNotificationSound}
                            style={{ fontSize: "14px", padding: "4px 0" }}
                        />
                    </div>
                    <p className="fieldInfo">Supported formats: WAV, MP3, FLAC, OGG, AAC</p>
                </div>

                <div className="profileField">
                    <label>Custom Group Notification Sound</label>
                    <div className="inputWrapper">
                        <input
                            type="file"
                            name="groupSound"
                            accept={audioFormats}
                            disabled={notificationsData.muteAllMessages || notificationsData.muteGroupMessages}
                            onChange={updateGroupNotificationSound}
                            style={{ fontSize: "14px", padding: "4px 0" }}
                        />
                    </div>
                    <p className="fieldInfo">Supported formats: WAV, MP3, FLAC, OGG, AAC</p>
                </div>
            </div>

            <h1 style={{ marginTop: "35px" }}>Calls</h1>
            <div className="profileFields">
                <div className="profileField">
                    <label className="checkboxLabel">
                        <input
                            type="checkbox"
                            name="muteAllCalls"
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
                            type="checkbox"
                            name="muteGroupCalls"
                            checked={notificationsData.muteAllCalls || notificationsData.muteGroupCalls || false}
                            disabled={notificationsData.muteAllCalls}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable group call notifications</span>
                    </label>
                </div>
            </div>

            {responseMessage.message && (
                <h2 style={{ 
                    color: responseMessage.status === 200 ? "rgb(0, 200, 83)" : "rgb(255, 67, 67)",
                    fontSize: "14px",
                    marginTop: "15px"
                }}>
                    {responseMessage.message}
                </h2>
            )}
            
            <button className="saveProfileBtn" 
                style={{ marginTop: "30px" }}
                onClick={() => updateProfileNotificationSettings()}
            >
                Save Notification Settings
            </button>
        </div>
    )
}