import { useState, useEffect } from "react";
import {
  collection, getDocs, addDoc, deleteDoc, doc, updateDoc, query, where,
} from "firebase/firestore";
import { db } from "../firebase";
import Modal from "../components/Modal";
import {
  RiAddLine, RiDeleteBinLine, RiPriceTag3Line, RiEditLine,
} from "react-icons/ri";

// Sections that use categories
export const CATEGORY_SECTIONS = [
  { key: "services",        label: "Services",        color: "#7c3aed" },
  { key: "transformations", label: "Transformations",  color: "#06b6d4" },
  { key: "blogs",           label: "Blogs",            color: "#10b981" },
];

const EMPTY = { name: "", section: "services" };

export default function Categories() {
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null); // null = adding, string = editing
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(collection(db, "categories"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => a.name.localeCompare(b.name));
    setAll(data);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd(section = "services") {
    setEditId(null);
    setForm({ name: "", section });
    setModal(true);
  }

  function openEdit(cat) {
    setEditId(cat.id);
    setForm({ name: cat.name, section: cat.section });
    setModal(true);
  }

  function closeModal() {
    setModal(false);
    setEditId(null);
    setForm(EMPTY);
  }

  async function handleSave(e) {
    e.preventDefault();
    const trimmed = form.name.trim();
    if (!trimmed) return;

    // Prevent duplicates (exclude current doc when editing)
    const exists = all.find(
      (c) =>
        c.section === form.section &&
        c.name.toLowerCase() === trimmed.toLowerCase() &&
        c.id !== editId
    );
    if (exists) { alert("This category already exists in that section."); return; }

    setSaving(true);
    if (editId) {
      await updateDoc(doc(db, "categories", editId), {
        name: trimmed,
        section: form.section,
      });
    } else {
      await addDoc(collection(db, "categories"), {
        name: trimmed,
        section: form.section,
        createdAt: new Date().toISOString(),
      });
    }
    setSaving(false);
    closeModal();
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this category? Items using it won't be deleted.")) return;
    await deleteDoc(doc(db, "categories", id));
    load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>
            🏷️ Category Manager
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            Manage categories used across Services, Transformations, and Blogs
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => openAdd()}>
          <RiAddLine /> New Category
        </button>
      </div>

      {loading ? (
        <div className="page-loader">Loading…</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {CATEGORY_SECTIONS.map((sec) => {
            const cats = all.filter((c) => c.section === sec.key);
            return (
              <div key={sec.key} className="card">
                <div className="card-header">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: "50%",
                      background: sec.color, flexShrink: 0,
                    }} />
                    <div className="card-title">{sec.label}</div>
                    <span className="pill pill-purple" style={{ fontSize: 11 }}>
                      {cats.length} categor{cats.length === 1 ? "y" : "ies"}
                    </span>
                  </div>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: "6px 14px", fontSize: 12 }}
                    onClick={() => openAdd(sec.key)}
                  >
                    <RiAddLine /> Add to {sec.label}
                  </button>
                </div>

                {cats.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>
                    No categories yet for this section.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
                    {cats.map((cat) => (
                      <div
                        key={cat.id}
                        style={{
                          display: "flex", alignItems: "center", gap: 8,
                          background: "var(--bg-secondary)",
                          border: "1px solid var(--border)",
                          borderRadius: 99, padding: "6px 14px",
                        }}
                      >
                        <RiPriceTag3Line size={13} style={{ color: sec.color }} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                          {cat.name}
                        </span>

                        {/* Edit button */}
                        <button
                          onClick={() => openEdit(cat)}
                          title="Edit"
                          style={{
                            background: "none", border: "none",
                            color: "var(--text-muted)", cursor: "pointer",
                            display: "grid", placeItems: "center",
                            padding: 2, borderRadius: 4,
                            transition: "color 0.15s",
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = sec.color}
                          onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-muted)"}
                        >
                          <RiEditLine size={13} />
                        </button>

                        {/* Delete button */}
                        <button
                          onClick={() => handleDelete(cat.id)}
                          title="Delete"
                          style={{
                            background: "none", border: "none",
                            color: "var(--text-muted)", cursor: "pointer",
                            display: "grid", placeItems: "center",
                            padding: 2, borderRadius: 4,
                            transition: "color 0.15s",
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = "var(--danger)"}
                          onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-muted)"}
                        >
                          <RiDeleteBinLine size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modal}
        onClose={closeModal}
        title={editId ? "Edit Category" : "Add New Category"}
        size="sm"
      >
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Section</label>
            <select
              className="form-input"
              value={form.section}
              onChange={(e) => set("section", e.target.value)}
            >
              {CATEGORY_SECTIONS.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category Name *</label>
            <input
              className="form-input"
              placeholder="e.g. Weight Loss, Nutrition, PCOS"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
              autoFocus
            />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : editId ? "Save Changes" : "Add Category"}
            </button>
            <button className="btn btn-ghost" type="button" onClick={closeModal}>
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
