import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children, role }) {
  const { user, logout } = useAuth();

  return (
    <div className="page-wrapper layout-with-sidebar">
      <Sidebar role={role} />
      <div className="layout-main">
        <Navbar role={role} user={user} logout={logout} />
        <main className="main-content">{children}</main>
        <Footer />
      </div>
    </div>
  );
}

