import { useState } from "react"
import { useNavigate } from "react-router-dom"
import UsersServices from "../../Services/UsersServices"
import { toast } from "react-toastify"

const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]{1,49}$/            // sirf letters, 2 se 50 characters
const PHONE_REGEX = /^[6-9]\d{9}$/                             // Indian mobile: 10 digits, 6-9 se shuru
const EMAIL_REGEX = /^\S+@\S+\.\S+$/
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S{8,30}$/  // 8-30 chars, upper + lower + number, no space

const toggleStyle = {
    position: "absolute",
    right: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    color: "#198754",
    fontWeight: 600,
    fontSize: "0.9rem",
    cursor: "pointer",
}

function Register() {
    const nav = useNavigate()
    const [name, setName] = useState("")
    const [phone, setPhone] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)

    function handleName(e) {
        // numbers aur special characters type hi nahi hone denge
        setName(e.target.value.replace(/[^A-Za-z\s.'-]/g, ""))
    }

    function handlePhone(e) {
        let digits = e.target.value.replace(/\D/g, "")
        // +91 ya 91 ke saath paste kiya ho to hata do
        if (digits.length > 10 && digits.startsWith("91")) {
            digits = digits.slice(2)
        }
        setPhone(digits.slice(0, 10))
    }

    function validate() {
        const newErrors = {}

        if (!NAME_REGEX.test(name.trim())) {
            newErrors.name = "Enter a valid name (letters only, no numbers)."
        }
        if (!PHONE_REGEX.test(phone)) {
            newErrors.phone = "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9."
        }
        if (!EMAIL_REGEX.test(email.trim())) {
            newErrors.email = "Enter a valid email address."
        }
        if (!PASSWORD_REGEX.test(password)) {
            newErrors.password =
                "Password must be 8-30 characters with an uppercase letter, a lowercase letter and a number, and no spaces."
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    async function submitform(e) {
        e.preventDefault()

        if (!validate()) {
            toast.error("Please fix the errors in the form")
            return
        }

        const payload = {
            name: name.trim(),
            email: email.trim(),
            phone: phone,
            password: password,
        }

        try {
            setLoading(true)
            await UsersServices.register(payload)
            toast.success("Registration Successful")
            nav("/login")
        } catch (error) {
            toast.error(error.message || "Registration failed")
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            {/* Single Page Header start */}
            <div className="page-title bg-success-emphasis">
                <div className="heading">
                    <div className="container">
                        <div className="row d-flex justify-content-center text-center">
                            <div className="col-lg-8">
                                <h1 className="font-monospace">Register</h1>
                            </div>
                        </div>
                    </div>
                </div>
                <nav className="breadcrumbs justify-content-center align-items-center">
                    <div className="container justify-content-center">
                        <ol>
                            <li><a href="/">Home</a></li>
                            <li><a href="/about">About</a></li>
                            <li className="justify-content-center current">Register</li>
                        </ol>
                    </div>
                </nav>
            </div>
            {/* Single Page Header End */}

            <div className="d-flex justify-content-center mt-5">
                <div className="col-lg-7 px-3">
                    <form onSubmit={submitform} noValidate>
                        <div className="mb-4">
                            <input
                                type="text"
                                className={`w-100 form-control border-0 py-3 ${errors.name ? "is-invalid" : ""}`}
                                placeholder="Enter Your Name"
                                value={name}
                                onChange={handleName}
                                maxLength={50}
                            />
                            {errors.name && <div className="text-danger small mt-1">{errors.name}</div>}
                        </div>

                        <div className="mb-4">
                            <input
                                type="tel"
                                inputMode="numeric"
                                className={`w-100 form-control border-0 py-3 ${errors.phone ? "is-invalid" : ""}`}
                                placeholder="Enter 10-digit Mobile Number"
                                value={phone}
                                onChange={handlePhone}
                                maxLength={10}
                            />
                            {errors.phone && <div className="text-danger small mt-1">{errors.phone}</div>}
                        </div>

                        <div className="mb-4">
                            <input
                                type="email"
                                className={`w-100 form-control border-0 py-3 ${errors.email ? "is-invalid" : ""}`}
                                placeholder="Enter Your Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            {errors.email && <div className="text-danger small mt-1">{errors.email}</div>}
                        </div>

                        <div className="mb-4">
                            <div style={{ position: "relative" }}>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className={`w-100 form-control border-0 py-3 ${errors.password ? "is-invalid" : ""}`}
                                    placeholder="Password (8+ chars, upper, lower, number)"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    maxLength={30}
                                    style={{ paddingRight: "70px" }}
                                />
                                <button
                                    type="button"
                                    style={toggleStyle}
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                            {errors.password && <div className="text-danger small mt-1">{errors.password}</div>}
                        </div>

                        <button
                            className="w-100 btn form-control border-secondary py-3 mb-5 bg-white text-primary"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Please wait..." : "Submit"}
                        </button>
                    </form>
                </div>
            </div>
        </>
    )
}

export default Register