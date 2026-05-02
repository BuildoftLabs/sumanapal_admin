import { useEffect } from "react";
import { RiCloseLine } from "react-icons/ri";

/**
 * Reusable Modal component.
 * Props: isOpen, onClose, title, children, size ("sm"|"md"|"lg"|"xl")
 */
export default function Modal({ isOpen, onClose, title, children, size = "md" }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  const widths = { sm: 420, md: 560, lg: 720, xl: 900 };

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: 18,
        width: "100%",
        maxWidth: widths[size],
        maxHeight: "90vh",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
        overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "18px 24px",
          borderBottom: "1px solid var(--border)",
          flexShrink: 0,
        }}>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 17, fontWeight: 700 }}>{title}</h2>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 8, border: "1px solid var(--border)",
              background: "var(--bg-secondary)", color: "var(--text-secondary)",
              cursor: "pointer", display: "grid", placeItems: "center",
            }}
          >
            <RiCloseLine size={16} />
          </button>
        </div>
        {/* Body */}
        <div style={{ overflowY: "auto", padding: "24px", flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
