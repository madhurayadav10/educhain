import Layout from "../../components/Layout";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { API_URL } from "../../context/AuthContext";
import { safeArray } from "../../utils/safeResponse";

export default function Dashboard() {
  const nav = useNavigate();

  const [stats, setStats] = useState({
    total: 0,
    shared: 0,
    verified: 0,
    pending: 0,
  });

  const [recentDocs, setRecentDocs] = useState([]);
  const [sharedDocs, setSharedDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================
  // FETCH DASHBOARD DATA
  // ============================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const token =
        localStorage.getItem(
          "educhain_token"
        );

      // ============================
      // FETCH DOCUMENTS
      // ============================

      const docsRes = await fetch(
        `${API_URL}/documents`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const docsData =
        await docsRes.json();

      if (!docsRes.ok) {
        throw new Error(
          docsData.message ||
            "Failed to fetch documents"
        );
      }

      // ============================
      // SAFE NORMALIZATION
      // ============================

      const safeDocs =
        Array.isArray(docsData)
          ? docsData
          : Array.isArray(
              docsData?.documents
            )
          ? docsData.documents
          : Array.isArray(
              docsData?.data
            )
          ? docsData.data
          : [];

      // ============================
      // RECENT DOCS
      // ============================

      setRecentDocs(
        safeDocs.slice(0, 5)
      );

      // ============================
      // REAL STATS
      // ============================

      setStats({
        total: safeDocs.length,

        verified:
          safeDocs.filter(
            (d) =>
              d?.status ===
              "verified"
          ).length,

        pending:
          safeDocs.filter(
            (d) =>
              d?.status ===
              "pending"
          ).length,

        shared:
          safeDocs.filter(
            (d) => d?.isShared
          ).length,
      });

      // ============================
      // SHARED DOCS
      // ============================

      const sharedRes = await fetch(
        `${API_URL}/documents/institute/shared`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const sharedData =
        await sharedRes.json();

      const safeShared =
        Array.isArray(sharedData)
          ? sharedData
          : Array.isArray(
              sharedData?.documents
            )
          ? sharedData.documents
          : Array.isArray(
              sharedData?.data
            )
          ? sharedData.data
          : [];

      setSharedDocs(safeShared);
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
          "Failed to load dashboard"
      );

      setRecentDocs([]);
      setSharedDocs([]);

      setStats({
        total: 0,
        shared: 0,
        verified: 0,
        pending: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  // ============================
  // FORMAT DATE
  // ============================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(
      date
    ).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // ============================
  // LOADING
  // ============================

  if (loading) {
    return (
      <Layout role="student">
        <div className="loading">
          Loading dashboard...
        </div>
      </Layout>
    );
  }

  return (
    <Layout role="student">
      <h2
        style={{
          margin: "0 0 8px",
          fontSize: 24,
        }}
      >
        Student Dashboard
      </h2>

      <p
        style={{
          color: "var(--gray)",
          margin: "0 0 24px",
        }}
      >
        Welcome back! Manage your
        documents securely on the
        blockchain.
      </p>

      {/* ERROR */}

      {error && (
        <div
          className="alert alert-error"
          style={{
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}

      {/* STATS */}

      <div className="stats-grid">
        <div className="stat-card">
          <h5>Total Documents</h5>

          <p className="value">
            {stats.total}
          </p>
        </div>

        <div className="stat-card">
          <h5>Verified</h5>

          <p
            className="value"
            style={{
              color:
                "var(--success)",
            }}
          >
            {stats.verified}
          </p>
        </div>

        <div className="stat-card">
          <h5>Pending</h5>

          <p
            className="value"
            style={{
              color:
                "var(--warning)",
            }}
          >
            {stats.pending}
          </p>
        </div>

        <div className="stat-card">
          <h5>Shared</h5>

          <p
            className="value"
            style={{
              color:
                "var(--primary)",
            }}
          >
            {stats.shared}
          </p>
        </div>
      </div>

      {/* QUICK ACTIONS */}

      <h3
        style={{
          fontSize: 18,
          margin:
            "32px 0 16px",
        }}
      >
        Quick Actions
      </h3>

      <div className="card-grid">
        <div
          className="action-card"
          onClick={() =>
            nav("/student/upload")
          }
        >
          <div className="icon">
            📤
          </div>

          <h4>Upload Document</h4>

          <p>
            Upload and hash documents
            on blockchain
          </p>
        </div>

        <div
          className="action-card"
          onClick={() =>
            nav(
              "/student/documents"
            )
          }
        >
          <div className="icon">
            📄
          </div>

          <h4>My Documents</h4>

          <p>
            View and manage all your
            documents
          </p>
        </div>
      </div>

      {/* SHARED ACTIVITY */}

      <h3
        style={{
          fontSize: 18,
          margin:
            "32px 0 16px",
        }}
      >
        Shared Activity
      </h3>

      {sharedDocs.length === 0 ? (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: 32,
          }}
        >
          <div
            style={{
              fontSize: 48,
              marginBottom: 16,
            }}
          >
            📣
          </div>

          <p
            style={{
              color:
                "var(--gray)",
            }}
          >
            No shared documents yet
          </p>
        </div>
      ) : (
        <div className="card">
          {safeArray(sharedDocs)
            .slice(0, 5)
            .map((d) => (
              <div
                key={
                  d?._id
                }
                style={{
                  padding: 24,
                  borderTop:
                    "1px solid var(--border)",
                }}
              >
                <div
                  style={{
                    display:
                      "flex",

                    gap: 12,

                    marginBottom: 8,
                  }}
                >
                  <span className="badge badge-success">
                    Shared
                  </span>
                </div>

                <p
                  style={{
                    margin: 0,
                  }}
                >
                  <strong>
                    {d?.name}
                  </strong>
                </p>

                <p
                  style={{
                    margin:
                      "6px 0 0",

                    color:
                      "var(--gray)",

                    fontSize: 12,
                  }}
                >
                  Uploaded:{" "}
                  {formatDate(
                    d?.createdAt ||
                      d?.uploadedAt
                  )}
                </p>
              </div>
            ))}
        </div>
      )}

      {/* RECENT DOCS */}

      <h3
        style={{
          fontSize: 18,
          margin:
            "32px 0 16px",
        }}
      >
        Recent Documents
      </h3>

      {recentDocs.length === 0 ? (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: 32,
          }}
        >
          <div
            style={{
              fontSize: 48,
              marginBottom: 16,
            }}
          >
            📄
          </div>

          <p
            style={{
              color:
                "var(--gray)",
            }}
          >
            No documents uploaded yet
          </p>

          <button
            className="btn btn-primary"
            onClick={() =>
              nav("/student/upload")
            }
          >
            Upload Your First
            Document
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Document</th>
                <th>Date</th>
                <th>Hash</th>
                <th>Shared</th>
              </tr>
            </thead>

            <tbody>
              {safeArray(
                recentDocs
              ).map((doc) => (
                <tr
                  key={
                    doc?._id
                  }
                >
                  <td>
                    <strong>
                      {doc?.name}
                    </strong>
                  </td>

                  <td>
                    {formatDate(
                      doc?.createdAt ||
                        doc?.uploadedAt
                    )}
                  </td>

                  <td>
                    <code
                      style={{
                        fontSize: 10,
                      }}
                    >
                      {doc?.hash
                        ? `${doc.hash.substring(
                            0,
                            10
                          )}...`
                        : "No Hash"}
                    </code>
                  </td>

                  <td>
                    {doc?.isShared ? (
                      <span className="badge badge-success">
                        Yes
                      </span>
                    ) : (
                      <span
                        style={{
                          color:
                            "var(--gray)",

                          fontSize: 12,
                        }}
                      >
                        No
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}