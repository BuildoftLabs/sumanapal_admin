import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import Modal from "../components/Modal";
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiArrowRightLine } from "react-icons/ri";

const EMPTY = { description: "", isActive: true, order: 0, emoji: "✦" };

export default function TickerTape() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(collection(db, "ticker"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setItems(data);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true); }
  function openEdit(item) { setEditing(item.id); setForm({ ...EMPTY, ...item }); setModal(true); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, order: Number(form.order), isActive: Boolean(form.isActive), updatedAt: new Date().toISOString() };
    if (editing) await updateDoc(doc(db, "ticker", editing), payload);
    else await addDoc(collection(db, "ticker"), { ...payload, createdAt: new Date().toISOString() });
    setSaving(false); setModal(false); load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this ticker item?")) return;
    await deleteDoc(doc(db, "ticker", id));
    load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const active = items.filter((i) => i.isActive);

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>📢 Ticker Tape</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            {items.length} item(s) — {active.length} active
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add Item</button>
      </div>

      {/* Live preview strip */}
      {active.length > 0 && (
        <div className="card" style={{ overflow: "hidden" }}>
          <p className="card-sub" style={{ marginBottom: 10 }}>Live Preview</p>
          <div style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.08))",
            border: "1px solid var(--border-active)",
            borderRadius: 10,
            padding: "12px 20px",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", display: "inline-flex", gap: 32, animation: "none" }}>
              {active.map((it, i) => (
                <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "var(--accent-light)" }}>{it.emoji}</span>
                  {it.description}
                </span>
              ))}
            </span>
          </div>
        </div>
      )}

      {/* Items list */}
      {loading ? <div className="page-loader">Loading…</div> : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {items.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
              No ticker items yet. Add scrolling announcements for your website.
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
                  {["#", "Emoji", "Description", "Status", "Order", ""].map((h) => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid var(--border)" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg-card-hover)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-muted)" }}>{idx + 1}</td>
                    <td style={{ padding: "12px 16px", fontSize: 18 }}>{item.emoji}</td>
                    <td style={{ padding: "12px 16px", fontSize: 14, fontWeight: 500, maxWidth: 400 }}>{item.description}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span className={`pill ${item.isActive ? "pill-green" : "pill-red"}`}>
                        {item.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-muted)" }}>{item.order}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn btn-ghost" style={{ padding: "6px 12px" }} onClick={() => openEdit(item)}>
                          <RiEditLine />
                        </button>
                        <button className="btn btn-ghost" style={{ padding: "6px 12px", color: "var(--danger)", borderColor: "rgba(239,68,68,0.3)" }} onClick={() => handleDelete(item.id)}>
                          <RiDeleteBinLine />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Edit Ticker Item" : "Add Ticker Item"} size="md">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Emoji</label>
              <input className="form-input" placeholder="✦" value={form.emoji} onChange={(e) => set("emoji", e.target.value)} maxLength={4} style={{ textAlign: "center", fontSize: 20 }} />
            </div>
            <div className="form-group">
              <label className="form-label">Display Order</label>
              <input className="form-input" type="number" value={form.order} onChange={(e) => set("order", e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description / Announcement *</label>
            <input
              className="form-input"
              placeholder="e.g. 🎉 Limited slots open — Book your free consultation now!"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              required
            />
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
              Keep it short and punchy — this scrolls across the top of your site.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input type="checkbox" id="tickerActive" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} style={{ width: 16, height: 16, cursor: "pointer" }} />
            <label htmlFor="tickerActive" className="form-label" style={{ margin: 0, cursor: "pointer" }}>Show on website</label>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : editing ? "Update Item" : "Add Item"}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
