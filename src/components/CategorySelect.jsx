import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { RiAddLine, RiPriceTag3Line } from "react-icons/ri";

/**
 * Reusable category selector that pulls from Firestore.
 * Props:
 *  - section: "services" | "transformations" | "blogs"
 *  - value: currently selected category name (string)
 *  - onChange: called with the selected category name
 */
export default function CategorySelect({ section, value, onChange }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const q = query(collection(db, "categories"), where("section", "==", section));
    const snap = await getDocs(q);
    const data = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => a.name.localeCompare(b.name));
    setCategories(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, [section]);

  async function handleAddNew() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const exists = categories.find(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      onChange(exists.name);
      setAdding(false);
      setNewName("");
      return;
    }
    setSaving(true);
    await addDoc(collection(db, "categories"), {
      name: trimmed,
      section,
      createdAt: new Date().toISOString(),
    });
    await load();
    onChange(trimmed);
    setSaving(false);
    setAdding(false);
    setNewName("");
  }

  return (
    <div className="form-group">
      <label className="form-label">
        <RiPriceTag3Line style={{ verticalAlign: "middle", marginRight: 4 }} />
        Category *
      </label>

      {loading ? (
        <div className="form-input" style={{ color: "var(--text-muted)", fontSize: 13 }}>
          Loading categories…
        </div>
      ) : (
        <>
          <select
            className="form-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required
          >
            <option value="" disabled>— Select a category —</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>

          {categories.length === 0 && (
            <p style={{ fontSize: 12, color: "var(--warning)", marginTop: 4 }}>
              ⚠️ No categories yet. Add one below or visit the Category Manager.
            </p>
          )}

          {/* Inline quick-add */}
          {!adding ? (
            <button
              type="button"
              onClick={() => setAdding(true)}
              style={{
                marginTop: 8,
                background: "none",
                border: "1px dashed var(--border)",
                borderRadius: 8,
                padding: "6px 14px",
                fontSize: 12,
                color: "var(--accent-light)",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontFamily: "var(--font)",
                transition: "border-color 0.2s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--accent)"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--border)"}
            >
              <RiAddLine size={13} /> Add new category
            </button>
          ) : (
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <input
                className="form-input"
                placeholder="New category name…"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddNew(); } if (e.key === "Escape") setAdding(false); }}
                autoFocus
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: "0 16px", whiteSpace: "nowrap" }}
                onClick={handleAddNew}
                disabled={saving}
              >
                {saving ? "…" : "Add"}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: "0 12px" }}
                onClick={() => { setAdding(false); setNewName(""); }}
              >
                ✕
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
