const sectionIcons = {
  Products: "📦",
  Orders: "🛒",
  Users: "👥",
  Blogs: "📝",
  Gallery: "🖼️",
  Messages: "💬",
  Settings: "⚙️",
};

export default function ComingSoon({ section }) {
  return (
    <div className="coming-soon-page">
      <div className="coming-soon-icon">
        {sectionIcons[section] ?? "🔧"}
      </div>
      <h2>{section}</h2>
      <p>
        This section is ready to be built! Tell the developer what you want
        here and it will be set up for you.
      </p>
      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <span className="pill pill-purple">Firebase Ready</span>
        <span className="pill pill-cyan">React Ready</span>
        <span className="pill pill-green">Coming Soon</span>
      </div>
    </div>
  );
}
