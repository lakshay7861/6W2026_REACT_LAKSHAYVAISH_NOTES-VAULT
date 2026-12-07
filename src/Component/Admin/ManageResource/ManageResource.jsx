import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { toast } from "react-toastify"
import ResourceService from "../../../Services/ResourceService"

function ManageResource() {
    const [resources, setResources] = useState([])
    const [loading, setLoading] = useState(true)
    const [busyId, setBusyId] = useState(null)

    async function getResources() {
        try {
            setLoading(true)
            const data = await ResourceService.all()
            // pending first, then newest
            data.sort((a, b) => {
                const pa = a.status === "pending" ? 0 : 1
                const pb = b.status === "pending" ? 0 : 1
                if (pa !== pb) return pa - pb
                return String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
            })
            setResources(data)
        } catch (err) {
            toast.error("Failed to load resources")
            console.log("Error:", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getResources()
    }, [])

    async function approveResource(id) {
        if (busyId) return
        try {
            setBusyId(id)
            await ResourceService.approve(id)
            toast.success("Video approved")
            await getResources()
        } catch (err) {
            toast.error("Failed to approve")
            console.log("Error:", err)
        } finally {
            setBusyId(null)
        }
    }

    async function deleteResource(id) {
        if (busyId) return

        const result = await Swal.fire({
            title: "Are you sure?",
            text: "This video will be permanently deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        })

        if (!result.isConfirmed) return

        try {
            setBusyId(id)
            await ResourceService.delete(id)
            toast.success("Video deleted successfully")
            await getResources()
        } catch (err) {
            toast.error("Failed to delete video")
            console.log("Error:", err)
        } finally {
            setBusyId(null)
        }
    }

    return (
        <>
            <div className="container-fluid page-header bg-success py-5">
                <h1 className="text-center text-white display-6">Manage Resource</h1>
                <ol className="breadcrumb justify-content-center mb-0">
                    <li className="breadcrumb-item"><Link to="/admin">Dashboard</Link></li>
                    <li className="breadcrumb-item active text-white">Manage Resource</li>
                </ol>
            </div>

            <div className="container mt-5">
                <div className="d-flex justify-content-between align-items-center">
                    <h1 className="text-success">Video Resource List</h1>
                    <Link to="/admin/manageresource/addresource">
                        <button className="btn border-secondary py-2 px-3 bg-white text-primary" type="button">
                            <i className="bi bi-plus-square-fill me-2" />
                            Add Resource
                        </button>
                    </Link>
                </div>
            </div>

            <div className="table-responsive m-5">
                <table className="table table-bordered border-success align-middle">
                    <thead>
                        <tr>
                            <th scope="col">Sr No.</th>
                            <th scope="col">Semester</th>
                            <th scope="col">Subject</th>
                            <th scope="col">Topic</th>
                            <th scope="col">Uploaded By</th>
                            <th scope="col">Video</th>
                            <th scope="col">Status</th>
                            <th scope="col">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                            <tr>
                                <td colSpan="8" className="text-center">Loading...</td>
                            </tr>
                        )}

                        {!loading && resources.length === 0 && (
                            <tr>
                                <td colSpan="8" className="text-center">No resources available.</td>
                            </tr>
                        )}

                        {!loading && resources.map((r, index) => (
                            <tr key={r.id}>
                                <td>{index + 1}</td>
                                <td>{r.semester}</td>
                                <td>{r.subject}</td>
                                <td>{r.topic}</td>
                                <td>{r.uploadedBy || "-"}</td>
                                <td>
                                    {r.videoUrl ? (
                                        <a href={r.videoUrl} target="_blank" rel="noopener noreferrer">
                                            Watch
                                        </a>
                                    ) : (
                                        "-"
                                    )}
                                </td>
                                <td>
                                    {r.status === "pending"
                                        ? <span className="badge bg-warning text-dark">Pending</span>
                                        : <span className="badge bg-success">Approved</span>}
                                </td>
                                <td>
                                    {r.status === "pending" && (
                                        <button
                                            className="btn btn-sm btn-success me-2"
                                            type="button"
                                            disabled={busyId === r.id}
                                            onClick={() => approveResource(r.id)}
                                        >
                                            Approve
                                        </button>
                                    )}
                                    <Link
                                        to={`/admin/manageresource/edit/${r.id}`}
                                        className="btn btn-sm btn-outline-success me-2"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        className="btn btn-sm btn-light border"
                                        type="button"
                                        disabled={busyId === r.id}
                                        onClick={() => deleteResource(r.id)}
                                    >
                                        <i className="bi bi-trash text-danger" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}

export default ManageResource