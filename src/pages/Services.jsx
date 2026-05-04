import { useState, useEffect } from "react";
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy, query,
} from "firebase/firestore";
import { db } from "../firebase";
import ImageUpload from "../components/ImageUpload";
import Modal from "../components/Modal";
import CategorySelect from "../components/CategorySelect";
import RichBlockEditor from "../components/RichBlockEditor";
import { RiAddLine, RiEditLine, RiDeleteBinLine } from "react-icons/ri";

const EMPTY = {
  image: "",
  category: "",
  description: "",          // short summary (plain text)
  descriptionBlocks: [],    // rich blocks
  order: 0,
};

function mkBlock() {
  return { id: Math.random().toString(36).slice(2, 9), heading: "", html: "" };
}

export default function Services() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    const q = query(collection(db, "services"), orderBy("order", "asc"));
    const snap = await getDocs(q).catch(() => getDocs(collection(db, "services")));
    setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY, descriptionBlocks: [mkBlock()] });
    setModal(true);
  }
  function openEdit(item) {
    setEditing(item.id);
    setForm({
      ...EMPTY,
      ...item,
      descriptionBlocks: item.descriptionBlocks?.length
        ? item.descriptionBlocks
        : [mkBlock()],
    });
    setModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, order: Number(form.order), updatedAt: new Date().toISOString() };
    if (editing) await updateDoc(doc(db, "services", editing), payload);
    else await addDoc(collection(db, "services"), { ...payload, createdAt: new Date().toISOString() });
    setSaving(false);
    setModal(false);
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this service?")) return;
    await deleteDoc(doc(db, "services", id));
    load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>🛎 Services</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            {items.length} service(s) listed
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add Service</button>
      </div>

      {loading ? <div className="page-loader">Loading…</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {items.length === 0 && (
            <div className="card" style={{ gridColumn: "1/-1", textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
              No services yet. Click "Add Service" to create one.
            </div>
          )}
          {items.map((item) => (
            <div key={item.id} className="card" style={{ gap: 12 }}>
              {item.image && (
                <img src={item.image} alt={item.category}
                  style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 10 }} />
              )}
              <span className="pill pill-purple">{item.category || "Uncategorised"}</span>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {item.description}
              </p>
              {item.descriptionBlocks?.length > 0 && (
                <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {item.descriptionBlocks.length} content block{item.descriptionBlocks.length !== 1 ? "s" : ""}
                </p>
              )}
              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => openEdit(item)}>
                  <RiEditLine /> Edit
                </button>
                <button
                  className="btn btn-ghost"
                  style={{ color: "var(--danger)", borderColor: "rgba(239,68,68,0.3)" }}
                  onClick={() => handleDelete(item.id)}
                >
                  <RiDeleteBinLine />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Edit Service" : "Add Service"} size="xl">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <ImageUpload value={form.image} onChange={(url) => set("image", url)} folder="services" label="Service Image" />
          <CategorySelect section="services" value={form.category} onChange={(v) => set("category", v)} />

          <div className="form-group">
            <label className="form-label">Short Summary (plain text) *</label>
            <textarea
              className="form-input" rows={2}
              placeholder="One-liner shown on the card…"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              required
              style={{ resize: "vertical" }}
            />
          </div>

          {/* ── Rich block description ── */}
          <div className="form-group">
            <label className="form-label" style={{ marginBottom: 10 }}>
              Detailed Description Blocks
              <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: 8 }}>
                Each block = heading + rich text
              </span>
            </label>
            <RichBlockEditor
              blocks={form.descriptionBlocks}
              onChange={(blocks) => set("descriptionBlocks", blocks)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Display Order</label>
            <input
              className="form-input" type="number"
              value={form.order}
              onChange={(e) => set("order", Number(e.target.value))}
            />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : editing ? "Update Service" : "Add Service"}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
