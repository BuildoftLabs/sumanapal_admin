import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import ImageUpload from "../components/ImageUpload";
import Modal from "../components/Modal";
import { RiAddLine, RiEditLine, RiDeleteBinLine } from "react-icons/ri";

const EMPTY = { image: "", headline: "", description: "", detailedDescription: "", badge: "", isActive: true, order: 0 };

export default function Offers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(collection(db, "offers"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setItems(data); setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true); }
  function openEdit(item) { setEditing(item.id); setForm({ ...EMPTY, ...item }); setModal(true); }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true);
    const payload = { ...form, order: Number(form.order), isActive: Boolean(form.isActive), updatedAt: new Date().toISOString() };
    if (editing) await updateDoc(doc(db, "offers", editing), payload);
    else await addDoc(collection(db, "offers"), { ...payload, createdAt: new Date().toISOString() });
    setSaving(false); setModal(false); load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this offer?")) return;
    await deleteDoc(doc(db, "offers", id)); load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>💎 Offers</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{items.length} offer(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add Offer</button>
      </div>

      {loading ? <div className="page-loader">Loading…</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {items.length === 0 && (
            <div className="card" style={{ gridColumn: "1/-1", textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No offers yet.</div>
          )}
          {items.map((item) => (
            <div key={item.id} className="card" style={{ gap: 12, padding: 0, overflow: "hidden", opacity: item.isActive ? 1 : 0.5 }}>
              {item.image
                ? <img src={item.image} alt={item.headline} style={{ width: "100%", height: 180, objectFit: "cover" }} />
                : <div style={{ height: 60, background: "linear-gradient(135deg,rgba(245,158,11,.2),rgba(124,58,237,.15))" }} />}
              <div style={{ padding: "0 16px 16px" }}>
                <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  {item.badge && <span className="pill pill-amber">{item.badge}</span>}
                  <span className={`pill ${item.isActive ? "pill-green" : "pill-red"}`}>{item.isActive ? "Active" : "Inactive"}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>{item.headline}</h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 8 }}>{item.description}</p>
                {item.detailedDescription && (
                  <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5, marginBottom: 10 }}>
                    {item.detailedDescription.substring(0, 100)}…
                  </p>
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

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Edit Offer" : "Add Offer"} size="lg">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <ImageUpload value={form.image} onChange={(url) => set("image", url)} folder="offers" label="Offer Image / Banner" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Badge / Label</label>
              <input className="form-input" placeholder="e.g. 🔥 Limited Time" value={form.badge} onChange={(e) => set("badge", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Display Order</label>
              <input className="form-input" type="number" value={form.order} onChange={(e) => set("order", e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Headline *</label>
            <input className="form-input" placeholder="e.g. 3-Month Transformation Package" value={form.headline} onChange={(e) => set("headline", e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Short Description *</label>
            <textarea className="form-input" rows={3} placeholder="Brief overview..." value={form.description} onChange={(e) => set("description", e.target.value)} required style={{ resize: "vertical" }} />
          </div>
          <div className="form-group">
            <label className="form-label">Detailed Description</label>
            <textarea className="form-input" rows={5} placeholder="Full details — what's included, pricing, terms..." value={form.detailedDescription} onChange={(e) => set("detailedDescription", e.target.value)} style={{ resize: "vertical" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} style={{ width: 16, height: 16, cursor: "pointer" }} />
            <label htmlFor="isActive" className="form-label" style={{ margin: 0, cursor: "pointer" }}>Show on website</label>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Update Offer" : "Add Offer"}</button>
            <button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
