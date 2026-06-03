import { useState, useEffect } from "react";
import Layout from "../../components/Layout";

const demoStudents = [
  {
    id: 1,
    name: "Mark Smith",
    document: "B.Tech AI Records",
    status: "verified",
  },
  {
    id: 2,
    name: "Sarah Lee",
    document: "B.Tech CS Records",
    status: "pending",
  },
  {
    id: 3,
    name: "Emma Wilson",
    document: "B.Tech CS Records",
    status: "rejected",
  },
  {
    id: 4,
    name: "Aman",
    document: "B.Tech AI Records",
    status: "verified",
  },
  {
    id: 5,
    name: "Rahul",
    document: "B.Tech CS Records",
    status: "pending",
  },
  {
    id: 6,
    name: "Madhura Yadav",
    document: "B.Tech AI Records",
    status: "verified",
  },
];

export default function Share() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [shareResult, setShareResult] = useState(null);

  const [selectedStudents, setSelectedStudents] =
    useState([]);

  const fetchVerified = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("educhain_token");
      const response = await fetch("http://localhost:5000/api/documents/verified", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setStudents(data.documents);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerified();
  }, []);

  const toggleStudent = (id) => {
    // Only allow selecting one for now or handle multiple
    setSelectedStudents([id]);
  };

  const handleShare = async () => {
    if (selectedStudents.length === 0) {
      alert("Select a document first");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("educhain_token");
      const response = await fetch("http://localhost:5000/api/share/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          documentId: selectedStudents[0],
          expiryDays: 30
        }),
      });

      const data = await response.json();
      if (data.success) {
        setShareResult(data);
      } else {
        alert(data.message || "Failed to create share link");
      }
    } catch (error) {
      console.error(error);
      alert("Error generating share link");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === "verified") {
      return (
        <span
          style={{
            background: "#dcfce7",
            color: "#166534",
            padding: "6px 12px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          VERIFIED
        </span>
      );
    }

    if (status === "pending") {
      return (
        <span
          style={{
            background: "#fef3c7",
            color: "#92400e",
            padding: "6px 12px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          PENDING
        </span>
      );
    }

    return (
      <span
        style={{
          background: "#fee2e2",
          color: "#991b1b",
          padding: "6px 12px",
          borderRadius: 20,
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        REJECTED
      </span>
    );
  };

  return (
    <Layout role="institute">
      <h2
        style={{
          marginBottom: 8,
          fontSize: 28,
        }}
      >
        Share Documents
      </h2>

      <p
        style={{
          color: "#666",
          marginBottom: 30,
        }}
      >
        Securely share verified student
        records with organizations and
        institutions.
      </p>

      {/* CONFIG */}
      <div
        className="card"
        style={{
          padding: 24,
          marginBottom: 30,
        }}
      >
        <h3
          style={{
            marginBottom: 20,
          }}
        >
          Share Configuration
        </h3>

        <div
          style={{
            display: "flex",
            gap: 16,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontWeight: 600,
            }}
          >
            {selectedStudents.length > 0 ? "Document Selected" : "Please select a document from the table below"}
          </div>

          <button
            className="btn btn-primary"
            onClick={handleShare}
            disabled={loading || selectedStudents.length === 0}
          >
            {loading ? "Generating..." : "Generate Secure Link"}
          </button>
        </div>

        {shareResult && (
          <div style={{ marginTop: 24, padding: 16, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8 }}>
            <p style={{ margin: "0 0 8px", fontWeight: 600, color: "#166534" }}>✅ Share Link Generated!</p>
            <div style={{ display: "flex", gap: 8 }}>
              <input 
                readOnly 
                value={`http://localhost:3001${shareResult.shareLink}`} 
                className="form-input" 
                style={{ flex: 1 }}
              />
              <button 
                className="btn btn-sm"
                onClick={() => {
                  navigator.clipboard.writeText(`http://localhost:3001${shareResult.shareLink}`);
                  alert("Link copied to clipboard!");
                }}
              >
                Copy
              </button>
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 12, color: "#166534" }}>
              Expires on: {new Date(shareResult.expiresAt).toLocaleDateString()}
            </p>
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Select</th>
              <th>Student</th>
              <th>Document</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {students.map((doc) => (
              <tr key={doc._id}>
                <td>
                  <input
                    type="radio" // Use radio since we share one document link at a time for clarity
                    name="selectedDoc"
                    checked={selectedStudents.includes(doc._id)}
                    onChange={() => toggleStudent(doc._id)}
                  />
                </td>

                <td>{doc.ownerId?.name || "Unknown"}</td>

                <td>{doc.name}</td>

                <td>
                  {getStatusBadge(doc.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        className="card"
        style={{
          marginTop: 30,
          padding: 24,
          background:
            "#f8fafc",
        }}
      >
        <h3
          style={{
            marginBottom: 12,
          }}
        >
          Sharing Rules
        </h3>

        <ul
          style={{
            color: "#555",
            lineHeight: 1.8,
          }}
        >
          <li>
            Only VERIFIED records can
            be shared.
          </li>

          <li>
            Pending and rejected
            records are automatically
            disabled.
          </li>

          <li>
            Blockchain verification
            ensures authenticity of
            shared certificates.
          </li>
        </ul>
      </div>
    </Layout>
  );
}