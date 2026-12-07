import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, updateDoc } from "firebase/firestore"
import { auth, db } from "../Firebase/FirebaseConfig"
import AuthService from "./AuthService"

const dbpath = "resources"

class ResourceService {
    async add(data) {
        const now = new Date().toISOString()
        const user = AuthService.getData()
        const isAdmin = user && Number(user.userType) === 1

        const newResource = {
            semester: data.semester || "",
            subject: data.subject || "",
            topic: data.topic || "",
            title: data.title || "",
            videoUrl: data.videoUrl || "",
            description: data.description || "",
            uploadedBy: user?.name || data.uploadedBy || "",
            uploadedByUid: auth.currentUser?.uid || "",
            status: isAdmin ? "approved" : "pending",
            createdAt: now,
            updatedAt: now,
        }
        return await addDoc(collection(db, dbpath), newResource)
    }

    async all() {
        const snapshot = await getDocs(collection(db, dbpath))
        return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    }

    async getById(id) {
        const snap = await getDoc(doc(db, dbpath, id))
        return snap.exists() ? { id: snap.id, ...snap.data() } : null
    }

    async approve(id) {
        await updateDoc(doc(db, dbpath, id), { status: "approved", updatedAt: new Date().toISOString() })
    }

    async update(id, data) {
        await updateDoc(doc(db, dbpath, id), { ...data, updatedAt: new Date().toISOString() })
    }

    async delete(id) {
        await deleteDoc(doc(db, dbpath, id))
    }
}

export default new ResourceService()