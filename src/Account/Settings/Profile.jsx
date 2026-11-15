import { useState, useEffect, useRef } from "react"

import { customFetch, useTheme } from "../../Contexts"
import { PATTERNS, FILTERS, readJson } from "../FormUtils.js"

import Check from "../../assets/icons/Check.svg?react"
import ChangePhoto from "../../assets/icons/ChangePhoto.svg?react"

import "../Account.css"

export default function Profile() {
    const KEY_PATH = import.meta.env.VITE_KEY_PATH
    const { userInfo, setUserInfo } = useTheme()

    const [profileData, setProfileData] = useState({
        username: userInfo.username || "",
        description: userInfo.description || ""
    })

    const [busy, setBusy] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [usernameSuccess, setUsernameSuccess] = useState(false)
    const [descriptionSuccess, setDescriptionSuccess] = useState(false)

    const fileInputRef = useRef(null)
    const timersRef = useRef({ error: null, username: null, description: null })

    useEffect(() => {
        setProfileData({
            username: userInfo.username || "",
            description: userInfo.description || ""
        })
    }, [userInfo.username, userInfo.description])

    useEffect(() => () => {
        Object.values(timersRef.current).forEach(clearTimeout)
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target
        setProfileData(prev => ({
            ...prev,
            [name]: FILTERS[name] ? FILTERS[name](value) : value
        }))
    }

    const uploadPfp = () => {
        fileInputRef.current?.click()
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (busy) return

        setErrorMessage("")

        const username = profileData.username.trim()
        const description = profileData.description.trim()
        const currentUsername = (userInfo.username || "").trim()
        const currentDescription = (userInfo.description || "").trim()

        const isUsernameChanged = username !== currentUsername
        const isDescriptionChanged = description !== currentDescription

        if (!isUsernameChanged && !isDescriptionChanged) {
            setErrorMessage("Username or description has to be different")
            clearTimeout(timersRef.current.error)
            timersRef.current.error = setTimeout(() => setErrorMessage(""), 3000)
            return
        }

        if (isUsernameChanged) {
            if (!username) {
                setErrorMessage("Username cannot be empty")
                return
            }

            if (PATTERNS.username && !new RegExp(PATTERNS.username).test(username)) {
                setErrorMessage("Username must be 8-20 letters or digits")
                return
            }
        }

        setBusy(true)

        try {
            if (isUsernameChanged) {
                const result = await customFetch(`https://${KEY_PATH}:3000/api/user/assets/username`, {
                    method: "PUT",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ new_asset: username })
                })

                const data = await readJson(result)

                if (result.ok) {
                    setUserInfo(prev => ({ ...prev, username }))
                    setUsernameSuccess(true)
                    clearTimeout(timersRef.current.username)
                    timersRef.current.username = setTimeout(() => setUsernameSuccess(false), 4000)
                } else {
                    setErrorMessage(data.message || "Failed to update username")
                    return
                }
            }

            if (isDescriptionChanged) {
                const result = await customFetch(`https://${KEY_PATH}:3000/api/user/assets/description`, {
                    method: "PUT",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ new_asset: description })
                })

                const data = await readJson(result)

                if (result.ok) {
                    setUserInfo(prev => ({ ...prev, description }))
                    setDescriptionSuccess(true)
                    clearTimeout(timersRef.current.description)
                    timersRef.current.description = setTimeout(() => setDescriptionSuccess(false), 4000)
                } else {
                    setErrorMessage(data.message || "Failed to update description")
                }
            }
        } catch {
            setErrorMessage("Server connection error")
        } finally {
            setBusy(false)
        }
    }

    const changeProfilePhoto = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const formData = new FormData()
        formData.append("photo", file)

        try {
            const result = await customFetch(`https://${KEY_PATH}:3000/api/user/profile_photo`, {
                method: "PUT",
                credentials: "include",
                body: formData
            })

            if (result.ok) {
                if (userInfo.profile_photo?.startsWith("blob:")) {
                    const newPhotoUrl = URL.createObjectURL(file)

                    setUserInfo(prev => ({ ...prev, profile_photo: newPhotoUrl }))
                    URL.revokeObjectURL(userInfo.profile_photo)
                }
            } else setErrorMessage("Failed to upload profile photo")
            
        } catch {
            setErrorMessage("Server connection error")
        }
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Profile</h1>

            <div id="changeProfilePicture">
                <div className="avatarWrapper" onClick={uploadPfp}>
                    <img src={userInfo.profile_photo} alt="Profile" />

                    <div className="photoOverlay">
                        <ChangePhoto id="changeButton" />
                        <span>CHANGE PROFILE PHOTO</span>
                    </div>
                </div>

                <input
                    ref={fileInputRef} type="file"
                    hidden name="pfpImgInput"
                    accept="image/png, image/jpeg"
                    onChange={changeProfilePhoto}
                />
            </div>

            <form className="profileFields" onSubmit={handleSubmit}>
                <div className="profileField">
                    <label>Username</label>

                    <div className="inputWrapper">
                        <input
                            type="text" placeholder="Change the username"
                            name="username"
                            value={profileData.username} pattern={PATTERNS.username}
                            minLength="8" maxLength="20" required
                            disabled={busy} onChange={handleChange}
                            title="8-20 letters or digits"
                            autoComplete="username" autoCapitalize="none"
                            autoCorrect="off" spellCheck="false"
                        />
                        {usernameSuccess && <Check style={{ color: "rgb(0, 200, 83)" }} />}
                    </div>
                </div>

                <div className="profileField">
                    <label>About</label>

                    <div className="inputWrapper">
                        <input
                            type="text" placeholder="Add a bio or description"
                            name="description"
                            value={profileData.description}
                            maxLength="50" onChange={handleChange}
                            disabled={busy} autoComplete="off"
                        />
                        {descriptionSuccess && <Check style={{ color: "rgb(0, 200, 83)" }} />}
                    </div>
                </div>

                <div className="profileField">
                    <label>Phone Number</label>

                    <h4>{userInfo.phone_number || "N/A"}</h4>
                </div>

                <button
                    type="submit"
                    className="saveProfileBtn"
                    disabled={busy}
                    style={{ marginTop: "-24px" }}
                    title="Save profile information"
                >
                    {busy ? "Saving..." : "Save Profile"}
                </button>

                {errorMessage && (
                    <h2 className="red" style={{ fontSize: "var(--fs-base)", marginTop: "-16px" }}>
                        {errorMessage.charAt(0).toLocaleUpperCase() + errorMessage.slice(1)}
                    </h2>
                )}
            </form>
        </div>
    )
}