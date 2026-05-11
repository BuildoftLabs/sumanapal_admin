import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import ImageUpload from "../components/ImageUpload";
import RichBlockEditor from "../components/RichBlockEditor";
import { RiSaveLine, RiRefreshLine } from "react-icons/ri";

const EMPTY = {
  image: "",
  headline: "",
  headlineAccent: "",
  description: "",
  descriptionBlocks: [],
};

export default function About() {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getDoc(doc(db, "sections", "about")).then((snap) => {
      if (snap.exists()) {
        setForm({ ...EMPTY, ...snap.data() });
      }
      setLoading(false);
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    await setDoc(doc(db, "sections", "about"), {
      ...form,
      updatedAt: new Date().toISOString(),
    });
    setSaving(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  if (loading) return <div className="page-loader">Loading…</div>;

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>
            👤 About Me Section
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            Manage your photo, headline, and bio content
          </p>
        </div>
        {success && <span className="pill pill-green">✓ Saved successfully!</span>}
      </div>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <ImageUpload
            value={form.image}
            onChange={(url) => set("image", url)}
            folder="about"
            label="About Me Profile Image"
          />

          <div className="form-group">
            <label className="form-label">Headline (black part)</label>
            <input
              className="form-input"
              placeholder="e.g. About Dietitian Sumana Pal Roy"
              value={form.headline}
              onChange={(e) => set("headline", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Headline Accent <span style={{ color: "var(--accent)", fontSize: 11 }}>(orange part)</span></label>
            <input
              className="form-input"
              placeholder="e.g. Certified Dietitian & Nutritionist in Kolkata"
              value={form.headlineAccent}
              onChange={(e) => set("headlineAccent", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Short Summary (plain text)</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Brief overview…"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              style={{ resize: "vertical" }}
            />
          </div>

          {/* ── Rich block description ── */}
          <div className="form-group">
            <label className="form-label" style={{ marginBottom: 10 }}>
              Detailed Description Blocks
              <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: 8 }}>
                Each block = heading + rich text (Like Offer or Service)
              </span>
            </label>
            <RichBlockEditor
              blocks={form.descriptionBlocks}
              onChange={(blocks) => set("descriptionBlocks", blocks)}
            />
          </div>
        </div>

        {/* ── Save / Reset ── */}
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            <RiSaveLine /> {saving ? "Saving…" : "Save About Section"}
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => window.location.reload()}>
            <RiRefreshLine /> Reset
          </button>
        </div>
      </form>
    </>
  );
}
