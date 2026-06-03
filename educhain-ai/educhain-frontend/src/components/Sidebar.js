import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ role }) {
  const nav = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    nav("/");
  };

  const studentLinks = [
    { path: "/student/dashboard", label: "Dashboard", icon: "🏠" },
    { path: "/student/upload", label: "Upload", icon: "📤" },
    { path: "/student/certificates", label: "Certificates", icon: "📜" },
    { path: "/student/performance", label: "AI Performance", icon: "🤖" },
    { path: "/student/recommendations", label: "Recommendations", icon: "🎯" },
    { path: "/student/profile", label: "Profile", icon: "⚙️" },
  ];

  const instituteLinks = [
    { path: "/institute/dashboard", label: "Dashboard", icon: "🏠" },
    { path: "/institute/students", label: "Students", icon: "📝" },
    { path: "/institute/verify", label: "Verify", icon: "🔍" },
    { path: "/institute/share", label: "Share", icon: "📤" },
    { path: "/institute/analytics", label: "Analytics", icon: "📊" },
    { path: "/institute/blockchain", label: "Blockchain", icon: "🔗" },
    { path: "/institute/verification", label: "Record Verification", icon: "🔐" },
  ];

  const adminLinks = [
    { path: "/admin/dashboard", label: "Dashboard", icon: "🏠" },
    { path: "/admin/manage", label: "Manage Staff", icon: "👥" },
    { path: "/admin/logs", label: "Blockchain Logs", icon: "📋" },
    { path: "/admin/settings", label: "Settings", icon: "⚙️" },
  ];

  const links =
    role === "student" ? studentLinks : role === "institute" ? instituteLinks : adminLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand" onClick={() => nav(`/${role}/dashboard`)}>
        <span>🔗</span> EduChain
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <button
            key={link.path}
            className={`sidebar-link ${isActive(link.path) ? "active" : ""}`}
            onClick={() => nav(link.path)}
          >
            <span className="sidebar-icon">{link.icon}</span>
            <span className="sidebar-label">{link.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-link sidebar-logout" onClick={handleLogout}>
          <span className="sidebar-icon">🚪</span>
          <span className="sidebar-label">Logout</span>
        </button>
      </div>
    </aside>
  );
}

