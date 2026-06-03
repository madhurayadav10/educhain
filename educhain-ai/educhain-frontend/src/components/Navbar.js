import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar({ role, user, logout }) {
  const nav = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    nav("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => nav(`/${role}/dashboard`)}>
        <span>🔗</span> EduChain
      </div>

      <div className="navbar-links">
        {role === "student" && (
          <>
            <button
              className={`nav-link ${isActive("/student/dashboard") ? "active" : ""}`}
              onClick={() => nav("/student/dashboard")}
            >
              Dashboard
            </button>
            <button
              className={`nav-link ${isActive("/student/upload") ? "active" : ""}`}
              onClick={() => nav("/student/upload")}
            >
              Upload
            </button>
            <button
              className={`nav-link ${isActive("/student/certificates") ? "active" : ""}`}
              onClick={() => nav("/student/certificates")}
            >
              Certificates
            </button>
            <button
              className={`nav-link ${isActive("/student/performance") ? "active" : ""}`}
              onClick={() => nav("/student/performance")}
            >
              Performance
            </button>
            <button
              className={`nav-link ${isActive("/student/recommendations") ? "active" : ""}`}
              onClick={() => nav("/student/recommendations")}
            >
              Recommendations
            </button>
          </>
        )}

        {role === "institute" && (
          <>
            <button
              className={`nav-link ${isActive("/institute/dashboard") ? "active" : ""}`}
              onClick={() => nav("/institute/dashboard")}
            >
              Dashboard
            </button>
            <button
              className={`nav-link ${isActive("/institute/students") ? "active" : ""}`}
              onClick={() => nav("/institute/students")}
            >
              Students
            </button>
            <button
              className={`nav-link ${isActive("/institute/verify") ? "active" : ""}`}
              onClick={() => nav("/institute/verify")}
            >
              Verify
            </button>
            <button
              className={`nav-link ${isActive("/institute/share") ? "active" : ""}`}
              onClick={() => nav("/institute/share")}
            >
              Share
            </button>
            <button
              className={`nav-link ${isActive("/institute/analytics") ? "active" : ""}`}
              onClick={() => nav("/institute/analytics")}
            >
              Analytics
            </button>
            <button
              className={`nav-link ${isActive("/institute/blockchain") ? "active" : ""}`}
              onClick={() => nav("/institute/blockchain")}
            >
              Blockchain
            </button>
            <button
              className={`nav-link ${isActive("/institute/verification") ? "active" : ""}`}
              onClick={() => nav("/institute/verification")}
            >
              Verification
            </button>
          </>
        )}

        {role === "admin" && (
          <>
            <button
              className={`nav-link ${isActive("/admin/dashboard") ? "active" : ""}`}
              onClick={() => nav("/admin/dashboard")}
            >
              Dashboard
            </button>
            <button
              className={`nav-link ${isActive("/admin/manage") ? "active" : ""}`}
              onClick={() => nav("/admin/manage")}
            >
              Manage
            </button>
            <button
              className={`nav-link ${isActive("/admin/logs") ? "active" : ""}`}
              onClick={() => nav("/admin/logs")}
            >
              Logs
            </button>
          </>
        )}

        {user && (
          <button className="nav-logout" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}

