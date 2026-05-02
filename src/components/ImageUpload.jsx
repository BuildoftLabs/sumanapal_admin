import { useState } from "react";
import { uploadToCloudinary } from "../utils/cloudinary";
import { RiUploadCloud2Line, RiCloseLine } from "react-icons/ri";

/**
 * Reusable image upload component.
 * Props:
 *  - value: current image URL (string)
 *  - onChange: called with the new Cloudinary URL
 *  - folder: Cloudinary folder name
 *  - label: optional label string
 */
export default function ImageUpload({ value, onChange, folder = "general", label = "Image" }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(value || "");

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    // Local preview
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file, folder);
      setPreview(url);
      onChange(url);
    } catch (err) {
      setError(err.message);
      setPreview(value || "");
    } finally {
      setUploading(false);
    }
  }

  function handleRemove() {
    setPreview("");
    onChange("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span className="form-label">{label}</span>
      {preview ? (
        <div style={{ position: "relative", display: "inline-block", maxWidth: 260 }}>
          <img
            src={preview}
            alt="preview"
            style={{ width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 10, border: "1px solid var(--border)" }}
          />
          {!uploading && (
            <button
              type="button"
              onClick={handleRemove}
              style={{
                position: "absolute", top: 6, right: 6,
                width: 26, height: 26, borderRadius: "50%",
                background: "rgba(239,68,68,0.85)", border: "none",
                color: "#fff", cursor: "pointer", display: "grid", placeItems: "center",
              }}
            >
              <RiCloseLine size={14} />
            </button>
          )}
          {uploading && (
            <div style={{
              position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)",
              borderRadius: 10, display: "grid", placeItems: "center",
              fontSize: 13, color: "#fff", fontWeight: 600,
            }}>
              Uploading...
            </div>
          )}
        </div>
      ) : (
        <label style={{
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
          padding: "28px 20px", border: "2px dashed var(--border)", borderRadius: 10,
          cursor: "pointer", transition: "border-color 0.2s",
          background: "var(--bg-secondary)", maxWidth: 260,
        }}
          onDragOver={(e) => e.preventDefault()}
        >
          <RiUploadCloud2Line size={28} style={{ color: "var(--accent-light)" }} />
          <span style={{ fontSize: 13, color: "var(--text-secondary)", textAlign: "center" }}>
            Click to upload<br /><span style={{ color: "var(--text-muted)", fontSize: 11 }}>PNG, JPG, WEBP up to 10MB</span>
          </span>
          <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile} />
        </label>
      )}
      {error && <p style={{ color: "var(--danger)", fontSize: 12 }}>{error}</p>}
    </div>
  );
}
