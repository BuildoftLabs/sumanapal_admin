import { useState, useEffect } from "react";
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc,
} from "firebase/firestore";
import { db } from "../firebase";
import ImageUpload from "../components/ImageUpload";
import Modal from "../components/Modal";
import RichBlockEditor from "../components/RichBlockEditor";
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiTimeLine } from "react-icons/ri";

const EMPTY = {
  image: "",
  headline: "",
  badge: "",
  description: "",          // short plain-text
  descriptionBlocks: [],    // rich blocks
  isActive: true,
  order: 0,
  // Timer fields
  timerEnabled: false,
  timerTarget: "",          // ISO datetime string
  // Testimonial / What client say
  clientSayEnabled: false,
  clientSayStars: 5,
  clientSayText: "",
  clientSayName: "",
  clientSayAge: "",
  clientSayGender: "Female",
  // Terms and condition
  termsEnabled: false,
  termsText: "",
};

function mkBlock() {
  return { id: Math.random().toString(36).slice(2, 9), heading: "", html: "" };
}

/** Format a datetime-local string nicely for display */
function fmtTimer(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch { return iso; }
}

/** Convert ISO/datetime-local to datetime-local input value */
function toInputVal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  // datetime-local needs "YYYY-MM-DDTHH:mm"
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function Offers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(collection(db, "offers"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setItems(data);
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
    const payload = {
      ...form,
      order: Number(form.order),
      isActive: Boolean(form.isActive),
      timerEnabled: Boolean(form.timerEnabled),
      // Store as ISO string; clear if timer is off
      timerTarget: form.timerEnabled ? new Date(form.timerTarget).toISOString() : "",
      clientSayEnabled: Boolean(form.clientSayEnabled),
      clientSayStars: Number(form.clientSayStars),
      termsEnabled: Boolean(form.termsEnabled),
      updatedAt: new Date().toISOString(),
    };
    if (editing) await updateDoc(doc(db, "offers", editing), payload);
    else await addDoc(collection(db, "offers"), { ...payload, createdAt: new Date().toISOString() });
    setSaving(false);
    setModal(false);
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this offer?")) return;
    await deleteDoc(doc(db, "offers", id));
    load();
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>💎 Offers</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{items.length} offer(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add Offer</button>
      </div>

      {loading ? <div className="page-loader">Loading…</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {items.length === 0 && (
            <div className="card" style={{ gridColumn: "1/-1", textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
              No offers yet.
            </div>
          )}
          {items.map((item) => (
            <div key={item.id} className="card" style={{ gap: 12, padding: 0, overflow: "hidden", opacity: item.isActive ? 1 : 0.5 }}>
              {item.image
                ? <img src={item.image} alt={item.headline} style={{ width: "100%", height: 180, objectFit: "cover" }} />
                : <div style={{ height: 60, background: "linear-gradient(135deg,rgba(245,158,11,.2),rgba(124,58,237,.15))" }} />}
              <div style={{ padding: "0 16px 16px" }}>
                <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                  {item.badge && <span className="pill pill-amber">{item.badge}</span>}
                  <span className={`pill ${item.isActive ? "pill-green" : "pill-red"}`}>
                    {item.isActive ? "Active" : "Inactive"}
                  </span>
                  {item.timerEnabled && item.timerTarget && (
                    <span className="pill pill-purple" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <RiTimeLine size={11} /> Ends {fmtTimer(item.timerTarget)}
                    </span>
                  )}
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>{item.headline}</h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 8 }}>
                  {item.description}
                </p>
                {item.descriptionBlocks?.length > 0 && (
                  <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10 }}>
                    {item.descriptionBlocks.length} content block{item.descriptionBlocks.length !== 1 ? "s" : ""}
                  </p>
                )}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                  {item.clientSayEnabled && <span className="pill pill-blue">Testimonial</span>}
                  {item.termsEnabled && <span className="pill pill-purple">T&amp;C Included</span>}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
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
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Edit Offer" : "Add Offer"} size="xl">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <ImageUpload value={form.image} onChange={(url) => set("image", url)} folder="offers" label="Offer Image / Banner" />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Badge / Label</label>
              <input className="form-input" placeholder="e.g. 🔥 Limited Time" value={form.badge} onChange={(e) => set("badge", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Display Order</label>
              <input className="form-input" type="number" value={form.order} onChange={(e) => set("order", e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Headline *</label>
            <input className="form-input" placeholder="e.g. 3-Month Transformation Package" value={form.headline} onChange={(e) => set("headline", e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Short Summary (plain text) *</label>
            <textarea
              className="form-input" rows={2}
              placeholder="Brief overview shown on the card…"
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

          {/* ── Countdown Timer ── */}
          <div className="card" style={{ padding: 16, gap: 14, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {/* Toggle switch */}
              <button
                type="button"
                onClick={() => set("timerEnabled", !form.timerEnabled)}
                style={{
                  width: 42, height: 24, borderRadius: 99, border: "none", cursor: "pointer",
                  background: form.timerEnabled ? "var(--accent)" : "var(--border)",
                  position: "relative", transition: "background 0.2s", flexShrink: 0,
                }}
              >
                <span style={{
                  position: "absolute", top: 3,
                  left: form.timerEnabled ? 21 : 3,
                  width: 18, height: 18, borderRadius: "50%",
                  background: "#fff", transition: "left 0.2s",
                }} />
              </button>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                  <RiTimeLine style={{ verticalAlign: "middle", marginRight: 6 }} />
                  Countdown Timer
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                  Show a live countdown on this offer card
                </div>
              </div>
            </div>

            {form.timerEnabled && (
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Countdown ends on *</label>
                <input
                  className="form-input"
                  type="datetime-local"
                  value={toInputVal(form.timerTarget)}
                  onChange={(e) => set("timerTarget", e.target.value)}
                  required={form.timerEnabled}
                  min={new Date().toISOString().slice(0, 16)}
                />
                {form.timerTarget && (
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>
                    ⏳ Countdown ends: <strong>{fmtTimer(form.timerTarget)}</strong>
                  </p>
                )}
              </div>
            )}
          </div>
          {/* ── What Client Say (Testimonial) ── */}
          <div className="card" style={{ padding: 16, gap: 14, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                type="button"
                onClick={() => set("clientSayEnabled", !form.clientSayEnabled)}
                style={{
                  width: 42, height: 24, borderRadius: 99, border: "none", cursor: "pointer",
                  background: form.clientSayEnabled ? "var(--accent)" : "var(--border)",
                  position: "relative", transition: "background 0.2s", flexShrink: 0,
                }}
              >
                <span style={{
                  position: "absolute", top: 3,
                  left: form.clientSayEnabled ? 21 : 3,
                  width: 18, height: 18, borderRadius: "50%",
                  background: "#fff", transition: "left 0.2s",
                }} />
              </button>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                  🗣️ What Client Say
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                  Include a testimonial section on this offer
                </div>
              </div>
            </div>

            {form.clientSayEnabled && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Client Name</label>
                    <input className="form-input" value={form.clientSayName} onChange={(e) => set("clientSayName", e.target.value)} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Stars (1-5)</label>
                    <input className="form-input" type="number" min="1" max="5" value={form.clientSayStars} onChange={(e) => set("clientSayStars", e.target.value)} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Age</label>
                    <input className="form-input" value={form.clientSayAge} onChange={(e) => set("clientSayAge", e.target.value)} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Gender</label>
                    <select className="form-input" value={form.clientSayGender} onChange={(e) => set("clientSayGender", e.target.value)}>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Testimonial Text</label>
                  <textarea className="form-input" rows={3} value={form.clientSayText} onChange={(e) => set("clientSayText", e.target.value)} />
                </div>
              </div>
            )}
          </div>

          {/* ── Terms and Conditions ── */}
          <div className="card" style={{ padding: 16, gap: 14, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                type="button"
                onClick={() => set("termsEnabled", !form.termsEnabled)}
                style={{
                  width: 42, height: 24, borderRadius: 99, border: "none", cursor: "pointer",
                  background: form.termsEnabled ? "var(--accent)" : "var(--border)",
                  position: "relative", transition: "background 0.2s", flexShrink: 0,
                }}
              >
                <span style={{
                  position: "absolute", top: 3,
                  left: form.termsEnabled ? 21 : 3,
                  width: 18, height: 18, borderRadius: "50%",
                  background: "#fff", transition: "left 0.2s",
                }} />
              </button>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                  📜 Terms &amp; Conditions
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                  Include terms and conditions for this offer
                </div>
              </div>
            </div>

            {form.termsEnabled && (
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Terms Text</label>
                <textarea className="form-input" rows={4} value={form.termsText} onChange={(e) => set("termsText", e.target.value)} />
              </div>
            )}
          </div>

          {/* Active toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="checkbox" id="isActive"
              checked={form.isActive}
              onChange={(e) => set("isActive", e.target.checked)}
              style={{ width: 16, height: 16, cursor: "pointer" }}
            />
            <label htmlFor="isActive" className="form-label" style={{ margin: 0, cursor: "pointer" }}>
              Show on website
            </label>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : editing ? "Update Offer" : "Add Offer"}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
