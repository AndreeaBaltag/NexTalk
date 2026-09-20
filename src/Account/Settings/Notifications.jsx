<<<<<<< HEAD
import { useState } from "react"
import "../Account.css"

export default function NotificationSettings() {
    const [notificationsData, setNotificationsData] = useState({
        muteAllMessages: false,
        muteGroupMessages: false,
        messageSound: null,
        muteAllCalls: false,
        muteGroupCalls: false,
        callSound: null,
    })

    
    const audioFormats = ".wav, .mp3, .flac, .ogg, .aac, audio/wav, audio/mpeg, audio/flac, audio/ogg, audio/aac"
    
    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target
        setNotificationsData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : type === "file" ? files[0] : value
        }))
    }

    const updateProfileNotificationSettings = () => {
        //direct request la server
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
                            checked={notificationsData.muteAllMessages}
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
                            checked={notificationsData.muteAllMessages || notificationsData.muteGroupMessages}
                            disabled={notificationsData.muteAllMessages}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable group message notifications</span>
                    </label>
                </div>

                <div className="profileField">
                    <label>Custom Message Sound</label>
                    <div className="inputWrapper">
                        <input
                            type="file"
                            name="messageSound"
                            accept={audioFormats}
                            disabled={notificationsData.muteAllMessages}
                            onChange={handleChange}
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
                            checked={notificationsData.muteAllCalls}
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
                            checked={notificationsData.muteAllCalls || notificationsData.muteGroupCalls}
                            disabled={notificationsData.muteAllCalls}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable group call notifications</span>
                    </label>
                </div>

                <div className="profileField">
                    <label>Custom Call Ringtone</label>
                    <div className="inputWrapper">
                        <input
                            type="file"
                            name="callSound"
                            accept={audioFormats}
                            disabled={notificationsData.muteAllCalls}
                            onChange={handleChange}
                            style={{ fontSize: "14px", padding: "4px 0" }}
                        />
                    </div>
                    <p className="fieldInfo">Supported formats: WAV, MP3, FLAC, OGG, AAC</p>
                </div>
            </div>

            <button className="saveProfileBtn" 
                style={{ marginTop: "30px" }}
                onClick={() => updateProfileNotificationSettings()}
            >
                Save Notification Settings
            </button>
        </div>
    )
=======
import { useState } from "react"

import { customFetch, useTheme } from "../../Contexts.jsx"

import "../Account.css"

export default function NotificationSettings() {
    const { userInfo, setUserInfo } = useTheme()

    const [notificationsData, setNotificationsData] = useState(userInfo.notificationPreferences)
    const [errorMessage, setErrorMessage] = useState("")
    
    const audioFormats = ".wav, .mp3, .flac, .ogg, .aac, audio/wav, audio/mpeg, audio/flac, audio/ogg, audio/aac"
    
    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target

        setNotificationsData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : type === "file" ? files[0] : value
        }))
    }

    const updateProfileNotificationSettings = async () => {
        let response = await customFetch("https://192.168.1.176:3000/api/user/change_notification_settings", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(notificationsData)
        })

        let data = await response.json()
        setErrorMessage(data.message)

        if (response.status === 200 || data.status === 200) {
            setUserInfo((prevInfo) => ({
                ...prevInfo,
                notificationPreferences: {
                    ...prevInfo?.notificationPreferences,
                    ...(data.notificationPreferences || notificationsData)
                }
            }))

            setTimeout(() => { setErrorMessage("") }, 4000)                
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
                            checked={notificationsData.muteAllMessages}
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
                            checked={notificationsData.muteAllMessages || notificationsData.muteGroupMessages}
                            disabled={notificationsData.muteAllMessages}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable group message notifications</span>
                    </label>
                </div>

                <div className="profileField">
                    <label>Custom Message Sound</label>
                    <div className="inputWrapper">
                        <input
                            type="file"
                            name="messageSound"
                            accept={audioFormats}
                            disabled={notificationsData.muteAllMessages}
                            onChange={handleChange}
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
                            checked={notificationsData.muteAllCalls}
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
                            checked={notificationsData.muteAllCalls || notificationsData.muteGroupCalls}
                            disabled={notificationsData.muteAllCalls}
                            onChange={handleChange}
                            className="customCheckbox"
                        />
                        <span>Disable group call notifications</span>
                    </label>
                </div>

                <div className="profileField">
                    <label>Custom Call Ringtone</label>
                    <div className="inputWrapper">
                        <input
                            type="file"
                            name="callSound"
                            accept={audioFormats}
                            disabled={notificationsData.muteAllCalls}
                            onChange={handleChange}
                            style={{ fontSize: "14px", padding: "4px 0" }}
                        />
                    </div>
                    <p className="fieldInfo">Supported formats: WAV, MP3, FLAC, OGG, AAC</p>
                </div>
            </div>

            {errorMessage && <h2 style={{color: "rgb(255, 67, 67)"}}>{errorMessage}</h2>}
            
            <button className="saveProfileBtn" 
                style={{ marginTop: "30px" }}
                onClick={() => updateProfileNotificationSettings()}
            >
                Save Notification Settings
            </button>

        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}