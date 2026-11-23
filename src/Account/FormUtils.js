export const PATTERNS = {
    username: "[a-zA-Z0-9]{8,20}",
    email: "[a-zA-Z0-9._%+\\-]+@[a-z0-9.\\-]+\\.[a-z]{2,}",
    phone: "\\+?[0-9]{10,14}"
}

const anchored = (pattern) => new RegExp(`^(?:${pattern})$`)
const USERNAME_RE = anchored(PATTERNS.username)
const EMAIL_RE = anchored(PATTERNS.email)
const PHONE_RE = anchored(PATTERNS.phone)

export const LIMITS = { emailMax: 50, passwordMin: 8, passwordMax: 128 }

export const FILTERS = {
    username: (value) => value.replace(/[^a-zA-Z0-9]/g, ""),
    email: (value) => value.toLowerCase().replace(/\s/g, ""),
    phone_number: (value) => value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "") // digits, '+' only first
}

export const validateEmail = (email) =>
    EMAIL_RE.test(email) && email.length <= LIMITS.emailMax

export const validatePasswordLength = (password) =>
    password.length >= LIMITS.passwordMin && password.length <= LIMITS.passwordMax

export function validateLogin({ email, password }) {
    if (!email || !password) return "Please fill out all the fields"
    if (!validateEmail(email)) return "Please enter a valid email format"
    if (password.length > LIMITS.passwordMax) return "Password is too long"
    return ""
}

export function validateRegister({ username, email, phone_number, password, confirmPassword }) {
    if (!username || !email || !phone_number || !password || !confirmPassword) return "Please fill out all the fields"
    if (!USERNAME_RE.test(username)) return "Username must be 8-20 letters or digits"
    if (!validateEmail(email)) return "Please enter a valid email format"
    if (!PHONE_RE.test(phone_number)) return "Phone number must be 10-14 digits, optionally starting with +"
    if (!validatePasswordLength(password)) return `Password must be ${LIMITS.passwordMin}-${LIMITS.passwordMax} characters`
    if (password !== confirmPassword) return "Passwords do not match"
    return ""
}

export const readJson = async (result) => {
    try { return await result.json() } catch { return {} }
}