import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function RoleSelection() {
  const nav = useNavigate();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="role-page">
      <div
        className="role-container"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(20px)",
          transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <h1 className="role-title">EduChain</h1>
        <p className="role-subtitle">Secure Blockchain-Based Student Record System</p>

        <div className="role-grid">
          <div className="role-btn" onClick={() => nav("/login/student")}>
            <div className="icon">🎓</div>
            <span>Student</span>
          </div>

          <div className="role-btn" onClick={() => nav("/login/institute")}>
            <div className="icon">🏫</div>
            <span>Institute</span>
          </div>

          <div className="role-btn" onClick={() => nav("/login/admin")}>
            <div className="icon">🛠</div>
            <span>Admin</span>
          </div>
        </div>
      </div>
    </div>
  );
}

