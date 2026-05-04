import { useRef } from "react";
import {
  RiAddLine, RiDeleteBinLine, RiArrowUpLine, RiArrowDownLine,
  RiBold, RiUnderline, RiListUnordered, RiFontColor,
} from "react-icons/ri";

/* ─────────────────────────────────────────────────────────────
   RichBlockEditor
   Props:
     blocks  – array of { id, heading, html }
     onChange – (newBlocks) => void
   ───────────────────────────────────────────────────────────── */

const COLORS = [
  { label: "Default",  value: "inherit" },
  { label: "Accent",   value: "#6366f1" },
  { label: "Red",      value: "#ef4444" },
  { label: "Green",    value: "#10b981" },
  { label: "Amber",    value: "#f59e0b" },
  { label: "Cyan",     value: "#06b6d4" },
  { label: "Pink",     value: "#ec4899" },
  { label: "Muted",    value: "#94a3b8" },
];

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function Toolbar({ onCmd, onColor }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap",
      padding: "6px 10px",
      background: "var(--bg-secondary)",
      borderBottom: "1px solid var(--border)",
      borderRadius: "8px 8px 0 0",
    }}>
      <ToolBtn title="Bold (Ctrl+B)" onClick={() => onCmd("bold")}>
        <RiBold size={14} />
      </ToolBtn>
      <ToolBtn title="Underline (Ctrl+U)" onClick={() => onCmd("underline")}>
        <RiUnderline size={14} />
      </ToolBtn>
      <ToolBtn title="Bullet list" onClick={() => onCmd("insertUnorderedList")}>
        <RiListUnordered size={14} />
      </ToolBtn>

      {/* Color picker */}
      <div style={{ position: "relative", display: "inline-flex" }}>
        <ToolBtn title="Text color">
          <RiFontColor size={14} />
          <span style={{ fontSize: 9, marginLeft: 2 }}>▾</span>
        </ToolBtn>
        <select
          style={{
            position: "absolute", inset: 0, opacity: 0,
            cursor: "pointer", width: "100%",
          }}
          onChange={(e) => onColor(e.target.value)}
          defaultValue=""
        >
          <option value="" disabled>Color…</option>
          {COLORS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <div style={{ width: 1, height: 18, background: "var(--border)", margin: "0 4px" }} />

      {/* Color swatches */}
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        {COLORS.slice(1).map((c) => (
          <button
            key={c.value}
            type="button"
            title={c.label}
            onClick={() => onColor(c.value)}
            style={{
              width: 14, height: 14, borderRadius: "50%",
              background: c.value, border: "1px solid rgba(255,255,255,0.2)",
              cursor: "pointer", flexShrink: 0,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function ToolBtn({ children, onClick, title }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault(); // keep focus in editor
        onClick?.();
      }}
      style={{
        display: "inline-flex", alignItems: "center",
        gap: 2, padding: "4px 8px",
        background: "none", border: "1px solid var(--border)",
        borderRadius: 6, cursor: "pointer",
        color: "var(--text-secondary)", fontSize: 12,
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg-hover)"}
      onMouseLeave={(e) => e.currentTarget.style.background = "none"}
    >
      {children}
    </button>
  );
}

/* Single block */
function Block({ block, idx, total, onChange, onRemove, onMove }) {
  const editorRef = useRef(null);

  function execCmd(cmd, value = null) {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
  }

  function applyColor(color) {
    editorRef.current?.focus();
    document.execCommand("foreColor", false, color);
  }

  function handleInput() {
    onChange(block.id, "html", editorRef.current.innerHTML);
  }

  return (
    <div style={{
      border: "1px solid var(--border)",
      borderRadius: 10, overflow: "hidden",
      background: "var(--bg-card)",
    }}>
      {/* Block header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 14px",
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border)",
      }}>
        <span style={{
          fontSize: 11, fontWeight: 700, color: "var(--accent-light)",
          textTransform: "uppercase", letterSpacing: "0.08em", minWidth: 20,
        }}>
          #{idx + 1}
        </span>
        <input
          className="form-input"
          style={{ flex: 1, padding: "6px 10px", fontSize: 13, fontWeight: 600 }}
          placeholder="Block heading (e.g. What's Included)"
          value={block.heading}
          onChange={(e) => onChange(block.id, "heading", e.target.value)}
        />
        <div style={{ display: "flex", gap: 4 }}>
          <MiniBtn onClick={() => onMove(idx, -1)} disabled={idx === 0} title="Move up">
            <RiArrowUpLine size={13} />
          </MiniBtn>
          <MiniBtn onClick={() => onMove(idx, 1)} disabled={idx === total - 1} title="Move down">
            <RiArrowDownLine size={13} />
          </MiniBtn>
          <MiniBtn onClick={() => onRemove(block.id)} danger title="Remove block">
            <RiDeleteBinLine size={13} />
          </MiniBtn>
        </div>
      </div>

      {/* Toolbar */}
      <Toolbar onCmd={execCmd} onColor={applyColor} />

      {/* Rich text area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        dangerouslySetInnerHTML={{ __html: block.html }}
        style={{
          minHeight: 100,
          padding: "12px 14px",
          fontSize: 13,
          lineHeight: 1.7,
          color: "var(--text-primary)",
          outline: "none",
          background: "var(--bg-card)",
        }}
        onFocus={(e) => e.currentTarget.style.outline = "none"}
      />
    </div>
  );
}

function MiniBtn({ children, onClick, disabled, danger, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        background: "none", border: "1px solid var(--border)",
        borderRadius: 6, padding: "4px 6px", cursor: disabled ? "default" : "pointer",
        color: disabled ? "var(--text-muted)" : danger ? "var(--danger)" : "var(--text-secondary)",
        opacity: disabled ? 0.35 : 1,
        display: "grid", placeItems: "center",
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = danger ? "rgba(239,68,68,0.1)" : "var(--bg-hover)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
    >
      {children}
    </button>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export default function RichBlockEditor({ blocks = [], onChange }) {
  function updateBlock(id, field, value) {
    onChange(blocks.map((b) => b.id === id ? { ...b, [field]: value } : b));
  }

  function addBlock() {
    onChange([...blocks, { id: uid(), heading: "", html: "" }]);
  }

  function removeBlock(id) {
    if (blocks.length === 1) {
      if (!window.confirm("Remove the only block?")) return;
    }
    onChange(blocks.filter((b) => b.id !== id));
  }

  function moveBlock(idx, dir) {
    const next = [...blocks];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {blocks.map((block, idx) => (
        <Block
          key={block.id}
          block={block}
          idx={idx}
          total={blocks.length}
          onChange={updateBlock}
          onRemove={removeBlock}
          onMove={moveBlock}
        />
      ))}

      <button
        type="button"
        className="btn btn-ghost"
        style={{ alignSelf: "flex-start", gap: 8, fontSize: 13 }}
        onClick={addBlock}
      >
        <RiAddLine /> Add Content Block
      </button>
    </div>
  );
}
