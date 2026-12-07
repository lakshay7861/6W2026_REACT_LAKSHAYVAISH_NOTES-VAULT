import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { toast } from "react-toastify"
import PaperService from "../../../Services/PaperService"
import { downloadUrl } from "../../../Services/fileUrl"

function ManagePaper() {
    const [papers, setPapers] = useState([])
    const [loading, setLoading] = useState(true)
    const [busyId, setBusyId] = useState(null)

    async function getPapers() {
        try {
            setLoading(true)
            const data = await PaperService.all()
            // pending first, then newest
            data.sort((a, b) => {
                const pa = a.status === "pending" ? 0 : 1
                const pb = b.status === "pending" ? 0 : 1
                if (pa !== pb) return pa - pb
                return String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
            })  
            setPapers(data)
        } catch (err) {
            toast.error("Failed to load question papers")
            console.log("Error:", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getPapers()
    }, [])

    async function approvePaper(id) {
        if (busyId) return
        try {
            setBusyId(id)
            await PaperService.approve(id)
            toast.success("Question paper approved")
            await getPapers()
        } catch (err) {
            toast.error("Failed to approve")
            console.log("Error:", err)
        } finally {
            setBusyId(null)
        }
    }

    async function deletePaper(id) {
        if (busyId) return

        const result = await Swal.fire({
            title: "Are you sure?",
            text: "This paper will be permanently deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        })

        if (!result.isConfirmed) return

        try {
            setBusyId(id)
            await PaperService.delete(id)
            toast.success("Question paper deleted successfully")
            await getPapers()
        } catch (err) {
            toast.error("Failed to delete question paper")
            console.log("Error:", err)
        } finally {
            setBusyId(null)
        }
    }

    return (
        <>
            <div className="container-fluid page-header bg-success py-5">
                <h1 className="text-center text-white display-6">Manage Question Papers</h1>
                <ol className="breadcrumb justify-content-center mb-0">
                    <li className="breadcrumb-item"><Link to="/admin">Dashboard</Link></li>
                    <li className="breadcrumb-item active text-white">Manage Papers</li>
                </ol>
            </div>

            <div className="container mt-5">
                <div className="d-flex justify-content-between align-items-center">
                    <h1 className="text-success">Question Paper List</h1>
                    <Link to="/admin/managepaper/addpaper">
                        <button className="btn border-secondary py-2 px-3 bg-white text-primary" type="button">
                            <i className="bi bi-plus-square-fill me-2" />
                            Add Paper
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
                            <th scope="col">Year</th>
                            <th scope="col">Uploaded By</th>
                            <th scope="col">File</th>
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

                        {!loading && papers.length === 0 && (
                            <tr>
                                <td colSpan="8" className="text-center">No question papers available.</td>
                            </tr>
                        )}

                        {!loading && papers.map((paper, index) => (
                            <tr key={paper.id}>
                                <td>{index + 1}</td>
                                <td>{paper.title}</td>
                                <td>{paper.subject}</td>
                                <td>{paper.year}</td>
                                <td>{paper.uploadedBy || "-"}</td>
                                <td>
                                    {paper.fileUrl ? (
                                        <>
                                            <a href={paper.fileUrl} target="_blank" rel="noopener noreferrer">
                                                View
                                            </a>
                                            <a href={downloadUrl(paper.fileUrl, paper.title)} className="ms-2">
                                                Download
                                            </a>
                                        </>
                                    ) : (
                                        "-"
                                    )}
                                </td>
                                <td>
                                    {paper.status === "pending"
                                        ? <span className="badge bg-warning text-dark">Pending</span>
                                        : <span className="badge bg-success">Approved</span>}
                                </td>
                                <td>
                                    {paper.status === "pending" && (
                                        <button
                                            className="btn btn-sm btn-success me-2"
                                            type="button"
                                            disabled={busyId === paper.id}
                                            onClick={() => approvePaper(paper.id)}
                                        >
                                            Approve
                                        </button>
                                    )}
                                    <Link
                                        to={`/admin/managepaper/edit/${paper.id}`}
                                        className="btn btn-sm btn-outline-success me-2"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        className="btn btn-sm btn-light border"
                                        type="button"
                                        disabled={busyId === paper.id}
                                        onClick={() => deletePaper(paper.id)}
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

export default ManagePaper