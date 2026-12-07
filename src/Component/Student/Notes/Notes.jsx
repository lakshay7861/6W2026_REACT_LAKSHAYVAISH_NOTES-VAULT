import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import NotesService from "../../../Services/NotesService"
import PaperService from "../../../Services/PaperService"
import { downloadUrl } from "../../../Services/fileUrl"

function formatDate(value) {
    if (!value) return ""
    const d = new Date(value)
    return isNaN(d) ? "" : d.toLocaleDateString()
}

// Only hide items that are waiting for admin approval
function isApproved(item) {
    return item.status !== "pending" && item.status !== "rejected"
}

function Notes() {
    const [searchParams, setSearchParams] = useSearchParams()
    const tab = searchParams.get("tab") === "papers" ? "papers" : "notes"

    const [notes, setNotes] = useState([])
    const [papers, setPapers] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [subject, setSubject] = useState("")

    function changeTab(name) {
        setSearchParams(name === "papers" ? { tab: "papers" } : {})
        setSearch("")
        setSubject("")
    }

    useEffect(() => {
        async function load() {
            const [noteRes, paperRes] = await Promise.allSettled([
                NotesService.all(),
                PaperService.all(),
            ])

            if (noteRes.status === "fulfilled") {
                setNotes(noteRes.value.filter(isApproved))
            } else {
                console.log("Notes error:", noteRes.reason)
                toast.error("Failed to load notes")
            }

            if (paperRes.status === "fulfilled") {
                setPapers(paperRes.value.filter(isApproved))
            } else {
                console.log("Papers error:", paperRes.reason)
                toast.error("Failed to load question papers")
            }

            setLoading(false)
        }
        load()
    }, [])

    // Unique subjects of the active tab, for the dropdown
    const subjects = useMemo(() => {
        const list = tab === "notes" ? notes : papers
        return [...new Set(list.map((i) => String(i.subject || "").trim()).filter(Boolean))].sort()
    }, [tab, notes, papers])

    // Active tab, filtered by subject and search text, newest first
    const visible = useMemo(() => {
        const list = tab === "notes" ? notes : papers
        const q = search.trim().toLowerCase()

        return list
            .filter((item) => !subject || String(item.subject || "").trim() === subject)
            .filter((item) => {
                if (!q) return true
                return [item.title, item.subject, item.description, item.year]
                    .some((v) => String(v || "").toLowerCase().includes(q))
            })
            .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
    }, [tab, notes, papers, search, subject])

    return (
        <>
            <div className="container-fluid bg-success page-header py-5">
                <h1 className="text-center text-white display-6">
                    {tab === "papers" ? "Question Papers" : "Notes"}
                </h1>
            </div>

            <div className="container mt-4 mb-5">
                {/* Tabs */}
                <div className="d-flex gap-2 mb-3">
                    <button
                        className={`btn ${tab === "notes" ? "btn-success" : "btn-outline-success"}`}
                        onClick={() => changeTab("notes")}
                    >
                        Notes ({notes.length})
                    </button>
                    <button
                        className={`btn ${tab === "papers" ? "btn-success" : "btn-outline-success"}`}
                        onClick={() => changeTab("papers")}
                    >
                        Question Papers ({papers.length})
                    </button>
                </div>

                {/* Subject filter */}
                <select
                    className="form-select border-success mb-3"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                >
                    <option value="">All subjects</option>
                    {subjects.map((s) => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>

                {/* Search */}
                <input
                    type="search"
                    className="form-control border-success mb-4"
                    placeholder="Search by title, subject or year..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {loading && <p className="text-center">Loading...</p>}

                {!loading && visible.length === 0 && (
                    <p className="text-center">Nothing found.</p>
                )}

                {/* Cards */}
                <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                    {!loading && visible.map((item) => (
                        <div className="col" key={item.id}>
                            <div className="card h-100 shadow-sm">
                                <div className="card-body">
                                    <h5 className="card-title">{item.title || "Untitled"}</h5>
                                    {item.subject && <p className="mb-1 text-muted">Subject: {item.subject}</p>}
                                    {item.year && <p className="mb-1 text-muted">Year: {item.year}</p>}
                                    {item.description && <p className="card-text small">{item.description}</p>}
                                    <small className="text-muted">
                                        {item.uploadedBy && `By ${item.uploadedBy} · `}
                                        {formatDate(item.createdAt)}
                                    </small>
                                </div>
                                <div className="card-footer bg-white border-0">
                                    {item.fileUrl ? (
                                        <div className="d-flex gap-2">
                                            <a
                                                href={item.fileUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-outline-success flex-fill"
                                            >
                                                Open
                                            </a>
                                            <a
                                                href={downloadUrl(item.fileUrl, item.title)}
                                                className="btn btn-success flex-fill"
                                            >
                                                Download
                                            </a>
                                        </div>
                                    ) : (
                                        <span className="text-muted">No file attached</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    )
}

export default Notes