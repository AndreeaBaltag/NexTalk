import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { customFetch, useTheme } from "../../Contexts.jsx"
import Check from "../../assets/icons/Check.svg?react"
import "../Account.css"

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const changePasswordAPI = async (payload) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/user/password`, {
        method: "PUT",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
    })

    const data = await result.json()
    return { ok: result.ok, status: result.status, data }
}

const deleteAccountAPI = async (password) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/auth/delete_account`, {
        method: "DELETE",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password })
    })

    const data = await result.json()
    return { ok: result.ok, status: result.status, data }
}

const logoutAPI = async () => {
    return await customFetch(`https://${KEY_PATH}:3000/api/auth/logout`, {
        method: "DELETE",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
    }).catch(() => {})
}

function ChangePasswordSection() {
    const [profileData, setProfileData] = useState({ current_password: "", new_password: "", confirm_password: "" })
    const [passwordErrorMessage, setPasswordErrorMessage] = useState({ status: 0, message: "" })

    const handleChange = (e) => setProfileData({ ...profileData, [e.target.name]: e.target.value })

    const handleChangePassword = async () => {
        if (!profileData.new_password.length < 8) setPasswordErrorMessage({ status: 400, message: "New password must have at least 8 characters" })
        if (!profileData.current_password || !profileData.new_password || !profileData.confirm_password) 
            return setPasswordErrorMessage({ status: 400, message: "Please fill out all the fields" })
        
        if (profileData.new_password !== profileData.confirm_password) 
            return setPasswordErrorMessage({ status: 400, message: "New passwords do not match" })
        
        if (profileData.current_password === profileData.new_password) 
            return setPasswordErrorMessage({ status: 400, message: "New password must be different from current password" })

        try {
            const { ok, status, data } = await changePasswordAPI({
                current_password: profileData.current_password,
                new_password: profileData.new_password
            })

            if (ok) {
                setPasswordErrorMessage({ status: 200, message: "Password changed successfully" })
                setProfileData({ current_password: "", new_password: "", confirm_password: "" })
                setTimeout(() => setPasswordErrorMessage({ status: 0, message: "" }), 4000)
            } else setPasswordErrorMessage({ status, message: data.message || "Failed to change password" })            
        } catch (err) {
            setPasswordErrorMessage({ status: 500, message: "Server connection error" })
        }
    }

    return (
        <div className="profileFields">
            <div className="profileField" onKeyDown={(e) => e.key === "Enter" && handleChangePassword()}>
                <label>Change password</label>

                <div className="inputWrapper">
                    <input type="password" name="current_password" value={profileData.current_password} onChange={handleChange} placeholder="Current password" maxLength="25" />
                </div>

                <div className="inputWrapper">
                    <input type="password" name="new_password" value={profileData.new_password} onChange={handleChange} placeholder="New password" maxLength="25" />
                </div>

                <div className="inputWrapper">
                    <input type="password" name="confirm_password" value={profileData.confirm_password} onChange={handleChange} placeholder="Confirm new password" maxLength="25" />
                    {passwordErrorMessage.status === 200 && <Check className="green" />}
                </div>
            </div>

            <button className="saveProfileBtn" onClick={handleChangePassword} style={{marginTop: "-8px"}} title="Save new password">Save</button>

            {passwordErrorMessage.status !== 200 && passwordErrorMessage.message && (
                <h2 className="red" style={{ fontSize: "var(--fs-base)", marginTop: "-16px" }}>{passwordErrorMessage.message}</h2>
            )}
        </div>
    )
}

function DeleteAccountSection({ onSuccessfulDelete }) {
    const [password, setPassword] = useState("")
    const [deleteErrorMessage, setDeleteErrorMessage] = useState({ status: 0, message: "" })

    const handleDeleteAccount = async () => {
        if (!password) return setDeleteErrorMessage({ status: 400, message: "Please enter your password to confirm deletion" })

        setDeleteErrorMessage({ status: 0, message: "" })

        try {
            const { ok, status, data } = await deleteAccountAPI(password)
            if (ok) {
                await logoutAPI()
                onSuccessfulDelete()
            } else setDeleteErrorMessage({ status, message: data.message || "Failed to delete account" })
        } catch (err) {
            setDeleteErrorMessage({ status: 500, message: "Server connection error" })
        }
    }

    return (
        <div id="deleteAccount">
            <div className="profileField">
                <label>Delete account</label>

                <div className="inputWrapper">
                    <input type="password" name="deleteAccountPassword" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" maxLength="25" />
                </div>
            </div>

            <button className="saveProfileBtn" onClick={handleDeleteAccount} title="Delete account">
                Delete Account
            </button>

            {deleteErrorMessage.message && (
                <h2 className="red" style={{ fontSize: "var(--fs-base)", marginTop: "-16px" }}>{deleteErrorMessage.message}</h2>
            )}
        </div>
    )
}

export default function Account() {
    const navigate = useNavigate()
    const { setUserInfo, setIsLogged } = useTheme()

    const handleSuccessfulDelete = () => {
        setUserInfo({ username: "", phone_number: "", description: "" })
        localStorage.removeItem("isLogged")
        setIsLogged(false)
        navigate("/login")
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Account settings</h1>
            <ChangePasswordSection />

            <h2>Your statistics</h2>
            
            <div id="profileStatistics">
                <h3 className="statPair"><span className="statLabel">Messages sent:</span><span className="statValue">3</span></h3>
                <h3 className="statPair"><span className="statLabel">Messages received:</span><span className="statValue">4</span></h3>
                <h3 className="statPair"><span className="statLabel">Reacted to messages:</span><span className="statValue">5</span></h3>
                <h3 className="statPair"><span className="statLabel">Reactions received:</span><span className="statValue">6</span></h3>
                <h3 className="statFull">Contacts: <span className="statValue">2</span></h3>
                <h3 className="statFull">Chats most with: <span className="statValue">Gigel calu (@gigelcalu)</span></h3>
            </div>

            <DeleteAccountSection onSuccessfulDelete={handleSuccessfulDelete} />
        </div>
    )
}