import { useState, useEffect } from "react"

import { customFetch, useTheme } from "../../Contexts"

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
    
    useEffect(() => {
        setProfileData({
            username: userInfo.username || "", description: userInfo.description || ""
        })
    }, [userInfo])

    const [errorMessage, setErrorMessage] = useState("")
    const [usernameSuccess, setUsernameSuccess] = useState(false)
    const [descriptionSuccess, setDescriptionSuccess] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target
        const formattedValue = name === "username" ? value.trim() : value
        setProfileData(prev => ({ ...prev, [name]: formattedValue }))
    }

    const uploadPfp = () => {
        document.querySelector("input[name='pfpImgInput']").click()
    }

    const handleKeyDown = (e) => { if (e.key === "Enter") updateProfileData() }

    const updateProfileData = async () => {
        setErrorMessage("")

        const isUsernameChanged = profileData.username.trim() !== (userInfo.username || "").trim()
        const isDescriptionChanged = profileData.description.trim() !== (userInfo.description || "").trim()

        if (!isUsernameChanged && !isDescriptionChanged) {
            setErrorMessage("Username or description has to be different")
            setTimeout(() => { setErrorMessage("") }, 3000)
            return
        }

        if (isUsernameChanged) {
            if (!profileData.username.trim()) {
                setErrorMessage("Username cannot be empty")
                return
            }

            try {
                let result = await customFetch(`https://${KEY_PATH}:3000/api/user/assets/username`, {
                    method: "PUT",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ new_asset: profileData.username })
                })

                let data = await result.json()

                if (result.ok) {
                    setUserInfo(prev => ({ ...prev, username: profileData.username }))
                    setUsernameSuccess(true)
                    setTimeout(() => { setUsernameSuccess(false) }, 4000)
                } else {
                    setErrorMessage(data.message || "Failed to update username")
                    return
                }
            } catch (err) {
                setErrorMessage("Server connection error")
                return
            }
        } 

        if (isDescriptionChanged) {
            try {
                let result = await customFetch(`https://${KEY_PATH}:3000/api/user/assets/description`, {
                    method: "PUT",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ new_asset: profileData.description.trim() })
                })

                let data = await result.json()

                if (result.ok) {
                    setUserInfo(prev => ({ ...prev, description: profileData.description.trim() }))
                    setDescriptionSuccess(true)
                    setTimeout(() => { setDescriptionSuccess(false) }, 4000)
                } else setErrorMessage(data.message || "Failed to update description")
            } catch (err) {
                setErrorMessage("Server connection error")
            }
        }
    }

    const changeProfilePhoto = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const formData = new FormData()
        formData.append("photo", file)

        try {
            let result = await customFetch(`https://${KEY_PATH}:3000/api/user/profile_photo`, {
                method: "PUT",
                credentials: "include",
                body: formData
            })

            if (result.ok) {
                const newPhotoUrl = URL.createObjectURL(file)

                setUserInfo(prev => ({
                    ...prev, profile_photo: newPhotoUrl
                }))
                URL.revokeObjectURL(newPhotoUrl)
            } else setErrorMessage("Failed to upload profile photo")
        } catch (err) {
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

                <input type="file" hidden name="pfpImgInput" accept="image/png, image/jpeg" 
                    onChange={changeProfilePhoto}
                />
            </div>

            <div className="profileFields" onKeyDown={handleKeyDown}>
                <div className="profileField">
                    <label>Username</label>

                    <div className="inputWrapper">
                        <input 
                            type="text" placeholder="Change the username"
                            name="username" value={profileData.username}
                            maxLength="25"
                            onChange={handleChange} 
                        />
                        {usernameSuccess && <Check style={{ color: "rgb(0, 200, 83)" }} />}
                    </div>
                </div>

                <div className="profileField">
                    <label>About</label>

                    <div className="inputWrapper">
                        <input 
                            type="text" placeholder="Add a bio or description"
                            name="description" value={profileData.description}
                            maxLength="50"
                            onChange={handleChange}       
                        />
                        {descriptionSuccess && <Check style={{ color: "rgb(0, 200, 83)" }} />}
                    </div>
                </div>

                <div className="profileField">
                    <label>Phone Number</label>

                    <h4>{userInfo.phone_number || "N/A"}</h4>
                </div>

                <button className="saveProfileBtn" onClick={updateProfileData} 
                    style={{marginTop: "-24px"}} title="Save profile information"
                >
                    Save Profile
                </button>

                {errorMessage && (
                    <h2 className="red" style={{ fontSize: "var(--fs-base)", marginTop: "-16px" }}>
                        {errorMessage}
                    </h2>
                )}
            </div>
        </div>
    )
}