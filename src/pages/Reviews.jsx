import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import ImageUpload from "../components/ImageUpload";
import Modal from "../components/Modal";
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiStarFill, RiYoutubeLine } from "react-icons/ri";

const EMPTY = { name: "", stars: 5, image: "", ytVideo: "", review: "", designation: "" };

export default function Reviews() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(collection(db, "reviews"));
    setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true); }
  function openEdit(item) { setEditing(item.id); setForm({ ...EMPTY, ...item }); setModal(true); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, stars: Number(form.stars), updatedAt: new Date().toISOString() };
    if (editing) await updateDoc(doc(db, "reviews", editing), payload);
    else await addDoc(collection(db, "reviews"), { ...payload, createdAt: new Date().toISOString() });
    setSaving(false);
    setModal(false);
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this review?")) return;
    await deleteDoc(doc(db, "reviews", id));
    load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>⭐ Reviews</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{items.length} review(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add Review</button>
      </div>

      {loading ? <div className="page-loader">Loading…</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {items.length === 0 && (
            <div className="card" style={{ gridColumn: "1/-1", textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No reviews yet.</div>
          )}
          {items.map((item) => (
            <div key={item.id} className="card" style={{ gap: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {item.image ? (
                  <img src={item.image} alt={item.name} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "2px solid var(--border)" }} />
                ) : (
                  <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), var(--accent2))", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 20, color: "#fff" }}>{item.name?.[0] ?? "?"}</div>
                )}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{item.designation}</div>
                  <div style={{ display: "flex", gap: 2, marginTop: 3 }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <RiStarFill key={i} size={13} style={{ color: i < item.stars ? "#f59e0b" : "var(--border)" }} />
                    ))}
                  </div>
                </div>
              </div>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>"{item.review}"</p>
              {item.ytVideo && (
                <a href={item.ytVideo} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#ef4444", textDecoration: "none" }}>
                  <RiYoutubeLine size={16} /> Watch Video Testimonial
                </a>
              )}
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => openEdit(item)}><RiEditLine /> Edit</button>
                <button className="btn btn-ghost" style={{ color: "var(--danger)", borderColor: "rgba(239,68,68,0.3)" }} onClick={() => handleDelete(item.id)}><RiDeleteBinLine /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Edit Review" : "Add Review"} size="md">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <ImageUpload value={form.image} onChange={(url) => set("image", url)} folder="reviews" label="Profile Photo" />
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-input" placeholder="e.g. Priya Sharma" value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Designation / Title</label>
            <input className="form-input" placeholder="e.g. Software Engineer, Kolkata" value={form.designation} onChange={(e) => set("designation", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Star Rating (1–5)</label>
            <select className="form-input" value={form.stars} onChange={(e) => set("stars", e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? "s" : ""}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Review Text *</label>
            <textarea className="form-input" rows={4} placeholder="What did they say about you?" value={form.review} onChange={(e) => set("review", e.target.value)} required style={{ resize: "vertical" }} />
          </div>
          <div className="form-group">
            <label className="form-label">YouTube Video Testimonial URL</label>
            <input className="form-input" type="url" placeholder="https://youtube.com/watch?v=..." value={form.ytVideo} onChange={(e) => set("ytVideo", e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Update" : "Add Review"}</button>
            <button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
