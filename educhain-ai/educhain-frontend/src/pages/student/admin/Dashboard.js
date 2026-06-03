import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";
import { useNotification } from "../../components/Notification";
import api from "../../utils/api";

const safeArray = (value) => {
  return Array.isArray(value) ? value : [];
};

const formatRelative = (date) => {
  try {
    const d = new Date(date);

    const diffMs = Date.now() - d.getTime();

    const diffMins = Math.floor(
      diffMs / (1000 * 60)
    );

    if (diffMins < 1) return "just now";

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    }

    const diffHours = Math.floor(
      diffMins / 60
    );

    if (diffHours < 24) {
      return `${diffHours}h ago`;
    }

    const diffDays = Math.floor(
      diffHours / 24
    );

    return `${diffDays}d ago`;
  } catch {
    return "—";
  }
};

const getActionBadge = (action) => {
  const a = (action || "").toLowerCase();

  let bg = "#e5e7eb";
  let color = "#374151";

  if (a.includes("verified")) {
    bg = "#dcfce7";
    color = "#166534";
  } else if (a.includes("rejected")) {
    bg = "#fee2e2";
    color = "#991b1b";
  } else if (a.includes("shared")) {
    bg = "#e0f2fe";
    color = "#075985";
  } else if (
    a.includes("uploaded") ||
    a.includes("updated")
  ) {
    bg = "#f5f3ff";
    color = "#5b21b6";
  }

  return (
    <span
      className="badge"
      style={{
        background: bg,
        color,
      }}
    >
      {action || "Activity"}
    </span>
  );
};

export default function AdminDashboard() {
  const nav = useNavigate();

  const { notify } = useNotification();

  const [loading, setLoading] =
    useState(true);

  const [dashboard, setDashboard] =
    useState({
      totalStudents: 0,
      verifiedCertificates: 0,
      pendingDocuments: 0,
      totalStaff: 0,
      blockchainLogs: 0,
      recentLogs: [],
      recentStudents: [],
      recentStaff: [],
      sharedDocuments: [],
    });

  /*
  ==================================================
  FETCH DASHBOARD
  ==================================================
  */

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response =
        await api.apiRequest(
          "/admin/stats",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(
                "educhain_token"
              )}`,
            },
          }
        );

      const data =
        response?.data || {};

      setDashboard({
        totalStudents:
          data?.totalStudents || 0,

        verifiedCertificates:
          data?.verifiedCertificates ||
          0,

        pendingDocuments:
          data?.pendingDocuments || 0,

        totalStaff:
          data?.totalStaff || 0,

        blockchainLogs:
          data?.blockchainLogs || 0,

        recentLogs: safeArray(
          data?.recentLogs
        ),

        recentStudents:
          safeArray(
            data?.recentStudents
          ),

        recentStaff: safeArray(
          data?.recentStaff
        ),

        sharedDocuments: safeArray(
          data?.sharedDocuments || []
        ),
      });
    } catch (error) {
      console.log(error);

      notify?.(
        error.message ||
          "Failed to load dashboard",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();

    // Polling for real-time updates (every 10 seconds)
    const interval = setInterval(() => {
      fetchDashboard();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  /*
  ==================================================
  QUICK CARD
  ==================================================
  */

  const QuickActionCard = ({
    icon,
    title,
    count,
    onClick,
  }) => (
    <div
      className="stat-card clickable"
      onClick={onClick}
      style={{
        cursor: "pointer",
      }}
    >
      <div className="stat-icon">
        {icon}
      </div>

      <h5>{title}</h5>

      <p className="value">
        {count || 0}
      </p>
    </div>
  );

  /*
  ==================================================
  LOADING
  ==================================================
  */

  if (loading) {
    return (
      <Layout role="admin">
        <div className="loading-center">
          Loading dashboard...
        </div>
      </Layout>
    );
  }

  return (
    <Layout role="admin">
      <div className="page-header">
        <h1>Admin Dashboard</h1>

        <p>
          Overview of EduChain
          statistics and blockchain
          activity
        </p>
      </div>

      {/* STATS */}

      <div className="stats-grid-large">
        <QuickActionCard
          icon="👥"
          title="Students"
          count={
            dashboard?.totalStudents
          }
          onClick={() =>
            nav("/admin/students")
          }
        />

        <QuickActionCard
          icon="📜"
          title="Verified"
          count={
            dashboard?.verifiedCertificates
          }
        />

        <QuickActionCard
          icon="⏳"
          title="Pending"
          count={
            dashboard?.pendingDocuments
          }
        />

        <QuickActionCard
          icon="🔒"
          title="Staff"
          count={
            dashboard?.totalStaff
          }
          onClick={() =>
            nav("/admin/manage")
          }
        />

        <QuickActionCard
          icon="⛓️"
          title="Blockchain Logs"
          count={
            dashboard?.blockchainLogs
          }
          onClick={() =>
            nav("/admin/logs")
          }
        />
      </div>

      {/* RECENT LOGS */}

      <div className="card-section">
        <div className="card-header">
          <h3>Recent Activity</h3>

          <button
            className="btn btn-sm"
            onClick={() =>
              nav("/admin/logs")
            }
          >
            View Logs
          </button>
        </div>

        <div className="card">
          {dashboard?.recentLogs
            ?.length ? (
            dashboard.recentLogs.map(
              (log) => (
                <div
                  key={
                    log?._id ||
                    Math.random()
                  }
                  className="timeline-item"
                >
                  <div>
                    {getActionBadge(
                      log?.action
                    )}
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                    }}
                  >
                    <strong>
                      {log?.user ||
                        "System"}
                    </strong>

                    {" • "}

                    {log?.role ||
                      "system"}

                    {" • "}

                    {log?.target ||
                      "Activity"}
                  </div>

                  <div
                    style={{
                      color:
                        "var(--gray)",
                      fontSize: 12,
                    }}
                  >
                    {formatRelative(
                      log?.createdAt
                    )}
                  </div>
                </div>
              )
            )
          ) : (
            <div className="empty-state">
              No logs available
            </div>
          )}
        </div>
      </div>

      {/* RECENT STUDENTS */}

      <div className="card-section">
        <div className="card-header">
          <h3>
            Recently Added
            Students
          </h3>
        </div>

        <div className="card">
          {dashboard?.recentStudents
            ?.length ? (
            dashboard.recentStudents.map(
              (student) => (
                <div
                  key={student?._id}
                  className="list-row"
                >
                  <div>
                    <strong>
                      {student?.name ||
                        "Unknown"}
                    </strong>
                  </div>

                  <div>
                    {student?.course ||
                      "No Course"}
                  </div>

                  <div>
                    Roll:
                    {" "}
                    {student?.rollNo ||
                      "—"}
                  </div>

                  <div>
                    Marks:
                    {" "}
                    {student?.marks ??
                      0}
                    %
                  </div>
                </div>
              )
            )
          ) : (
            <div className="empty-state">
              No students found
            </div>
          )}
        </div>
      </div>

      {/* SHARED DOCUMENTS */}

      <div className="card-section">
        <div className="card-header">
          <h3>Recent Shared Documents</h3>
        </div>

        <div className="card">
          {dashboard?.sharedDocuments?.length ? (
            <div className="table-wrapper">
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "2px solid #eee" }}>
                    <th style={{ padding: "12px 8px" }}>Student</th>
                    <th style={{ padding: "12px 8px" }}>Document</th>
                    <th style={{ padding: "12px 8px" }}>Blockchain Hash</th>
                    <th style={{ padding: "12px 8px" }}>Shared Date</th>
                    <th style={{ padding: "12px 8px" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.sharedDocuments.map((doc) => (
                    <tr key={doc._id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: "12px 8px" }}>{doc.ownerId?.name || "Unknown"}</td>
                      <td style={{ padding: "12px 8px" }}>{doc.name}</td>
                      <td style={{ padding: "12px 8px" }}>
                        <code style={{ fontSize: "11px", color: "var(--primary)" }}>
                          {doc.hash ? `${doc.hash.substring(0, 16)}...` : "—"}
                        </code>
                      </td>
                      <td style={{ padding: "12px 8px" }}>{new Date(doc.updatedAt).toLocaleDateString()}</td>
                      <td style={{ padding: "12px 8px" }}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <a 
                            href={`http://localhost:5000/${doc.filePath.replace(/\\/g, "/")}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="btn btn-sm"
                            style={{ textDecoration: "none", display: "inline-block", background: "#f3f4f6", color: "#374151" }}
                          >
                            View
                          </a>
                          {doc.blockchainTx && (
                            <span 
                              className="badge badge-success" 
                              title={doc.blockchainTx}
                              style={{ cursor: "help" }}
                            >
                              Verified 🔗
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              No shared documents yet
            </div>
          )}
        </div>
      </div>

      {/* STYLES */}

      <style jsx>{`
        .page-header {
          margin-bottom: 32px;
        }

        .stats-grid-large {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(220px, 1fr)
          );
          gap: 20px;
          margin-bottom: 32px;
        }

        .stat-card {
          padding: 24px;
          border-radius: 16px;
          background: white;
          box-shadow: 0 2px 12px
            rgba(0, 0, 0, 0.08);
        }

        .stat-icon {
          font-size: 32px;
          margin-bottom: 12px;
        }

        .value {
          font-size: 32px;
          font-weight: bold;
        }

        .card-section {
          margin-bottom: 32px;
        }

        .card {
          background: white;
          padding: 24px;
          border-radius: 16px;
        }

        .timeline-item {
          padding: 16px 0;
          border-bottom: 1px solid
            #eee;
        }

        .list-row {
          padding: 16px 0;
          border-bottom: 1px solid
            #eee;
        }

        .empty-state {
          padding: 32px;
          text-align: center;
          color: gray;
        }
      `}</style>
    </Layout>
  );
}