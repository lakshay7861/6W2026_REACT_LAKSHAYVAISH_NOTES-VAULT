import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import NotesService from "../../Services/NotesService"
import PaperService from "../../Services/PaperService"
import ResourceService from "../../Services/ResourceService"
import CloudinaryService from "../../Services/Cloudinary"

const MAX_FILE_MB = 10

// One config per record type
const CONFIG = {
    notes: {
        heading: "Edit Notes",
        service: NotesService,
        back: "/admin/managenotes",
        hasFile: true,
        fields: [
            { key: "title", label: "Title", type: "text" },
            { key: "subject", label: "Subject", type: "text" },
            { key: "description", label: "Description", type: "textarea", optional: true },
        ],
    },
    papers: {
        heading: "Edit Question Paper",
        service: PaperService,
        back: "/admin/managepaper",
        hasFile: true,
        fields: [
            { key: "title", label: "Title", type: "text" },
            { key: "subject", label: "Subject", type: "text" },
            { key: "year", label: "Year", type: "number" },
        ],
    },
    resources: {
        heading: "Edit Video Resource",
        service: ResourceService,
        back: "/admin/manageresource",
        hasFile: false,
        fields: [
            { key: "semester", label: "Semester", type: "semester" },
            { key: "subject", label: "Subject", type: "text" },
            { key: "topic", label: "Topic", type: "text" },
            { key: "title", label: "Title", type: "text", optional: true },
            { key: "description", label: "Description", type: "textarea", optional: true },
            { key: "videoUrl", label: "Video link", type: "url" },
        ],
    },
}

function EditRecord({ type }) {
    const cfg = CONFIG[type]
    const { id } = useParams()
    const nav = useNavigate()

    const [form, setForm] = useState({})
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        async function load() {
            try {
                const data = await cfg.service.getById(id)
                if (!data) {
                    toast.error("Record not found")
                    nav(cfg.back, { replace: true })
                    return
                }
                setForm(data)
            } catch (err) {
                toast.error("Failed to load record")
                console.log("Error:", err)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [id])

    function setValue(key, value) {
        setForm((prev) => ({ ...prev, [key]: value }))
    }

    function validate() {
        const currentYear = new Date().getFullYear()

        for (const f of cfg.fields) {
            const value = String(form[f.key] ?? "").trim()

            if (!f.optional && !value) return `${f.label} is required`

            if (f.key === "title" && value && value.length < 3) return "Title must be at least 3 characters"

            if (f.type === "number") {
                const n = Number(value)
                if (!Number.isInteger(n) || n < 2000 || n > currentYear) {
                    return `Year must be between 2000 and ${currentYear}`
                }
            }

            if (f.type === "url" && !/^https?:\/\/\S+$/i.test(value)) {
                return "Video link must start with http:// or https://"
            }
        }

        if (file) {
            if (file.type !== "application/pdf") return "Only PDF files are allowed"
            if (file.size > MAX_FILE_MB * 1024 * 1024) return `File must be smaller than ${MAX_FILE_MB} MB`
        }
        return ""
    }

    async function save(e) {
        e.preventDefault()

        const problem = validate()
        if (problem) {
            toast.error(problem)
            return
        }

        try {
            setSaving(true)

            const changes = {}
            cfg.fields.forEach((f) => {
                changes[f.key] = String(form[f.key] ?? "").trim()
            })

            // New PDF chosen: upload it and replace the link
            if (cfg.hasFile && file) {
                changes.fileUrl = await CloudinaryService.upload(file)
            }

            await cfg.service.update(id, changes)
            toast.success("Updated successfully")
            nav(cfg.back)
        } catch (err) {
            toast.error("Failed to update")
            console.log("Error:", err)
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            <div className="container-fluid bg-success page-header py-5">
                <h1 className="text-center text-white display-6">{cfg.heading}</h1>
                <ol className="breadcrumb justify-content-center mb-0">
                    <li className="breadcrumb-item"><Link to="/admin">Dashboard</Link></li>
                    <li className="breadcrumb-item"><Link to={cfg.back}>Back to list</Link></li>
                    <li className="breadcrumb-item active text-white">Edit</li>
                </ol>
            </div>

            <div className="d-flex justify-content-center mt-5 mb-5">
                <div className="col-lg-7 col-11">
                    {loading ? (
                        <p className="text-center">Loading...</p>
                    ) : (
                        <form onSubmit={save}>
                            {cfg.fields.map((f) => (
                                <div className="mb-4" key={f.key}>
                                    <label className="form-label fw-semibold">{f.label}</label>

                                    {f.type === "textarea" ? (
                                        <textarea
                                            className="form-control border-success"
                                            rows="3"
                                            value={form[f.key] ?? ""}
                                            onChange={(e) => setValue(f.key, e.target.value)}
                                        />
                                    ) : f.type === "semester" ? (
                                        <select
                                            className="form-select border-success py-3"
                                            value={String(form[f.key] ?? "")}
                                            onChange={(e) => setValue(f.key, e.target.value)}
                                        >
                                            <option value="">Select semester</option>
                                            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                                                <option key={s} value={String(s)}>Semester {s}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input
                                            type={f.type}
                                            className="form-control border-success py-3"
                                            value={form[f.key] ?? ""}
                                            onChange={(e) => setValue(f.key, e.target.value)}
                                        />
                                    )}
                                </div>
                            ))}

                            {cfg.hasFile && (
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">Replace PDF (optional)</label>
                                    <input
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        className="form-control border-success py-3"
                                        onChange={(e) => setFile(e.target.files[0] || null)}
                                    />
                                    {form.fileUrl && (
                                        <small className="text-muted">
                                            Current file:{" "}
                                            <a href={form.fileUrl} target="_blank" rel="noopener noreferrer">View PDF</a>
                                        </small>
                                    )}
                                </div>
                            )}

                            <div className="d-flex gap-2">
                                <button className="btn btn-success flex-fill py-3" type="submit" disabled={saving}>
                                    {saving ? "Saving..." : "Save changes"}
                                </button>
                                <Link to={cfg.back} className="btn btn-outline-secondary py-3">Cancel</Link>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </>
    )
}

export default EditRecord