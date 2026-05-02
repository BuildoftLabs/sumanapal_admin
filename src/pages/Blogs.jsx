import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import ImageUpload from "../components/ImageUpload";
import Modal from "../components/Modal";
import CategorySelect from "../components/CategorySelect";
import { RiAddLine, RiEditLine, RiDeleteBinLine } from "react-icons/ri";

const EMPTY = {
  image: "", date: "", headline: "", category: "General",
  description: "", metaDescription: "", readTime: "", slug: "",
};

function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function Blogs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(collection(db, "blogs"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    setItems(data);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd() { setEditing(null); setForm({ ...EMPTY, date: new Date().toISOString().split("T")[0] }); setModal(true); }
  function openEdit(item) { setEditing(item.id); setForm({ ...EMPTY, ...item }); setModal(true); }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true);
    const payload = { ...form, slug: form.slug || toSlug(form.headline), updatedAt: new Date().toISOString() };
    if (editing) await updateDoc(doc(db, "blogs", editing), payload);
    else await addDoc(collection(db, "blogs"), { ...payload, createdAt: new Date().toISOString() });
    setSaving(false); setModal(false); load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this blog post?")) return;
    await deleteDoc(doc(db, "blogs", id)); load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>📰 Blogs</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{items.length} blog post(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> New Blog Post</button>
      </div>

      {loading ? <div className="page-loader">Loading…</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {items.length === 0 && (
            <div className="card" style={{ gridColumn: "1/-1", textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No blog posts yet.</div>
          )}
          {items.map((item) => (
            <div key={item.id} className="card" style={{ gap: 12, padding: 0, overflow: "hidden" }}>
              {item.image
                ? <img src={item.image} alt={item.headline} style={{ width: "100%", height: 180, objectFit: "cover" }} />
                : <div style={{ height: 80, background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(6,182,212,0.1))" }} />}
              <div style={{ padding: "0 16px 16px" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                  <span className="pill pill-purple">{item.category}</span>
                  {item.readTime && <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{item.readTime} read</span>}
                  {item.date && <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: "auto" }}>{new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4, marginBottom: 8 }}>{item.headline}</h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 8 }}>{item.description?.substring(0, 100)}…</p>
                {item.metaDescription && (
                  <div style={{ background: "var(--bg-secondary)", borderRadius: 8, padding: "8px 12px", marginBottom: 10 }}>
                    <p style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", marginBottom: 3 }}>SEO Meta</p>
                    <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>{item.metaDescription.substring(0, 80)}…</p>
                  </div>
                )}
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => openEdit(item)}><RiEditLine /> Edit</button>
                  <button className="btn btn-ghost" style={{ color: "var(--danger)", borderColor: "rgba(239,68,68,0.3)" }} onClick={() => handleDelete(item.id)}><RiDeleteBinLine /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Edit Blog Post" : "New Blog Post"} size="xl">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <ImageUpload value={form.image} onChange={(url) => set("image", url)} folder="blogs" label="Cover Image (1200×630 recommended for SEO)" />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <CategorySelect section="blogs" value={form.category} onChange={(v) => set("category", v)} />
            <div className="form-group">
              <label className="form-label">Publish Date *</label>
              <input className="form-input" type="date" value={form.date} onChange={(e) => set("date", e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Read Time</label>
              <input className="form-input" placeholder="e.g. 5 min" value={form.readTime} onChange={(e) => set("readTime", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">URL Slug</label>
              <input className="form-input" placeholder="auto-generated from headline" value={form.slug} onChange={(e) => set("slug", toSlug(e.target.value))} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Headline / Title *</label>
            <input className="form-input" placeholder="Blog post title..." value={form.headline} onChange={(e) => { set("headline", e.target.value); if (!editing) set("slug", toSlug(e.target.value)); }} required />
          </div>
          <div className="form-group">
            <label className="form-label">Short Description *</label>
            <textarea className="form-input" rows={3} placeholder="Brief summary shown in cards and lists..." value={form.description} onChange={(e) => set("description", e.target.value)} required style={{ resize: "vertical" }} />
          </div>
          <div className="form-group">
            <label className="form-label">
              SEO Meta Description
              <span style={{ fontWeight: 400, color: "var(--text-muted)", marginLeft: 6 }}>— visible in page source &amp; Google preview</span>
            </label>
            <textarea className="form-input" rows={3} placeholder="Write an SEO-optimized description (150–160 chars)..." value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} style={{ resize: "vertical" }} />
            <p style={{ fontSize: 11, color: form.metaDescription?.length > 160 ? "var(--danger)" : "var(--text-muted)", marginTop: 4 }}>
              {form.metaDescription?.length ?? 0}/160 characters
            </p>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Update Post" : "Publish Post"}</button>
            <button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
