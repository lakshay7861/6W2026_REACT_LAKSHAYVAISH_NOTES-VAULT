// Turns a Cloudinary link into one that downloads the file instead of opening it
export function downloadUrl(url, name) {
    if (!url || !url.includes("/upload/")) return url

    // keep the file name safe for use inside a URL
    const safe = String(name || "")
        .trim()
        .replace(/[^a-zA-Z0-9 _-]/g, "")
        .replace(/\s+/g, "_")
        .slice(0, 60)

    const flag = safe ? `fl_attachment:${safe}` : "fl_attachment"
    return url.replace("/upload/", `/upload/${flag}/`)
}