import { useState } from "react";
import Layout from "../../components/Layout";

const mockBlockchain = [
  {
    student: "Alice Johnson",
    course: "B.Tech CS",
    document: "Academic Record",
    hash:
      "0000a8f7c2f9e4d1b6c7f8a9d3e5f1b2c3d4e5f67890123456789abcdef",
    timestamp: new Date().toISOString(),
    institution: "EduChain Institute",
    status: "Verified",
  },
  {
    student: "Mark Smith",
    course: "B.Tech IT",
    document: "Semester Result",
    hash:
      "0000b9d8f6a7c3e1d4f5b6a7c8d9e1f23456789abcdef0123456789",
    timestamp: new Date().toISOString(),
    institution: "EduChain Institute",
    status: "Verified",
  },
];

export default function RecordVerification() {
  const [search, setSearch] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const verifyRecord = () => {
    setSearched(true);

    const found = mockBlockchain.find(
      (item) =>
        item.hash.toLowerCase() ===
          search.toLowerCase() ||
        item.student.toLowerCase() ===
          search.toLowerCase()
    );

    setResult(found || null);
  };

  return (
    <Layout role="institute">
      <div
        style={{
          maxWidth: 1000,
          margin: "0 auto",
        }}
      >
        <h2
          style={{
            marginBottom: 8,
            fontSize: 30,
            fontWeight: 700,
          }}
        >
          Record Verification
        </h2>

        <p
          style={{
            color: "#666",
            marginBottom: 32,
          }}
        >
          Verify academic certificates securely using blockchain technology.
        </p>

        {/* SEARCH */}
        <div
          className="card"
          style={{
            padding: 24,
            marginBottom: 30,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <input
              type="text"
              placeholder="Enter blockchain hash or student name"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="form-input"
              style={{
                flex: 1,
                minWidth: 280,
              }}
            />

            <button
              className="btn btn-primary"
              onClick={verifyRecord}
            >
              Verify Record
            </button>
          </div>
        </div>

        {/* SUCCESS */}
        {result && (
          <div
            className="card"
            style={{
              padding: 30,
              border:
                "2px solid #22c55e",
              background:
                "linear-gradient(to right,#f0fdf4,#ffffff)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  background: "#22c55e",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: 28,
                }}
              >
                ✓
              </div>

              <div>
                <h3
                  style={{
                    margin: 0,
                    color: "#166534",
                  }}
                >
                  Certificate Verified
                </h3>

                <p
                  style={{
                    marginTop: 6,
                    color: "#166534",
                  }}
                >
                  Academic record successfully verified on blockchain.
                </p>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit,minmax(240px,1fr))",
                gap: 20,
              }}
            >
              <div>
                <strong>Student Name</strong>
                <p>{result.student}</p>
              </div>

              <div>
                <strong>Course</strong>
                <p>{result.course}</p>
              </div>

              <div>
                <strong>Document</strong>
                <p>{result.document}</p>
              </div>

              <div>
                <strong>Status</strong>
                <p
                  style={{
                    color: "#16a34a",
                    fontWeight: 600,
                  }}
                >
                  {result.status}
                </p>
              </div>

              <div>
                <strong>Institution</strong>
                <p>{result.institution}</p>
              </div>

              <div>
                <strong>Timestamp</strong>
                <p>
                  {new Date(
                    result.timestamp
                  ).toLocaleString()}
                </p>
              </div>
            </div>

            <div
              style={{
                marginTop: 24,
              }}
            >
              <strong>Blockchain Hash</strong>

              <div
                style={{
                  marginTop: 10,
                  background: "#f3f4f6",
                  padding: 14,
                  borderRadius: 12,
                  wordBreak: "break-all",
                  fontFamily: "monospace",
                  fontSize: 13,
                }}
              >
                {result.hash}
              </div>
            </div>
          </div>
        )}

        {/* NOT FOUND */}
        {searched && !result && (
          <div
            className="card"
            style={{
              padding: 40,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 60,
                marginBottom: 20,
              }}
            >
              🔍
            </div>

            <h3>No Matching Record</h3>

            <p
              style={{
                color: "#666",
              }}
            >
              No academic record found for the entered hash or student name.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}