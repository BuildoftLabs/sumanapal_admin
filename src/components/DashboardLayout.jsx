import { useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  RiDashboardLine, RiStarLine, RiFileTextLine,
  RiArrowLeftSLine, RiArrowRightSLine,
  RiSearchLine, RiBellLine, RiUserLine,
  RiLogoutBoxLine, RiHome3Line, RiServiceLine,
  RiExchangeLine, RiQuestionLine, RiNewspaperLine,
  RiVipDiamondLine, RiPriceTag3Line, RiMessage2Line,
} from "react-icons/ri";
import { TbTicket } from "react-icons/tb";

const navItems = [
  {
    label: "OVERVIEW",
    items: [
      { to: "/leads", icon: <RiMessage2Line />, label: "Leads", badge: "New" },
    ],
  },
  {
    label: "WEBSITE SECTIONS",
    items: [
      { to: "/hero", icon: <RiHome3Line />, label: "Hero Section" },
      { to: "/about", icon: <RiUserLine />, label: "About Me" },
      { to: "/services", icon: <RiServiceLine />, label: "Services" },
      { to: "/reviews", icon: <RiStarLine />, label: "Reviews" },
      { to: "/transformations", icon: <RiExchangeLine />, label: "Transformations" },
      { to: "/offers", icon: <RiVipDiamondLine />, label: "Offers" },
      { to: "/blogs", icon: <RiNewspaperLine />, label: "Blogs" },
      { to: "/faqs", icon: <RiQuestionLine />, label: "FAQs" },
      { to: "/ticker", icon: <TbTicket />, label: "Ticker Tape" },
    ],
  },
  {
    label: "SETTINGS",
    items: [
      { to: "/categories", icon: <RiPriceTag3Line />, label: "Categories" },
    ],
  },
];

const pageTitles = {
  "/leads": "Leads", "/hero": "Hero Section", "/about": "About Me", "/services": "Services",
  "/reviews": "Reviews", "/transformations": "Transformations",
  "/faqs": "FAQs", "/blogs": "Blogs",
  "/offers": "Offers", "/ticker": "Ticker Tape", "/categories": "Category Manager",
};

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initials = currentUser?.email?.[0]?.toUpperCase() ?? "A";

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="admin-layout">
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">✦</div>
          {!collapsed && <span className="logo-text">Sumana Pal</span>}
          <button
            className="toggle-btn"
            onClick={() => setCollapsed(!collapsed)}
            style={{ position: "relative", top: "unset", right: "unset", marginLeft: "auto" }}
          >
            {collapsed ? <RiArrowRightSLine /> : <RiArrowLeftSLine />}
          </button>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((section) => (
            <div key={section.label}>
              <div className="nav-section-label">{section.label}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge && <span className="sidebar-badge">{item.badge}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button
            className="nav-item"
            onClick={handleLogout}
            style={{ width: "100%", background: "none", border: "none", cursor: "pointer" }}
          >
            <RiLogoutBoxLine />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            Admin Panel
            <span>/ {pageTitles[location.pathname] ?? "Page"}</span>
          </div>
          <div className="search-bar">
            <RiSearchLine size={15} />
            <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="topbar-actions">
            <button className="icon-btn"><RiBellLine /><span className="dot" /></button>
            <button className="icon-btn"><RiUserLine /></button>
            <button className="avatar-btn">{initials}</button>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
