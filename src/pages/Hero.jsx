import { useState, useEffect, useRef } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { uploadToCloudinary } from "../utils/cloudinary";
import {
  RiSaveLine, RiRefreshLine, RiAddLine,
  RiDeleteBinLine, RiArrowUpLine, RiArrowDownLine,
  RiUploadCloud2Line, RiImageLine,
} from "react-icons/ri";

export default function Hero() {
  const [images, setImages] = useState([]); // array of URL strings
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [uploading, setUploading] = useState(false); // for the add-new slot
  const fileRef = useRef(null);

  /* ─── Load ─────────────────────────────────────────── */
  useEffect(() => {
    getDoc(doc(db, "sections", "hero")).then((snap) => {
      if (snap.exists()) {
        const d = snap.data();
        // Support both legacy single-image and new array format
        if (Array.isArray(d.heroImages)) {
          setImages(d.heroImages);
        } else if (d.heroImage) {
          setImages([d.heroImage]);
        }
      }
      setLoading(false);
    });
  }, []);

  /* ─── Save ──────────────────────────────────────────── */
  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    await setDoc(doc(db, "sections", "hero"), {
      heroImages: images,
      heroImage: images[0] ?? "",        // keep legacy field in sync
      updatedAt: new Date().toISOString(),
    });
    setSaving(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  /* ─── Upload new image ─────────────────────────────── */
  async function handleAddFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file, "hero");
      setImages((prev) => [...prev, url]);
    } catch (err) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploading(false);
      // reset input so same file can be re-selected
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  /* ─── Per-image helpers ────────────────────────────── */
  function remove(idx) {
    if (!window.confirm("Remove this image from the hero?")) return;
    setImages((prev) => prev.filter((_, i) => i !== idx));
  }

  function moveUp(idx) {
    if (idx === 0) return;
    setImages((prev) => {
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  }

  function moveDown(idx) {
    setImages((prev) => {
      if (idx === prev.length - 1) return prev;
      const next = [...prev];
      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
      return next;
    });
  }

  if (loading) return <div className="page-loader">Loading…</div>;

  return (
    <>
      {/* ── Header ── */}
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>
            🏠 Hero Section
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            Add, remove, or reorder the images shown in your hero / banner slider
          </p>
        </div>
        {success && <span className="pill pill-green">✓ Saved successfully!</span>}
      </div>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        {/* ── Image grid ── */}
        <div className="card">
          <div className="card-header" style={{ marginBottom: 16 }}>
            <div className="card-title">
              Hero Images
              <span className="pill pill-purple" style={{ fontSize: 11, marginLeft: 10 }}>
                {images.length} image{images.length !== 1 ? "s" : ""}
              </span>
            </div>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              First image = default / fallback
            </span>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: 16,
          }}>
            {/* Existing images */}
            {images.map((url, idx) => (
              <div
                key={idx}
                style={{
                  position: "relative",
                  borderRadius: 12,
                  overflow: "hidden",
                  border: idx === 0
                    ? "2px solid var(--accent)"
                    : "1px solid var(--border)",
                  background: "var(--bg-secondary)",
                }}
              >
                <img
                  src={url}
                  alt={`Hero ${idx + 1}`}
                  style={{ width: "100%", height: 160, objectFit: "cover", display: "block" }}
                />

                {/* Primary badge */}
                {idx === 0 && (
                  <span style={{
                    position: "absolute", top: 8, left: 8,
                    background: "var(--accent)", color: "#fff",
                    fontSize: 10, fontWeight: 700, borderRadius: 99,
                    padding: "2px 8px", letterSpacing: "0.05em",
                  }}>
                    PRIMARY
                  </span>
                )}

                {/* Action bar */}
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "8px 10px",
                  background: "var(--bg-card)",
                  borderTop: "1px solid var(--border)",
                }}>
                  <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>
                    #{idx + 1}
                  </span>
                  <div style={{ display: "flex", gap: 4 }}>
                    <ActionBtn onClick={() => moveUp(idx)} disabled={idx === 0} title="Move up">
                      <RiArrowUpLine size={14} />
                    </ActionBtn>
                    <ActionBtn onClick={() => moveDown(idx)} disabled={idx === images.length - 1} title="Move down">
                      <RiArrowDownLine size={14} />
                    </ActionBtn>
                    <ActionBtn onClick={() => remove(idx)} danger title="Remove">
                      <RiDeleteBinLine size={14} />
                    </ActionBtn>
                  </div>
                </div>
              </div>
            ))}

            {/* Add new slot */}
            <label style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: "center", gap: 10,
              height: 213, // matches card height (160 img + action bar)
              border: "2px dashed var(--border)", borderRadius: 12,
              cursor: uploading ? "not-allowed" : "pointer",
              background: "var(--bg-secondary)",
              transition: "border-color 0.2s",
              opacity: uploading ? 0.6 : 1,
            }}
              onMouseEnter={(e) => { if (!uploading) e.currentTarget.style.borderColor = "var(--accent)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
            >
              {uploading ? (
                <>
                  <RiUploadCloud2Line size={30} style={{ color: "var(--accent-light)" }} />
                  <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Uploading…</span>
                </>
              ) : (
                <>
                  <RiAddLine size={30} style={{ color: "var(--accent-light)" }} />
                  <span style={{ fontSize: 12, color: "var(--text-secondary)", textAlign: "center" }}>
                    Add Image<br />
                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>PNG, JPG, WEBP</span>
                  </span>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                disabled={uploading}
                onChange={handleAddFile}
              />
            </label>
          </div>

          {images.length === 0 && (
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 12 }}>
              No images yet — click the + tile above to add your first hero image.
            </p>
          )}
        </div>

        {/* ── Save / Reset ── */}
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn btn-primary" type="submit" disabled={saving || uploading}>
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

/* ── Small reusable icon button ──────────────────────── */
function ActionBtn({ children, onClick, disabled, danger, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        background: "none",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "4px 6px",
        cursor: disabled ? "default" : "pointer",
        color: disabled
          ? "var(--text-muted)"
          : danger
            ? "var(--danger)"
            : "var(--text-secondary)",
        opacity: disabled ? 0.35 : 1,
        display: "grid", placeItems: "center",
        transition: "background 0.15s, color 0.15s",
      }}
      onMouseEnter={(e) => {
        if (!disabled)
          e.currentTarget.style.background = danger
            ? "rgba(239,68,68,0.12)"
            : "var(--bg-hover)";
      }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
    >
      {children}
    </button>
  );
}
