import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import api from "../../utils/api";
import { useNotification } from "../../components/Notification";

const dummySubmissions = [
  {
    id: "dummy1",
    student: "Alice Johnson",
    document: "Academic Record",
    course: "B.Tech CS",
    date: "2026-05-08",
    status: "pending",
    hash: "HASH_ABC123",
  },
  {
    id: "dummy2",
    student: "Mark Smith",
    document: "Semester Result",
    course: "B.Tech IT",
    date: "2026-05-08",
    status: "pending",
    hash: "HASH_DEF456",
  },
];

export default function Verify() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const { notify } = useNotification();

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("educhain_token");
      const response = await fetch("http://localhost:5000/api/documents/shared/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();

      if (!data.success || !Array.isArray(data.documents)) {
        setSubmissions(dummySubmissions);
        return;
      }

      const submissionsData = data.documents.map((doc) => ({
        id: doc._id,
        student: doc.ownerId?.name || "Unknown",
        document: doc.name,
        course: doc.course || "N/A",
        date: new Date(doc.createdAt).toISOString().split("T")[0],
        status: doc.status,
        hash: doc.hash,
        isAdminVisible: doc.isAdminVisible,
      }));

      setSubmissions(submissionsData);
    } catch (error) {
      console.error(error);
      notify("Failed to load submissions. Showing dummy data.", "error");
      setSubmissions(dummySubmissions);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      const token = localStorage.getItem("educhain_token");
      
      const baseUrl = "http://localhost:5000/api";
      const url = action === "verified" 
        ? `${baseUrl}/documents/${id}/approve-admin`
        : `${baseUrl}/documents/${id}/reject`;

      const response = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Action failed");
      }

      notify(
        action === "verified"
          ? "Document approved and sent to Admin"
          : "Document rejected",
        "success"
      );

      fetchPending(); // Refresh list
    } catch (error) {
      console.error(error);
      notify(error.message || "Action failed", "error");
    }
  };

  const filtered =
    filter === "all"
      ? submissions
      : submissions.filter((s) => s.status === filter);

  const getBadge = (status) => {
    if (status === "verified") {
      return (
        <span className="badge badge-verified">
          <span className="badge-dot"></span>
          Verified
        </span>
      );
    }

    if (status === "pending") {
      return (
        <span className="badge badge-pending">
          <span className="badge-dot"></span>
          Pending
        </span>
      );
    }

    return (
      <span className="badge badge-rejected">
        <span className="badge-dot"></span>
        Rejected
      </span>
    );
  };

  return (
    <Layout role="institute">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h2
            style={{
              margin: "0 0 8px",
              fontSize: 24,
            }}
          >
            Verify Documents
          </h2>

          <p
            style={{
              color: "var(--gray)",
              margin: 0,
            }}
          >
            Review student submissions and update verification status.
          </p>
        </div>

        <select
          className="form-input"
          style={{ width: 160 }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: 64,
          }}
        >
          <div
            style={{
              fontSize: 48,
              marginBottom: 16,
            }}
          >
            🔍
          </div>

          <p>Loading submissions...</p>
        </div>
      ) : (
        <div
          className="table-wrapper"
          style={{ marginTop: 24 }}
        >
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Document</th>
                <th>Course</th>
                <th>Date</th>
                <th>Status</th>
                <th style={{ textAlign: "center" }}>
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                    }}
                  >
                    <div
                      className="empty-state"
                      style={{
                        padding: 32,
                      }}
                    >
                      <div className="icon">📂</div>

                      <p>
                        No submissions found.
                        Check Students page to add records.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td
                      style={{
                        fontWeight: 500,
                      }}
                    >
                      {s.student}
                    </td>

                    <td>{s.document}</td>

                    <td>{s.course}</td>

                    <td>{s.date}</td>

                    <td>{getBadge(s.status)}</td>

                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {s.status === "pending" ? (
                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            justifyContent: "center",
                          }}
                        >
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() =>
                              handleAction(
                                s.id,
                                "verified"
                              )
                            }
                          >
                            Approve & Send to Admin
                          </button>

                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() =>
                              handleAction(
                                s.id,
                                "rejected"
                              )
                            }
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span
                          style={{
                            fontSize: 13,
                            color: "var(--gray)",
                          }}
                        >
                          {s.status === "verified"
                            ? "✅ Approved"
                            : "❌ Rejected"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}