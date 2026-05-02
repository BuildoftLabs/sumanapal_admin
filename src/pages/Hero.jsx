import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import ImageUpload from "../components/ImageUpload";
import { RiSaveLine, RiRefreshLine } from "react-icons/ri";

const EMPTY = {
  heroImage: "",
};

export default function Hero() {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getDoc(doc(db, "sections", "hero")).then((snap) => {
      if (snap.exists()) setForm({ ...EMPTY, ...snap.data() });
      setLoading(false);
    });
  }, []);

  function set(key, val) { setForm((f) => ({ ...f, [key]: val })); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    await setDoc(doc(db, "sections", "hero"), { ...form, updatedAt: new Date().toISOString() });
    setSaving(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  if (loading) return <div className="page-loader">Loading…</div>;

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>🏠 Hero Section</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            Manage your website's main banner / hero image
          </p>
        </div>
        {success && <span className="pill pill-green">✓ Saved successfully!</span>}
      </div>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 780 }}>
        <div className="card">
          <div className="card-title">Hero Image</div>
          <div style={{ marginTop: 12 }}>
            <ImageUpload value={form.heroImage} onChange={(url) => set("heroImage", url)} folder="hero" label="Hero / Banner Image" />
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            <RiSaveLine /> {saving ? "Saving…" : "Save Hero Section"}
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => window.location.reload()}>
            <RiRefreshLine /> Reset
          </button>
        </div>
      </form>
    </>
  );
}

