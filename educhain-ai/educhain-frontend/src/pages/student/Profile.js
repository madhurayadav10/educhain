import { useState } from "react";
import Layout from "../../components/Layout";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../components/Notification";

export default function Profile() {
  const { user, logout } = useAuth();
  const { notify } = useNotification();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});

  const validateProfile = () => {
    const errs = {};
    if (!name.trim()) errs.name = "Name is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Invalid email";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validatePassword = () => {
    const errs = {};
    if (!currentPassword) errs.currentPassword = "Current password is required";
    if (!newPassword) errs.newPassword = "New password is required";
    else if (newPassword.length < 6) errs.newPassword = "Min 6 characters";
    if (newPassword !== confirmPassword) errs.confirmPassword = "Passwords do not match";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleUpdateProfile = () => {
    if (!validateProfile()) return;
    notify("Profile updated successfully!", "success");
  };

  const handleChangePassword = () => {
    if (!validatePassword()) return;
    notify("Password changed successfully!", "success");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  return (
    <Layout role="student">
      <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>Profile & Settings</h2>
      <p style={{ color: "var(--gray)", margin: "0 0 24px" }}>
        Manage your account details and security preferences.
      </p>

      <div className="card" style={{ maxWidth: 600, marginBottom: 24 }}>
        <h4 style={{ margin: "0 0 16px", fontSize: 16 }}>Update Profile</h4>
        <div className="form-group">
          <label>Full Name</label>
          <input
            className={`form-input ${errors.name ? "error" : ""}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && <span className="error-msg">{errors.name}</span>}
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            className={`form-input ${errors.email ? "error" : ""}`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errors.email && <span className="error-msg">{errors.email}</span>}
        </div>
        <button className="btn btn-primary" onClick={handleUpdateProfile} style={{ width: "auto" }}>
          Save Changes
        </button>
      </div>

      <div className="card" style={{ maxWidth: 600, marginBottom: 24 }}>
        <h4 style={{ margin: "0 0 16px", fontSize: 16 }}>Change Password</h4>
        <div className="form-group">
          <label>Current Password</label>
          <input
            type="password"
            className={`form-input ${errors.currentPassword ? "error" : ""}`}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          {errors.currentPassword && <span className="error-msg">{errors.currentPassword}</span>}
        </div>
        <div className="form-group">
          <label>New Password</label>
          <input
            type="password"
            className={`form-input ${errors.newPassword ? "error" : ""}`}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          {errors.newPassword && <span className="error-msg">{errors.newPassword}</span>}
        </div>
        <div className="form-group">
          <label>Confirm New Password</label>
          <input
            type="password"
            className={`form-input ${errors.confirmPassword ? "error" : ""}`}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {errors.confirmPassword && <span className="error-msg">{errors.confirmPassword}</span>}
        </div>
        <button className="btn btn-primary" onClick={handleChangePassword} style={{ width: "auto" }}>
          Change Password
        </button>
      </div>

      <div className="card" style={{ maxWidth: 600, borderColor: "var(--danger)" }}>
        <h4 style={{ margin: "0 0 16px", fontSize: 16, color: "var(--danger)" }}>Danger Zone</h4>
        <p style={{ fontSize: 13, color: "var(--gray)", margin: "0 0 16px" }}>
          Logging out will end your current session.
        </p>
        <button className="btn btn-danger" onClick={handleLogout} style={{ width: "auto" }}>
          Logout
        </button>
      </div>
    </Layout>
  );
}

