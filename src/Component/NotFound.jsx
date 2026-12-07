import { Link } from "react-router-dom"

function NotFound() {
    return (
        <div className="container text-center py-5 my-5">
            <h1 className="display-1 text-success">404</h1>
            <h4 className="mb-3">Page not found</h4>
            <p className="text-muted">The page you are looking for does not exist.</p>
            <Link to="/" className="btn btn-success px-4">Go to Home</Link>
        </div>
    )
}

export default NotFound