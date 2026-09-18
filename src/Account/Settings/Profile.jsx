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
}