import { useState, useEffect } from "react";
import { collection, getDocs, orderBy, query, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import Modal from "../components/Modal";
import { RiEyeLine, RiFilterLine } from "react-icons/ri";

// Form source labels — update these to match your actual form IDs
const FORM_SOURCES = ["Contact Form", "Transformation Form", "Leads Form", "Plan Inquiry"];

const STATUS_OPTIONS = ["New", "Contacted", "In Progress", "Converted", "Closed"];
const STATUS_COLORS = {
  New: "pill-cyan", Contacted: "pill-amber", "In Progress": "pill-purple",
  Converted: "pill-green", Closed: "pill-red",
};

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");

  async function load() {
    const snap = await getDocs(collection(db, "leads"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    setLeads(data);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function updateStatus(id, status) {
    await updateDoc(doc(db, "leads", id), { status, updatedAt: new Date().toISOString() });
    setLeads((prev) => prev.map((l) => l.id === id ? { ...l, status } : l));
    if (selected?.id === id) setSelected((s) => ({ ...s, status }));
  }

  const filtered = leads.filter((l) => {
    const statusOk = filter === "All" || l.status === filter;
    const sourceOk = sourceFilter === "All" || l.formSource === sourceFilter;
    return statusOk && sourceOk;
  });

  const fieldLabels = {
    name: "Name", email: "Email", phone: "Phone", message: "Message",
    plan: "Plan Interested", formSource: "Form Source", goal: "Goal",
    age: "Age", gender: "Gender", currentWeight: "Current Weight",
    targetWeight: "Target Weight", medicalConditions: "Medical Conditions",
    status: "Status", createdAt: "Submitted At",
  };

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>📬 Leads</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{leads.length} total lead(s)</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <select className="form-input" style={{ width: "auto", padding: "8px 14px", fontSize: 13 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="form-input" style={{ width: "auto", padding: "8px 14px", fontSize: 13 }} value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
            <option value="All">All Forms</option>
            {FORM_SOURCES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {STATUS_OPTIONS.map((s) => (
          <div key={s} className="card" style={{ padding: "12px 20px", flexDirection: "row", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22, fontWeight: 800 }}>{leads.filter((l) => l.status === s).length}</span>
            <span className={`pill ${STATUS_COLORS[s]}`}>{s}</span>
          </div>
        ))}
      </div>

      {loading ? <div className="page-loader">Loading…</div> : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
                {["Name", "Phone", "Email", "Form Source", "Plan", "Status", "Date", ""].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "var(--text-muted)", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>No leads found.</td></tr>
              )}
              {filtered.map((lead) => (
                <tr key={lead.id} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.15s" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg-card-hover)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 16px", fontWeight: 600, fontSize: 14 }}>{lead.name ?? "—"}</td>
                  <td style={{ padding: "12px 16px", fontSize: 13 }}>{lead.phone ?? "—"}</td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{lead.email ?? "—"}</td>
                  <td style={{ padding: "12px 16px" }}><span className="pill pill-purple">{lead.formSource ?? "Unknown"}</span></td>
                  <td style={{ padding: "12px 16px", fontSize: 13 }}>{lead.plan ?? "—"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <select
                      className={`pill ${STATUS_COLORS[lead.status ?? "New"]}`}
                      value={lead.status ?? "New"}
                      onChange={(e) => updateStatus(lead.id, e.target.value)}
                      style={{ border: "none", background: "transparent", cursor: "pointer", fontWeight: 600, fontSize: 11 }}
                    >
                      {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--text-muted)" }}>
                    {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString("en-IN") : "—"}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <button className="btn btn-ghost" style={{ padding: "6px 12px" }} onClick={() => setSelected(lead)}>
                      <RiEyeLine /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Lead: ${selected?.name ?? ""}`} size="lg">
        {selected && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
              <span className={`pill ${STATUS_COLORS[selected.status ?? "New"]}`}>{selected.status ?? "New"}</span>
              <span className="pill pill-purple">{selected.formSource ?? "Unknown Form"}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {Object.entries(fieldLabels).map(([key, label]) => selected[key] ? (
                <div key={key} style={{ background: "var(--bg-secondary)", borderRadius: 10, padding: "12px 16px" }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
                  <div style={{ fontSize: 14, color: "var(--text-primary)", fontWeight: 500 }}>{String(selected[key])}</div>
                </div>
              ) : null)}
            </div>
            <div style={{ marginTop: 8 }}>
              <label className="form-label">Update Status</label>
              <select className="form-input" style={{ marginTop: 6 }} value={selected.status ?? "New"} onChange={(e) => updateStatus(selected.id, e.target.value)}>
                {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
