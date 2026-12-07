import { useState } from "react"
import { Link } from "react-router-dom"
import { sendPasswordResetEmail } from "firebase/auth"
import { toast } from "react-toastify"
import { auth } from "../../Firebase/FirebaseConfig"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function ForgotPassword() {
    const [email, setEmail] = useState("")
    const [loading, setLoading] = useState(false)

    async function submit(e) {
        e.preventDefault()
        const value = email.trim()

        if (!EMAIL_RE.test(value)) {
            toast.error("Please enter a valid email address")
            return
        }

        try {
            setLoading(true)
            await sendPasswordResetEmail(auth, value)
            toast.success("If this email is registered, a reset link has been sent")
            setEmail("")
        } catch (err) {
            console.log("Error:", err)
            toast.error("Could not send reset email. Try again later")
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="container-fluid bg-success page-header py-5">
                <h1 className="text-center text-white display-6">Forgot Password</h1>
            </div>

            <div className="d-flex justify-content-center mt-5 mb-5">
                <div className="col-lg-5 col-11">
                    <form onSubmit={submit}>
                        <p className="text-muted">
                            Enter your registered email. We will send you a link to reset your password.
                        </p>
                        <input
                            type="email"
                            className="form-control border-success py-3 mb-4"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <button className="btn btn-success w-100 py-3" type="submit" disabled={loading}>
                            {loading ? "Sending..." : "Send reset link"}
                        </button>
                        <p className="text-center mt-3">
                            <Link to="/login">Back to login</Link>
                        </p>
                    </form>
                </div>
            </div>
        </>
    )
}

export default ForgotPassword