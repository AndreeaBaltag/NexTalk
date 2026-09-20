<<<<<<< HEAD
<<<<<<< HEAD
import { useState } from "react"

import { useTheme } from "../../Contexts"

import Test from "../../assets/Test.jpg"
import ChangePhoto from "../../assets/icons/ChangePhoto.svg?react"

import "../Account.css"

export default function Profile() {
    const { userInfo } = useTheme()
    const [profileData, setProfileData] = useState({
        username: userInfo.username, description: userInfo.description})

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value })
    }

    const uploadPfp = () => {
        document.querySelector("input[name='pfpImgInput']").click()
    }

    const updateProfileData = () => {
        if (profileData.username === userInfo.username && profileData.description === userInfo.about) return
        //daca username-ul e luat return
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Profile</h1>

            <div id="changeProfilePicture">
                <div className="avatarWrapper" onClick={uploadPfp}>
                    <img src={Test} alt="Profile" />

                    <div className="photoOverlay">
                        <ChangePhoto id="changeButton" />
                        <span>CHANGE PROFILE PHOTO</span>
                    </div>
                </div>

                <input type="file" hidden name="pfpImgInput" accept="image/png, image/jpeg" />
            </div>

            <div className="profileFields">
                <div className="profileField">
                    <label>Username</label>

                    <div className="inputWrapper">
                        <input 
                            type="text" placeholder="Change the username"
                            name="username" value={userInfo.username || ""}
                            pattern="[a-zA-Z0-9]+" maxLength="25"
                            title="Must contain letters and numbers"
                            onBeforeInput={(e) => {
                                if (!/[a-zA-Z0-9]/.test(e.data)) 
                                    e.preventDefault()
                            }} 
                            onChange={handleChange} 
                        />
                    </div>
                </div>

                <div className="profileField">
                    <label>About</label>

                    <div className="inputWrapper">
                        <input 
                            type="text" placeholder="Add a bio or description"
                            name="description" value={userInfo.description || ""}
                            maxLength="50"
                            onChange={handleChange}       
                        />
                    </div>
                </div>

                <div className="profileField">
                    <label>Phone Number</label>

                    <h4>{userInfo.phone_number}</h4>
                </div>

                <button className="saveProfileBtn"
                    onClick={() => updateProfileData()}
                >
                    Save Profile
                </button>
            </div>
        </div>
    )
=======
import { useState } from "react"
=======
import { useState, useEffect } from "react"
>>>>>>> 480b1ff3f23b0d0bf1199bd9ac93dcff423b766c

import { customFetch, useTheme } from "../../Contexts"

import Test from "../../assets/Test.jpg"
import Check from "../../assets/icons/Check.svg?react"
import ChangePhoto from "../../assets/icons/ChangePhoto.svg?react"

import "../Account.css"

export default function Profile() {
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
                let response = await customFetch("https://192.168.1.176:3000/api/user/change_username", {
                    method: "POST",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ username: profileData.username })
                })

                let data = await response.json()

                if (response.ok) {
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
                let response = await customFetch("https://192.168.1.176:3000/api/user/change_description", {
                    method: "POST",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ description: profileData.description.trim() })
                })

                let data = await response.json()

                if (response.ok) {
                    setUserInfo(prev => ({ ...prev, description: profileData.description.trim() }))
                    setDescriptionSuccess(true)
                    setTimeout(() => { setDescriptionSuccess(false) }, 4000)
                } else setErrorMessage(data.message || "Failed to update description")
            } catch (err) {
                setErrorMessage("Server connection error")
            }
        }
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Profile</h1>

            <div id="changeProfilePicture">
                <div className="avatarWrapper" onClick={uploadPfp}>
                    <img src={Test} alt="Profile" />

                    <div className="photoOverlay">
                        <ChangePhoto id="changeButton" />
                        <span>CHANGE PROFILE PHOTO</span>
                    </div>
                </div>

                <input type="file" hidden name="pfpImgInput" accept="image/png, image/jpeg" />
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

                <button className="saveProfileBtn" onClick={updateProfileData}>
                    Save Profile
                </button>

                {errorMessage && (
                    <h2 style={{ color: "rgb(255, 67, 67)", fontSize: "14px", marginTop: "5px" }}>
                        {errorMessage}
                    </h2>
                )}
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}