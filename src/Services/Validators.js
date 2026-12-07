// Text must have letters, and must not be mostly numbers or symbols
export function hasLetter(value) {
    return /[a-zA-Z]/.test(String(value || ""))
}

export function isMostlyNumbers(value) {
    const s = String(value || "")
    const letters = (s.match(/[a-zA-Z]/g) || []).length
    const digits = (s.match(/[0-9]/g) || []).length
    return digits > letters
}

// Returns an error message, or "" when the text is fine
export function checkText(label, value, { min = 3, max = 200, required = true } = {}) {
    const v = String(value || "").trim()

    if (!v) return required ? `${label} is required` : ""
    if (v.length < min) return `${label} must be at least ${min} characters`
    if (v.length > max) return `${label} must be at most ${max} characters`
    if (!hasLetter(v)) return `${label} must contain letters, not only numbers or symbols`
    if (isMostlyNumbers(v)) return `${label} has too many numbers. Please write it in words`
    return ""
    
}
// Live message for a text field: returns "" when fine, or a short hint
export function liveText(label, value, { min = 3, max = 200, required = true } = {}) {
    const v = String(value || "").trim()
    if (!v) return required ? `${label} is required` : ""
    if (v.length < min) return `${label} must be at least ${min} characters`
    if (v.length > max) return `${label} must be at most ${max} characters`
    if (!hasLetter(v)) return `${label} must have letters, not only numbers`
    if (isMostlyNumbers(v)) return `${label} has too many numbers. Write it in words`
    return ""
}