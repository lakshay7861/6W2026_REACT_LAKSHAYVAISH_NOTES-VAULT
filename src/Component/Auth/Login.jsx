import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import UsersServices from "../../Services/UsersServices"
import { toast } from "react-toastify"

const EMAIL_REGEX = /^\S+@\S+\.\S+$/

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

function Login() {
    const nav = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)

    function validate() {
        const newErrors = {}

        if (!EMAIL_REGEX.test(email.trim())) {
            newErrors.email = "Enter a valid email address."
        }
        if (!password) {
            newErrors.password = "Enter your password."
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    async function submitform(e) {
        e.preventDefault()

        if (!validate()) return

        try {
            setLoading(true)
            const user = await UsersServices.login({ email: email.trim(), password })

            toast.success("Login successful")

            if (Number(user.userType) === 1) {
                nav("/admin", { replace: true })
            } else {
                nav("/", { replace: true })
            }
        } catch (error) {
            toast.error(error.message || "Login failed")
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="page-title bg-success-emphasis">
                <div className="heading">
                    <div className="container">
                        <div className="row d-flex justify-content-center text-center">
                            <div className="col-lg-8">
                                <h1 className="font-monospace">Login</h1>
                            </div>
                        </div>
                    </div>
                </div>
                <nav className="breadcrumbs justify-content-center align-items-center">
                    <div className="container justify-content-center">
                        <ol>
                            <li><a href="/">Home</a></li>
                            <li><a href="/about">About</a></li>
                            <li className="justify-content-center current">Login</li>
                        </ol>
                    </div>
                </nav>
            </div>

            <div className="d-flex justify-content-center mt-5">
                <div className="col-lg-7 px-3">
                    <form onSubmit={submitform} noValidate>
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

                        <div className="mb-2">
                            <div style={{ position: "relative" }}>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className={`w-100 form-control border-0 py-3 ${errors.password ? "is-invalid" : ""}`}
                                    placeholder="Your Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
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

                        <p className="text-end mb-4">
                            <Link to="/forgot-password">Forgot password?</Link>
                        </p>

                        <button
                            className="w-100 btn form-control border-secondary py-3 bg-white text-primary"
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

export default Login