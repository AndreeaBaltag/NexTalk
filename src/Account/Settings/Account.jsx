import { useState, useId } from "react"
import { useNavigate } from "react-router-dom"
import { customFetch, useTheme } from "../../Contexts.jsx"
import { LIMITS } from "../FormUtils.js"
import Check from "../../assets/icons/Check.svg?react"
import "../Account.css"

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const changePasswordAPI = async (payload) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/user/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
    })

    const data = await result.json()
    return { ok: result.ok, status: result.status, data }
}

const deleteAccountAPI = async (password) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/auth/delete_account`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password })
    })

    const data = await result.json()
    return { ok: result.ok, status: result.status, data }
}

const logoutAPI = async () => {
    return await customFetch(`https://${KEY_PATH}:3000/api/auth/logout`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
    }).catch(() => {})
}

function ChangePasswordSection() {
    const currentPwdId = useId()
    const newPwdId = useId()
    const confirmPwdId = useId()

    const [profileData, setProfileData] = useState({ current_password: "", new_password: "", confirm_password: "" })
    const [statusMessage, setStatusMessage] = useState({ ok: false, text: "" })
    const [busy, setBusy] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target
        setProfileData(prev => ({ ...prev, [name]: value }))
    }

    const handleChangePassword = async (e) => {
        e.preventDefault()
        if (busy) return

        const { current_password, new_password, confirm_password } = profileData
        if (!current_password || !new_password || !confirm_password)
            return setStatusMessage({ ok: false, text: "Please fill out all the fields" })

        if (new_password.length < LIMITS.passwordMin || new_password.length > LIMITS.passwordMax)
            return setStatusMessage({ ok: false, text: `New password must be ${LIMITS.passwordMin}–${LIMITS.passwordMax} characters` })

        if (new_password !== confirm_password)
            return setStatusMessage({ ok: false, text: "New passwords do not match" })

        if (current_password === new_password)
            return setStatusMessage({ ok: false, text: "New password must be different from current password" })

        setBusy(true)
        try {
            const { ok, data } = await changePasswordAPI({ current_password, new_password })
            if (ok) {
                setStatusMessage({ ok: true, text: "Password changed successfully" })
                setProfileData({ current_password: "", new_password: "", confirm_password: "" })
            } else setStatusMessage({ ok: false, text: data.message || "Failed to change password" })
        } catch {
            setStatusMessage({ ok: false, text: "Server connection error" })
        } finally {setBusy(false)}
    }

    const hasError = Boolean(statusMessage.text && !statusMessage.ok)

    return (
        <form className="profileFields" onSubmit={handleChangePassword}>
            <fieldset className="profileField">
                <legend>Change password</legend>

                <label htmlFor={currentPwdId} className="visually-hidden">Current password</label>
                <div className="inputWrapper">
                    <input
                        id={currentPwdId} type="password" name="current_password"
                        value={profileData.current_password} onChange={handleChange}
                        placeholder="Current password" autoComplete="current-password"
                        maxLength={LIMITS.passwordMax} aria-invalid={hasError} required
                    />
                </div>

                <label htmlFor={newPwdId} className="visually-hidden">New password</label>
                <div className="inputWrapper">
                    <input
                        id={newPwdId} type="password" name="new_password" value={profileData.new_password}
                        onChange={handleChange}
                        placeholder="New password" autoComplete="new-password"
                        minLength={LIMITS.passwordMin} maxLength={LIMITS.passwordMax} required
                        aria-invalid={hasError}
                    />
                </div>

                <label htmlFor={confirmPwdId} className="visually-hidden">Confirm new password</label>
                <div className="inputWrapper">
                    <input
                        id={confirmPwdId} type="password" name="confirm_password" value={profileData.confirm_password}
                        onChange={handleChange}
                        placeholder="Confirm new password" autoComplete="new-password"
                        minLength={LIMITS.passwordMin} maxLength={LIMITS.passwordMax} required
                        aria-invalid={hasError}
                    />
                    {statusMessage.ok && <Check aria-hidden="true" className="green" />}
                </div>
            </fieldset>

            <button type="submit" className="saveProfileBtn" disabled={busy}>
                {busy ? "Saving..." : "Save"}
            </button>

            <p role="status" aria-live="polite" className={statusMessage.ok ? "green" : "red"}>
                {statusMessage.text}
            </p>
        </form>
    )
}

function DeleteAccountSection({ onSuccessfulDelete }) {
    const deletePwdId = useId()
    const [password, setPassword] = useState("")
    const [deleteErrorMessage, setDeleteErrorMessage] = useState("")
    const [busy, setBusy] = useState(false)

    const handleDeleteAccount = async (e) => {
        e.preventDefault()
        if (busy) return

        if (!password) return setDeleteErrorMessage("Please enter your password to confirm deletion")        

        setBusy(true)
        setDeleteErrorMessage("")

        try {
            const { ok, data } = await deleteAccountAPI(password)
            if (ok) {
                await logoutAPI()
                onSuccessfulDelete()
            } else setDeleteErrorMessage(data.message || "Failed to delete account")
        } catch {
            setDeleteErrorMessage("Server connection error")
        } finally {setBusy(false)}
    }

    return (
        <form id="deleteAccount" className="profileFields" onSubmit={handleDeleteAccount}>
            <div className="profileField">
                <label htmlFor={deletePwdId}>Delete account</label>

                <div className="inputWrapper">
                    <input
                        id={deletePwdId} type="password" name="deleteAccountPassword" value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password" autoComplete="current-password"
                        maxLength={LIMITS.passwordMax} required
                        aria-invalid={Boolean(deleteErrorMessage)}
                    />
                </div>
            </div>

            <button type="submit" className="saveProfileBtn" disabled={busy}>
                {busy ? "Deleting..." : "Delete Account"}
            </button>

            <p role="alert" aria-live="assertive" className="red">
                {deleteErrorMessage}
            </p>
        </form>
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

            <dl id="profileStatistics">
                <div className="statPair"><dt className="statLabel">Messages sent:</dt><dd className="statValue">3</dd></div>
                <div className="statPair"><dt className="statLabel">Messages received:</dt><dd className="statValue">4</dd></div>
                <div className="statPair"><dt className="statLabel">Reacted to messages:</dt><dd className="statValue">5</dd></div>
                <div className="statPair"><dt className="statLabel">Reactions received:</dt><dd className="statValue">6</dd></div>
                <div className="statFull"><dt className="statLabel">Contacts:</dt><dd className="statValue">2</dd></div>
                <div className="statFull"><dt className="statLabel">Chats most with:</dt><dd className="statValue">Gigel calu (@gigelcalu)</dd></div>
            </dl>

            <DeleteAccountSection onSuccessfulDelete={handleSuccessfulDelete} />
        </div>
    )
}