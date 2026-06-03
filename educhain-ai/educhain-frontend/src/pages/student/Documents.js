import Layout from "../../components/Layout";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth, API_URL } from "../../context/AuthContext";
import { safeArray } from "../../utils/safeResponse";

export default function Documents() {
  const nav = useNavigate();

  // eslint-disable-next-line no-unused-vars
  const {} = useAuth();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [stats, setStats] = useState({
    total: 0,
    shared: 0,
    verified: 0,
    pending: 0,
  });

  useEffect(() => {
    fetchDocuments();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================
  // FETCH DOCUMENTS
  // ============================

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const token =
        localStorage.getItem(
          "educhain_token"
        );

      const response = await fetch(
        `${API_URL}/documents`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to fetch documents"
        );
      }

      // ============================
      // SAFE NORMALIZATION
      // ============================

      const safeDocs =
        Array.isArray(data)
          ? data
          : Array.isArray(
              data?.documents
            )
          ? data.documents
          : Array.isArray(data?.data)
          ? data.data
          : [];

      setDocuments(safeDocs);

      // ============================
      // REAL STATS FROM DB
      // ============================

      setStats({
        total: safeDocs.length,

        shared: safeDocs.filter(
          (d) => d?.isShared
        ).length,

        verified:
          safeDocs.filter(
            (d) =>
              d?.status ===
              "verified"
          ).length,

        pending: safeDocs.filter(
          (d) =>
            d?.status === "pending"
        ).length,
      });
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
          "Failed to fetch documents"
      );

      setDocuments([]);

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
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // ============================
  // FORMAT HASH
  // ============================

  const formatHash = (hash) => {
    if (!hash) return "—";

    return (
      hash.substring(0, 12) +
      "..." +
      hash.substring(hash.length - 8)
    );
  };

  // ============================
  // DELETE DOCUMENT
  // ============================

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this document?"
      )
    ) {
      return;
    }

    try {
      const token =
        localStorage.getItem(
          "educhain_token"
        );

      const response = await fetch(
        `${API_URL}/documents/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Delete failed"
        );
      }

      // ============================
      // INSTANT UI UPDATE
      // ============================

      const updatedDocs =
        documents.filter(
          (doc) => doc?._id !== id
        );

      setDocuments(updatedDocs);

      setStats({
        total: updatedDocs.length,

        shared:
          updatedDocs.filter(
            (d) => d?.isShared
          ).length,

        verified:
          updatedDocs.filter(
            (d) =>
              d?.status ===
              "verified"
          ).length,

        pending:
          updatedDocs.filter(
            (d) =>
              d?.status ===
              "pending"
          ).length,
      });
    } catch (error) {
      console.error(error);

      alert(
        error.message ||
          "Failed to delete document"
      );
    }
  };

  // ============================
  // LOADING
  // ============================

  if (loading) {
    return (
      <Layout role="student">
        <div className="loading">
          Loading documents...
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
        My Documents
      </h2>

      <p
        style={{
          color: "var(--gray)",
          margin: "0 0 24px",
        }}
      >
        View and manage your uploaded
        documents
      </p>

      {/* ERROR */}

      {error && (
        <div className="alert alert-error">
          ⚠️ {error}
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
          <h5>Shared</h5>

          <p
            className="value"
            style={{
              color: "var(--primary)",
            }}
          >
            {stats.shared}
          </p>
        </div>

        <div className="stat-card">
          <h5>Verified</h5>

          <p
            className="value"
            style={{
              color: "var(--success)",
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
              color: "var(--warning)",
            }}
          >
            {stats.pending}
          </p>
        </div>
      </div>

      {/* EMPTY STATE */}

      {documents.length === 0 ? (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: 48,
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

          <h3>
            No documents uploaded yet
          </h3>

          <p
            style={{
              color: "var(--gray)",
              margin:
                "8px 0 24px",
            }}
          >
            Upload your first document
            to get started
          </p>

          <button
            className="btn btn-primary"
            onClick={() =>
              nav("/student/upload")
            }
          >
            Upload Document
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Hash</th>
                <th>Shared</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {safeArray(documents).map(
                (doc) => (
                  <tr
                    key={
                      doc?._id ||
                      Math.random()
                    }
                  >
                    <td>
                      <strong>
                        {doc?.name ||
                          "Untitled"}
                      </strong>

                      {doc?.description && (
                        <p
                          style={{
                            margin:
                              "4px 0 0",

                            fontSize: 12,

                            color:
                              "var(--gray)",
                          }}
                        >
                          {
                            doc.description
                          }
                        </p>
                      )}
                    </td>

                    <td>
                      <span className="badge badge-default">
                        {doc?.fileType
                          ?.split("/")[1]
                          ?.toUpperCase() ||
                          "FILE"}
                      </span>
                    </td>

                    <td>
                      <code
                        style={{
                          fontSize: 11,
                        }}
                      >
                        {doc?.hash
                          ? formatHash(
                              doc.hash
                            )
                          : "No Hash"}
                      </code>

                      {doc?.blockchainTx && (
                        <span
                          style={{
                            fontSize: 10,

                            color:
                              "var(--success)",

                            marginLeft: 4,
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </td>

                    <td>
                      {doc?.isShared ? (
                        <span className="badge badge-success">
                          Shared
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

                    <td>
                      {formatDate(
                        doc?.createdAt ||
                          doc?.uploadedAt
                      )}
                    </td>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                        }}
                      >
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() =>
                            nav(
                              `/student/share/${doc?._id}`
                            )
                          }
                        >
                          {doc?.isShared
                            ? "🔗 Manage"
                            : "📤 Share"}
                        </button>

                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() =>
                            handleDelete(
                              doc?._id
                            )
                          }
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* FLOATING BUTTON */}

      <button
        className="btn btn-primary"
        onClick={() =>
          nav("/student/upload")
        }
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
        }}
      >
        + Upload
      </button>
    </Layout>
  );
}