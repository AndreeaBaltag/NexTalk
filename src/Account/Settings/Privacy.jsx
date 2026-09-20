<<<<<<< HEAD
import { useState } from "react"
import User from "../../assets/icons/User.svg?react"
import Delete from "../../assets/icons/Delete.svg?react"

import "../Account.css"

export default function Privacy() {
    const [privacyData, setPrivacyData] = useState({
        nameVisibility: "everyone",
        emailVisibility: "everyone",
        phoneVisibility: "friends",
        statusVisibility: "friends"
    })

    const selectStyle = {
        width: "100%", 
        background: "transparent", 
        border: "none", 
        outline: "none", 
        color: "var(--text)", 
        fontSize: "16px", 
        padding: "8px 0",
        cursor: "pointer"
        
    }

    const handleChange = (e) => {
        setPrivacyData({ ...privacyData, [e.target.name]: e.target.value })
    }

    const updateProfilePrivacy = () => {
        //direct request la server
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Privacy</h1>

            <div className="profileFields">
                
                <div className="profileField">
                    <label>Who can see your name</label>

                    <div className="inputWrapper">
                        <select 
                            name="nameVisibility" value={privacyData.nameVisibility} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="everyone">Everyone</option>
                            <option value="friends">Friends only</option>
                            <option value="nobody">Only me</option>
                        </select>
                    </div>
                </div>

                <div className="profileField">
                    <label>Who can see your email</label>

                    <div className="inputWrapper">
                        <select 
                            name="emailVisibility" 
                            value={privacyData.emailVisibility} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="everyone">Everyone</option>
                            <option value="friends">Friends only</option>
                            <option value="nobody">Only me</option>
                        </select>
                    </div>
                </div>

                <div className="profileField">
                    <label>Who can see your phone number</label>

                    <div className="inputWrapper">
                        <select 
                            name="phoneVisibility" 
                            value={privacyData.phoneVisibility} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="friends">Friends only</option>
                            <option value="nobody">Only me</option>
                        </select>
                    </div>
                </div>

                <div className="profileField">
                    <label>Online/Offline status</label>

                    <div className="inputWrapper">
                        <select 
                            name="statusVisibility" 
                            value={privacyData.statusVisibility} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="friends">Friends only</option>
                            <option value="nobody">Only me</option>
                        </select>
                    </div>
                </div>

                <button className="saveProfileBtn"
                    onClick={() => updateProfilePrivacy()}
                >
                    Save Privacy Settings
                </button>

                <h2 style={{ marginTop: "20px", marginBottom: "-10px" }}>Blocked Accounts</h2>
                
                <div className="menuList" id="overflow" style={{ paddingInline: "0" }}>
                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Gigel Supăratu</h2>
                        </div>

                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>
                </div>
            </div>
        </div>
    )
=======
import { useState } from "react"
import User from "../../assets/icons/User.svg?react"
import Delete from "../../assets/icons/Delete.svg?react"

import "../Account.css"

export default function Privacy() {
    const [privacyData, setPrivacyData] = useState({
        nameVisibility: "everyone",
        emailVisibility: "everyone",
        phoneVisibility: "friends",
        statusVisibility: "friends"
    })

    const selectStyle = {
        width: "100%", 
        background: "transparent", 
        border: "none", 
        outline: "none", 
        color: "var(--text)", 
        fontSize: "16px", 
        padding: "8px 0",
        cursor: "pointer"
        
    }

    const handleChange = (e) => {
        setPrivacyData({ ...privacyData, [e.target.name]: e.target.value })
    }

    const updateProfilePrivacy = () => {
        //direct request la server
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Privacy</h1>

            <div className="profileFields">
                
                <div className="profileField">
                    <label>Who can see your name</label>

                    <div className="inputWrapper">
                        <select 
                            name="nameVisibility" value={privacyData.nameVisibility} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="everyone">Everyone</option>
                            <option value="friends">Friends only</option>
                            <option value="nobody">Only me</option>
                        </select>
                    </div>
                </div>

                <div className="profileField">
                    <label>Who can see your email</label>

                    <div className="inputWrapper">
                        <select 
                            name="emailVisibility" 
                            value={privacyData.emailVisibility} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="everyone">Everyone</option>
                            <option value="friends">Friends only</option>
                            <option value="nobody">Only me</option>
                        </select>
                    </div>
                </div>

                <div className="profileField">
                    <label>Who can see your phone number</label>

                    <div className="inputWrapper">
                        <select 
                            name="phoneVisibility" 
                            value={privacyData.phoneVisibility} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="friends">Friends only</option>
                            <option value="nobody">Only me</option>
                        </select>
                    </div>
                </div>

                <div className="profileField">
                    <label>Online/Offline status</label>

                    <div className="inputWrapper">
                        <select 
                            name="statusVisibility" 
                            value={privacyData.statusVisibility} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="friends">Friends only</option>
                            <option value="nobody">Only me</option>
                        </select>
                    </div>
                </div>

                <button className="saveProfileBtn"
                    onClick={() => updateProfilePrivacy()}
                >
                    Save Privacy Settings
                </button>

                <h2 style={{ marginTop: "20px", marginBottom: "-10px" }}>Blocked Accounts</h2>
                
                <div className="menuList" id="overflow" style={{ paddingInline: "0" }}>
                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Gigel Supăratu</h2>
                        </div>

                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>

                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}