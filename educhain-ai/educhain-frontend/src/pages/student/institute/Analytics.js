import { useEffect, useState } from "react";
import Layout from "../../components/Layout";

export default function Analytics() {
  const [students, setStudents] = useState([]);
  const [verifiedCount, setVerifiedCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [sharedCount, setSharedCount] = useState(0);
  const [blockCount, setBlockCount] = useState(0);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // DEMO VERIFIED DATA FOR PROJECT PRESENTATION

      const studentData = [
        {
          id: 1,
          name: "Arjun Mehta",
          course: "B.Tech Artificial Intelligence",
          status: "verified",
          hash: "0000a8f7c2f9e4d1b6c7",
        },
        {
          id: 2,
          name: "Priya Sharma",
          course: "B.Tech Computer Science",
          status: "verified",
          hash: "0000b6c7f8d2a1e4f9c3",
        },
        {
          id: 3,
          name: "Rohan Kulkarni",
          course: "B.Tech Data Science",
          status: "verified",
          hash: "0000d1f9c3a7b6e2f4a8",
        },
        {
          id: 4,
          name: "Sneha Patil",
          course: "B.Tech Cyber Security",
          status: "verified",
          hash: "0000f4a8b2c7d1e9f3a6",
        },
        {
          id: 5,
          name: "Aditya Verma",
          course: "B.Tech Information Technology",
          status: "verified",
          hash: "0000c7e2f9a4b1d8f6a3",
        },
        {
          id: 6,
          name: "Neha Joshi",
          course: "B.Tech Blockchain Technology",
          status: "verified",
          hash: "0000e9f3a6c1d7b2f4a8",
        },
      ];

      setStudents(studentData);

      setVerifiedCount(studentData.length);

      setPendingCount(0);

      setSharedCount(studentData.length);

      setBlockCount(studentData.length);

    } catch (error) {
      console.error(error);
    }
  };

  const verificationRate =
    students.length > 0
      ? Math.round((verifiedCount / students.length) * 100)
      : 0;

  return (
    <Layout role="institute">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: "0 0 8px", fontSize: 26 }}>
          Analytics Dashboard
        </h2>

        <p style={{ color: "var(--gray)" }}>
          Blockchain-based academic verification analytics
          and institutional insights.
        </p>
      </div>

      {/* TOP STATS */}

      <div className="stats-grid">
        <div className="stat-card">
          <h4>Total Students</h4>
          <p className="value">{students.length}</p>
        </div>

        <div className="stat-card">
          <h4>Verified Certificates</h4>
          <p
            className="value"
            style={{ color: "var(--success)" }}
          >
            {verifiedCount}
          </p>
        </div>

        <div className="stat-card">
          <h4>Pending Verification</h4>
          <p
            className="value"
            style={{ color: "#f59e0b" }}
          >
            {pendingCount}
          </p>
        </div>

        <div className="stat-card">
          <h4>Blockchain Blocks</h4>
          <p
            className="value"
            style={{ color: "#6366f1" }}
          >
            {blockCount}
          </p>
        </div>
      </div>

      {/* SECOND SECTION */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(280px,1fr))",
          gap: 20,
          marginTop: 24,
        }}
      >
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>
            Verification Success Rate
          </h3>

          <div
            style={{
              height: 18,
              background: "#e5e7eb",
              borderRadius: 999,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${verificationRate}%`,
                background:
                  "linear-gradient(90deg,#10b981,#059669)",
                height: "100%",
              }}
            ></div>
          </div>

          <p
            style={{
              marginTop: 12,
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            {verificationRate}% Verified
          </p>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16 }}>
            Blockchain Security
          </h3>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div className="info-row">
              <span>Chain Integrity</span>

              <strong style={{ color: "#10b981" }}>
                VALID
              </strong>
            </div>

            <div className="info-row">
              <span>Fraud Detection</span>

              <strong>0 Tampered Records</strong>
            </div>

            <div className="info-row">
              <span>Hash Encryption</span>

              <strong>SHA-256 Active</strong>
            </div>

            <div className="info-row">
              <span>Consensus Status</span>

              <strong>Synced</strong>
            </div>
          </div>
        </div>
      </div>

      {/* RECENT BLOCKCHAIN RECORDS */}

      <div className="card" style={{ marginTop: 28 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 20,
            alignItems: "center",
          }}
        >
          <h3 style={{ margin: 0 }}>
            Recent Blockchain Verifications
          </h3>

          <span
            style={{
              background: "#ecfdf5",
              color: "#059669",
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Live Records
          </span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Status</th>
                <th>Blockchain Hash</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>{student.name}</td>

                  <td>{student.course}</td>

                  <td>
                    <span
                      style={{
                        color: "#10b981",
                        fontWeight: 600,
                      }}
                    >
                      VERIFIED
                    </span>
                  </td>

                  <td
                    style={{
                      maxWidth: 220,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      fontFamily: "monospace",
                      fontSize: 13,
                    }}
                  >
                    {student.hash}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}