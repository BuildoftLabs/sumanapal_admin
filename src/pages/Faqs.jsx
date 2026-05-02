import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import Modal from "../components/Modal";
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiArrowUpLine, RiArrowDownLine } from "react-icons/ri";

const EMPTY = { headline: "", description: "", order: 0, isOpen: false };

export default function Faqs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(null);

  async function load() {
    const snap = await getDocs(collection(db, "faqs"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setItems(data);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true); }
  function openEdit(item) { setEditing(item.id); setForm({ ...EMPTY, ...item }); setModal(true); }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true);
    const payload = { ...form, order: Number(form.order), updatedAt: new Date().toISOString() };
    if (editing) await updateDoc(doc(db, "faqs", editing), payload);
    else await addDoc(collection(db, "faqs"), { ...payload, createdAt: new Date().toISOString() });
    setSaving(false); setModal(false); load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this FAQ?")) return;
    await deleteDoc(doc(db, "faqs", id)); load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>❓ FAQs</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{items.length} FAQ(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add FAQ</button>
      </div>

      {loading ? <div className="page-loader">Loading…</div> : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 780 }}>
          {items.length === 0 && (
            <div className="card" style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No FAQs yet.</div>
          )}
          {items.map((item, idx) => (
            <div key={item.id} className="card" style={{ gap: 0, cursor: "pointer", padding: 0 }}>
              <div
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px" }}
                onClick={() => setExpanded(expanded === item.id ? null : item.id)}
              >
                <span style={{ width: 24, height: 24, borderRadius: 6, background: "var(--bg-secondary)", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, color: "var(--accent-light)", flexShrink: 0 }}>{idx + 1}</span>
                <span style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>{item.headline}</span>
                {expanded === item.id ? <RiArrowUpLine style={{ color: "var(--accent-light)" }} /> : <RiArrowDownLine style={{ color: "var(--text-muted)" }} />}
                <button className="btn btn-ghost" style={{ padding: "5px 10px" }} onClick={(e) => { e.stopPropagation(); openEdit(item); }}><RiEditLine /></button>
                <button className="btn btn-ghost" style={{ padding: "5px 10px", color: "var(--danger)" }} onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}><RiDeleteBinLine /></button>
              </div>
              {expanded === item.id && (
                <div style={{ padding: "0 20px 16px 56px", fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.7 }}>
                  {item.description}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Edit FAQ" : "Add FAQ"} size="md">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Question / Headline *</label>
            <input className="form-input" placeholder="e.g. How long does it take to see results?" value={form.headline} onChange={(e) => set("headline", e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Answer / Description *</label>
            <textarea className="form-input" rows={5} placeholder="Write the full answer here..." value={form.description} onChange={(e) => set("description", e.target.value)} required style={{ resize: "vertical" }} />
          </div>
          <div className="form-group">
            <label className="form-label">Display Order</label>
            <input className="form-input" type="number" value={form.order} onChange={(e) => set("order", e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Update FAQ" : "Add FAQ"}</button>
            <button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
