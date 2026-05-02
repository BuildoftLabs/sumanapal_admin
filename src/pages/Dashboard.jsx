import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  RiShoppingBagLine, RiUserLine, RiEyeLine, RiMoneyDollarCircleLine,
  RiArrowUpLine, RiArrowDownLine, RiAddLine,
  RiFileTextLine, RiImageLine, RiMessage2Line, RiSettingsLine,
} from "react-icons/ri";
import { Link } from "react-router-dom";

const visitData = [
  { day: "Mon", visits: 420 },
  { day: "Tue", visits: 680 },
  { day: "Wed", visits: 540 },
  { day: "Thu", visits: 890 },
  { day: "Fri", visits: 750 },
  { day: "Sat", visits: 1100 },
  { day: "Sun", visits: 960 },
];

const trafficData = [
  { name: "Organic", value: 45 },
  { name: "Direct", value: 25 },
  { name: "Social", value: 20 },
  { name: "Referral", value: 10 },
];

const PIE_COLORS = ["#7c3aed", "#06b6d4", "#10b981", "#f59e0b"];

const stats = [
  {
    label: "Total Orders",
    value: "1,284",
    change: "+18%",
    up: true,
    icon: <RiShoppingBagLine />,
    iconBg: "rgba(124,58,237,0.15)",
    iconColor: "#9d5cf6",
  },
  {
    label: "Total Users",
    value: "3,920",
    change: "+12%",
    up: true,
    icon: <RiUserLine />,
    iconBg: "rgba(6,182,212,0.15)",
    iconColor: "#06b6d4",
  },
  {
    label: "Page Views",
    value: "58.4K",
    change: "+7%",
    up: true,
    icon: <RiEyeLine />,
    iconBg: "rgba(16,185,129,0.15)",
    iconColor: "#10b981",
  },
  {
    label: "Revenue",
    value: "₹2.1L",
    change: "-3%",
    up: false,
    icon: <RiMoneyDollarCircleLine />,
    iconBg: "rgba(245,158,11,0.15)",
    iconColor: "#f59e0b",
  },
];

const recentActivity = [
  { color: "#7c3aed", text: <><strong>New order</strong> received from Riya Sharma — ₹4,200</>, time: "2 min ago" },
  { color: "#06b6d4", text: <><strong>Blog published:</strong> "Top 5 Design Tips for 2025"</>, time: "14 min ago" },
  { color: "#10b981", text: <><strong>User registered:</strong> amit.k@gmail.com</>, time: "1 hr ago" },
  { color: "#f59e0b", text: <><strong>New message</strong> from contact form</>, time: "2 hr ago" },
  { color: "#7c3aed", text: <><strong>Gallery updated</strong> — 6 new photos added</>, time: "5 hr ago" },
];

const quickActions = [
  { to: "/products", icon: <RiAddLine />, label: "Add Product", bg: "rgba(124,58,237,0.15)", color: "#9d5cf6" },
  { to: "/blogs", icon: <RiFileTextLine />, label: "New Blog", bg: "rgba(6,182,212,0.15)", color: "#06b6d4" },
  { to: "/gallery", icon: <RiImageLine />, label: "Upload Image", bg: "rgba(16,185,129,0.15)", color: "#10b981" },
  { to: "/messages", icon: <RiMessage2Line />, label: "View Messages", bg: "rgba(245,158,11,0.15)", color: "#f59e0b" },
  { to: "/users", icon: <RiUserLine />, label: "Manage Users", bg: "rgba(124,58,237,0.15)", color: "#9d5cf6" },
  { to: "/settings", icon: <RiSettingsLine />, label: "Settings", bg: "rgba(6,182,212,0.15)", color: "#06b6d4" },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: 10,
        padding: "10px 16px",
        fontSize: 13,
      }}>
        <p style={{ color: "var(--text-muted)", marginBottom: 4 }}>{label}</p>
        <p style={{ color: "#9d5cf6", fontWeight: 700 }}>{payload[0].value} visits</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <>
      {/* Greeting */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 800, marginBottom: 4 }}>
            {greeting} 👋
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Here's what's happening with your website today.
          </p>
        </div>
        <span className="pill pill-purple" style={{ fontSize: 13, padding: "6px 16px" }}>
          {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </span>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-top">
              <div className="stat-icon" style={{ background: s.iconBg, color: s.iconColor }}>
                {s.icon}
              </div>
              <span className={`stat-change ${s.up ? "up" : "down"}`}>
                {s.up ? <RiArrowUpLine /> : <RiArrowDownLine />}
                {s.change}
              </span>
            </div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <div className="section-heading" style={{ marginBottom: 12 }}>
          <h2>Quick Actions</h2>
        </div>
        <div className="quick-actions">
          {quickActions.map((qa) => (
            <Link to={qa.to} className="quick-action-btn" key={qa.label}>
              <div className="qa-icon" style={{ background: qa.bg, color: qa.color }}>
                {qa.icon}
              </div>
              {qa.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="charts-row">
        {/* Area Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Weekly Visitors</div>
              <div className="card-sub">Last 7 days overview</div>
            </div>
            <span className="pill pill-purple">This Week</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={visitData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="visitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="visits" stroke="#7c3aed" strokeWidth={2.5} fill="url(#visitGrad)" dot={{ fill: "#7c3aed", r: 4 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Traffic Sources</div>
              <div className="card-sub">Where visitors come from</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={trafficData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                {trafficData.map((entry, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Legend
                formatter={(value) => <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{value}</span>}
              />
              <Tooltip
                contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 13 }}
                labelStyle={{ color: "var(--text-primary)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Recent Activity</div>
            <div className="card-sub">Latest actions on your website</div>
          </div>
          <button className="btn btn-ghost">View All</button>
        </div>
        <div className="activity-list">
          {recentActivity.map((a, i) => (
            <div className="activity-item" key={i}>
              <div className="activity-dot" style={{ background: a.color }} />
              <div>
                <div className="activity-text">{a.text}</div>
                <div className="activity-time">{a.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
