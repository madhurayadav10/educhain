import { useState } from "react";
import Layout from "../../components/Layout";

const initialStaff = [
  { id: 1, email: "institute1@edu.com", role: "institute" },
  { id: 2, email: "admin2@edu.com", role: "admin" },
  { id: 3, email: "institute2@edu.com", role: "institute" },
];

export default function Manage() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("institute");
  const [staffList, setStaffList] = useState(initialStaff);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState("");

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = "Enter a valid email";
    }
    if (staffList.some((s) => s.email === email.trim())) {
      errs.email = "This email is already added";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const addStaff = () => {
    if (!validate()) return;

    const newStaff = { id: Date.now(), email: email.trim(), role };
    setStaffList([...staffList, newStaff]);
    setEmail("");
    setRole("institute");
    setToast("Staff member added successfully!");
    setTimeout(() => setToast(""), 3000);
  };

  const removeStaff = (id) => {
    setStaffList(staffList.filter((s) => s.id !== id));
    setToast("Staff member removed.");
    setTimeout(() => setToast(""), 3000);
  };

  return (
    <Layout role="admin">
      <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>Manage Staff</h2>
      <p style={{ color: "var(--gray)", margin: "0 0 24px" }}>
        Add, view, and remove institute staff and admin members.
      </p>

      {toast && (
        <div className="alert alert-success" style={{ marginBottom: 16 }}>
          <span>✅</span> {toast}
        </div>
      )}

      <div className="card" style={{ maxWidth: 600, marginBottom: 32 }}>
        <h4 style={{ margin: "0 0 16px", fontSize: 16 }}>Add New Staff</h4>

        <div className="form-group">
          <label>Email Address</label>
          <input
            className={`form-input ${errors.email ? "error" : ""}`}
            placeholder="staff@institute.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addStaff()}
          />
          {errors.email && <span className="error-msg">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>Role</label>
          <select
            className="form-input"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="institute">Institute</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <button className="btn btn-primary" onClick={addStaff} style={{ width: "auto" }}>
          Add Staff
        </button>
      </div>

      <h3 style={{ fontSize: 18, margin: "0 0 16px" }}>Staff List ({staffList.length})</h3>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Role</th>
              <th style={{ textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {staffList.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ textAlign: "center" }}>
                  <div className="empty-state" style={{ padding: 32 }}>
                    <div className="icon">👤</div>
                    <p>No staff members added yet.</p>
                  </div>
                </td>
              </tr>
            ) : (
              staffList.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.email}</td>
                  <td>
                    <span
                      className={`badge ${
                        s.role === "admin" ? "badge-verified" : "badge-pending"
                      }`}
                    >
                      <span className="badge-dot"></span>
                      {s.role.charAt(0).toUpperCase() + s.role.slice(1)}
                    </span>
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => removeStaff(s.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

