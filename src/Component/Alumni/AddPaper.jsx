import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import NotesService from "../../Services/NotesService"
import CloudinaryService from "../../Services/Cloudinary"
import { checkText, liveText } from "../../Services/Validators"

const MAX_FILE_MB = 10

function AddNotes() {
    const [title, setTitle] = useState("")
    const [subject, setSubject] = useState("")
    const [description, setDescription] = useState("")
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [touched, setTouched] = useState({})

    const nav = useNavigate()

    // Live errors, shown only after the user has typed in that field
    const errTitle = touched.title ? liveText("Title", title, { min: 3, max: 120 }) : ""
    const errSubject = touched.subject ? liveText("Subject", subject, { min: 2, max: 60 }) : ""
    const errDesc = touched.description
        ? liveText("Description", description, { min: 5, max: 300, required: false })
        : ""

    function validate() {
        const problem =
            checkText("Title", title, { min: 3, max: 120 }) ||
            checkText("Subject", subject, { min: 2, max: 60 }) ||
            checkText("Description", description, { min: 5, max: 300, required: false })

        if (problem) return problem
        if (!file) return "Please select a PDF file"
        if (file.type !== "application/pdf") return "Only PDF files are allowed"
        if (file.size > MAX_FILE_MB * 1024 * 1024) return `File must be smaller than ${MAX_FILE_MB} MB`
        return ""
    }

    async function addNotes(e) {
        e.preventDefault()
        setTouched({ title: true, subject: true, description: true })

        const problem = validate()
        if (problem) {
            toast.error(problem)
            return
        }

        try {
            setLoading(true)
            const fileUrl = await CloudinaryService.upload(file)

            await NotesService.add({
                title: title.trim(),
                subject: subject.trim(),
                description: description.trim(),
                fileUrl,
            })

            toast.success("Notes submitted. It will appear after admin approval")
            nav(-1)
        } catch (err) {
            toast.error("Failed to add notes")
            console.log("Error:", err)
        } finally {
            setLoading(false)
        }
    }

    const hint = (msg) => msg && <div className="text-danger small mt-n3 mb-3">{msg}</div>

    return (
        <>
            <div className="container-fluid bg-success page-header py-5">
                <h1 className="text-center text-white display-6">Add Notes</h1>
                <ol className="breadcrumb justify-content-center mb-0">
                    <li className="breadcrumb-item"><Link to="/">Home</Link></li>
                    <li className="breadcrumb-item active text-white">Add Notes</li>
                </ol>
            </div>

            <div className="d-flex justify-content-center mt-5 mb-5">
                <div className="col-lg-7 col-11">
                    <form onSubmit={addNotes} noValidate>
                        <input
                            type="text"
                            className={`w-100 form-control py-3 mb-1 border-success ${errTitle ? "is-invalid" : ""}`}
                            placeholder="Enter Title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onBlur={() => setTouched((t) => ({ ...t, title: true }))}
                        />
                        {hint(errTitle)}

                        <input
                            type="text"
                            className={`w-100 form-control py-3 mb-1 border-success ${errSubject ? "is-invalid" : ""}`}
                            placeholder="Enter Subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            onBlur={() => setTouched((t) => ({ ...t, subject: true }))}
                        />
                        {hint(errSubject)}

                        <textarea
                            className={`w-100 form-control py-3 mb-1 border-success ${errDesc ? "is-invalid" : ""}`}
                            rows="3"
                            placeholder="Enter Description (optional)"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            onBlur={() => setTouched((t) => ({ ...t, description: true }))}
                        />
                        {hint(errDesc)}

                        <input
                            type="file"
                            accept=".pdf,application/pdf"
                            className="w-100 form-control py-3 mb-4 border-success"
                            onChange={(e) => setFile(e.target.files[0] || null)}
                        />

                        <button className="w-100 btn btn-success py-3" type="submit" disabled={loading}>
                            {loading ? "Uploading..." : "Submit"}
                        </button>
                    </form>
                </div>
            </div>
        </>
    )
}

export default AddNotes