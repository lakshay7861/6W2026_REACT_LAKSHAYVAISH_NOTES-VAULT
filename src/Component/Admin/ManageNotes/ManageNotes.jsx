import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { toast } from "react-toastify"
import NotesService from "../../../Services/NotesService"
import { downloadUrl } from "../../../Services/fileUrl"

function ManageNotes() {
    const [notes, setNotes] = useState([])
    const [loading, setLoading] = useState(true)
    const [busyId, setBusyId] = useState(null)

    async function getNotes() {
        try {
            setLoading(true)
            const data = await NotesService.all()
            // pending first, then newest
            data.sort((a, b) => {
                const pa = a.status === "pending" ? 0 : 1
                const pb = b.status === "pending" ? 0 : 1
                if (pa !== pb) return pa - pb
                return String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
            })
            setNotes(data)
        } catch (err) {
            toast.error("Failed to load notes")
            console.log("Error:", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getNotes()
    }, [])

    async function approveNote(id) {
        if (busyId) return
        try {
            setBusyId(id)
            await NotesService.approve(id)
            toast.success("Notes approved")
            await getNotes()
        } catch (err) {
            toast.error("Failed to approve")
            console.log("Error:", err)
        } finally {
            setBusyId(null)
        }
    }

    async function deleteNote(id) {
        if (busyId) return

        const result = await Swal.fire({
            title: "Are you sure?",
            text: "These notes will be permanently deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        })

        if (!result.isConfirmed) return

        try {
            setBusyId(id)
            await NotesService.delete(id)
            toast.success("Notes deleted successfully")
            await getNotes()
        } catch (err) {
            toast.error("Failed to delete notes")
            console.log("Error:", err)
        } finally {
            setBusyId(null)
        }
    }

    return (
        <>
            <div className="container-fluid page-header bg-success py-5">
                <h1 className="text-center text-white display-6">Manage Notes</h1>
                <ol className="breadcrumb justify-content-center mb-0">
                    <li className="breadcrumb-item"><Link to="/admin">Dashboard</Link></li>
                    <li className="breadcrumb-item active text-white">Manage Notes</li>
                </ol>
            </div>

            <div className="container mt-5">
                <div className="d-flex justify-content-between align-items-center">
                    <h1 className="text-success">Notes List</h1>
                    <Link to="/admin/managenotes/addnotes">
                        <button className="btn border-secondary py-2 px-3 bg-white text-primary" type="button">
                            <i className="bi bi-plus-square-fill me-2" />
                            Add Notes
                        </button>
                    </Link>
                </div>
            </div>

            <div className="table-responsive m-5">
                <table className="table table-bordered border-success align-middle">
                    <thead>
                        <tr>
                            <th scope="col">Sr No.</th>
                            <th scope="col">Title</th>
                            <th scope="col">Subject</th>
                            <th scope="col">Uploaded By</th>
                            <th scope="col">File</th>
                            <th scope="col">Status</th>
                            <th scope="col">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                            <tr>
                                <td colSpan="7" className="text-center">Loading...</td>
                            </tr>
                        )}

                        {!loading && notes.length === 0 && (
                            <tr>
                                <td colSpan="7" className="text-center">No notes available.</td>
                            </tr>
                        )}

                        {!loading && notes.map((note, index) => (
                            <tr key={note.id}>
                                <td>{index + 1}</td>
                                <td>{note.title}</td>
                                <td>{note.subject}</td>
                                <td>{note.uploadedBy || "-"}</td>
                                <td>
                                    {note.fileUrl ? (
                                        <>
                                            <a href={note.fileUrl} target="_blank" rel="noopener noreferrer">
                                                View
                                            </a>
                                            <a href={downloadUrl(note.fileUrl, note.title)} className="ms-2">
                                                Download
                                            </a>
                                        </>
                                    ) : (
                                        "-"
                                    )}
                                </td>
                                <td>
                                    {note.status === "pending"
                                        ? <span className="badge bg-warning text-dark">Pending</span>
                                        : <span className="badge bg-success">Approved</span>}
                                </td>
                                <td>
                                    {note.status === "pending" && (
                                        <button
                                            className="btn btn-sm btn-success me-2"
                                            type="button"
                                            disabled={busyId === note.id}
                                            onClick={() => approveNote(note.id)}
                                        >
                                            Approve
                                        </button>
                                    )}
                                    <Link
                                        to={`/admin/managenotes/edit/${note.id}`}
                                        className="btn btn-sm btn-outline-success me-2"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        className="btn btn-sm btn-light border"
                                        type="button"
                                        disabled={busyId === note.id}
                                        onClick={() => deleteNote(note.id)}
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

export default ManageNotes