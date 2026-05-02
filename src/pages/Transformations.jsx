import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import ImageUpload from "../components/ImageUpload";
import Modal from "../components/Modal";
import CategorySelect from "../components/CategorySelect";
import { RiAddLine, RiEditLine, RiDeleteBinLine } from "react-icons/ri";

const EMPTY = {
  category: "", beforeImage: "", afterImage: "",
  name: "", age: "", gender: "female",
  testimonial: "", duration: "", weightLost: "",
};

export default function Transformations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(collection(db, "transformations"));
    setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true); }
  function openEdit(item) { setEditing(item.id); setForm({ ...EMPTY, ...item }); setModal(true); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, updatedAt: new Date().toISOString() };
    if (editing) await updateDoc(doc(db, "transformations", editing), payload);
    else await addDoc(collection(db, "transformations"), { ...payload, createdAt: new Date().toISOString() });
    setSaving(false); setModal(false); load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this transformation?")) return;
    await deleteDoc(doc(db, "transformations", id));
    load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const genderColor = { male: "#06b6d4", female: "#ec4899", other: "#a855f7" };

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>🔄 Transformations</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{items.length} transformation(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add Transformation</button>
      </div>

      {loading ? <div className="page-loader">Loading…</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
          {items.length === 0 && (
            <div className="card" style={{ gridColumn: "1/-1", textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No transformations yet.</div>
          )}
          {items.map((item) => (
            <div key={item.id} className="card" style={{ gap: 14 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span className="pill pill-purple">{item.category}</span>
                <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 99, background: `${genderColor[item.gender]}22`, color: genderColor[item.gender] }}>
                  {item.gender}
                </span>
              </div>

              {/* Before / After images */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, textAlign: "center" }}>BEFORE</p>
                  {item.beforeImage
                    ? <img src={item.beforeImage} alt="before" style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 8, border: "1px solid var(--border)" }} />
                    : <div style={{ height: 140, borderRadius: 8, background: "var(--bg-secondary)", border: "1px dashed var(--border)", display: "grid", placeItems: "center", color: "var(--text-muted)", fontSize: 12 }}>No Image</div>}
                </div>
                <div>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, textAlign: "center" }}>AFTER</p>
                  {item.afterImage
                    ? <img src={item.afterImage} alt="after" style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 8, border: "1px solid var(--border)" }} />
                    : <div style={{ height: 140, borderRadius: 8, background: "var(--bg-secondary)", border: "1px dashed var(--border)", display: "grid", placeItems: "center", color: "var(--text-muted)", fontSize: 12 }}>No Image</div>}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{item.name}</span>
                {item.age && <span style={{ fontSize: 12, color: "var(--text-muted)" }}>• {item.age} yrs</span>}
                {item.duration && <span className="pill pill-cyan">{item.duration}</span>}
                {item.weightLost && <span className="pill pill-green">-{item.weightLost}</span>}
              </div>

              {item.testimonial && <p style={{ fontSize: 13, color: "var(--text-secondary)", fontStyle: "italic", lineHeight: 1.6 }}>"{item.testimonial}"</p>}

              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => openEdit(item)}><RiEditLine /> Edit</button>
                <button className="btn btn-ghost" style={{ color: "var(--danger)", borderColor: "rgba(239,68,68,0.3)" }} onClick={() => handleDelete(item.id)}><RiDeleteBinLine /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Edit Transformation" : "Add Transformation"} size="xl">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <CategorySelect section="transformations" value={form.category} onChange={(v) => set("category", v)} />
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-input" value={form.gender} onChange={(e) => set("gender", e.target.value)}>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="Client name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Age</label>
              <input className="form-input" type="number" placeholder="e.g. 28" value={form.age} onChange={(e) => set("age", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <input className="form-input" placeholder="e.g. 3 Months" value={form.duration} onChange={(e) => set("duration", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Weight Lost / Result</label>
              <input className="form-input" placeholder="e.g. 12 kg" value={form.weightLost} onChange={(e) => set("weightLost", e.target.value)} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <ImageUpload value={form.beforeImage} onChange={(url) => set("beforeImage", url)} folder="transformations" label="Before Photo" />
            <ImageUpload value={form.afterImage} onChange={(url) => set("afterImage", url)} folder="transformations" label="After Photo" />
          </div>

          <div className="form-group">
            <label className="form-label">Testimonial</label>
            <textarea className="form-input" rows={4} placeholder="Client's words about their transformation..." value={form.testimonial} onChange={(e) => set("testimonial", e.target.value)} style={{ resize: "vertical" }} />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Update" : "Add Transformation"}</button>
            <button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
