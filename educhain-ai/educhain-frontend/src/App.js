import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth, AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./components/Notification";
import "./App.css";

// Common Pages
import RoleSelection from "./pages/RoleSelection";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyDocument from "./pages/Verify";

// Student Pages
import StudentDashboard from "./pages/student/Dashboard";
import Upload from "./pages/student/Upload";
import Documents from "./pages/student/Documents";
import ShareDocument from "./pages/student/Share";
import Certificates from "./pages/student/Certificates";
import Performance from "./pages/student/Performance";
import Recommendations from "./pages/student/Recommendations";
import StudentProfile from "./pages/student/Profile";

// Institute Pages
import InstituteDashboard from "./pages/institute/Dashboard";
import InstituteVerify from "./pages/institute/Verify";
import InstituteShare from "./pages/institute/Share";
import Students from "./pages/institute/Students";
import Analytics from "./pages/institute/Analytics";
import BlockchainViewer from "./pages/institute/BlockchainViewer";
import RecordVerification from "./pages/institute/RecordVerification";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import Manage from "./pages/admin/Manage";
import Logs from "./pages/admin/Logs";
import AdminSettings from "./pages/admin/Settings";

function ProtectedRoute({ children, allowedRole }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    return <Navigate to={`/${user?.role}/dashboard`} replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<RoleSelection />} />
      <Route path="/login/:role" element={<Login />} />
      <Route path="/register/:role" element={<Register />} />
      
      {/* Public Verify Route (for receivers) */}
      <Route path="/verify" element={<VerifyDocument />} />
      <Route path="/verify/:shareId" element={<VerifyDocument />} />

      {/* Student Routes */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/documents"
        element={
          <ProtectedRoute allowedRole="student">
            <Documents />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/upload"
        element={
          <ProtectedRoute allowedRole="student">
            <Upload />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/share/:id"
        element={
          <ProtectedRoute allowedRole="student">
            <ShareDocument />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/certificates"
        element={
          <ProtectedRoute allowedRole="student">
            <Certificates />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/performance"
        element={
          <ProtectedRoute allowedRole="student">
            <Performance />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/recommendations"
        element={
          <ProtectedRoute allowedRole="student">
            <Recommendations />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentProfile />
          </ProtectedRoute>
        }
      />

      {/* Institute Routes */}
      <Route
        path="/institute/dashboard"
        element={
          <ProtectedRoute allowedRole="institute">
            <InstituteDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institute/verify"
        element={
          <ProtectedRoute allowedRole="institute">
            <InstituteVerify />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institute/share"
        element={
          <ProtectedRoute allowedRole="institute">
            <InstituteShare />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institute/students"
        element={
          <ProtectedRoute allowedRole="institute">
            <Students />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institute/analytics"
        element={
          <ProtectedRoute allowedRole="institute">
            <Analytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institute/blockchain"
        element={
          <ProtectedRoute allowedRole="institute">
            <BlockchainViewer />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institute/verification"
        element={
          <ProtectedRoute allowedRole="institute">
            <RecordVerification />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/manage"
        element={
          <ProtectedRoute allowedRole="admin">
            <Manage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/logs"
        element={
          <ProtectedRoute allowedRole="admin">
            <Logs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminSettings />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
