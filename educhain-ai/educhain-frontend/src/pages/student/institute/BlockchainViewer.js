import { useState, useEffect } from "react";
import Layout from "../../components/Layout";

export default function BlockchainViewer() {
  const [blocks, setBlocks] = useState([]);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBlockchain();
  }, []);

  const loadBlockchain = async () => {
    try {
      setLoading(true);

      // DEMO BLOCKS
      const demoBlocks = [
        {
          index: 1,
          timestamp: new Date().toISOString(),
          student: "Alice Johnson",
          course: "B.Tech CS",
          document: "Academic Record",
          hash:
            "0000a8f7c2f9e4d1b6c7f8a9d3e5f1b2c3d4e5f67890123456789abcdef",
          previousHash: "0000000000000000000000000000000000000000",
          nonce: 24561,
          status: "verified",
          merkleRoot:
            "MERKLE_ABC123XYZ",
          miningTime: 342,
        },
        {
          index: 2,
          timestamp: new Date().toISOString(),
          student: "Mark Smith",
          course: "B.Tech IT",
          document: "Semester Result",
          hash:
            "0000b9d8f6a7c3e1d4f5b6a7c8d9e1f23456789abcdef0123456789",
          previousHash:
            "0000a8f7c2f9e4d1b6c7f8a9d3e5f1b2c3d4e5f67890123456789abcdef",
          nonce: 78211,
          status: "verified",
          merkleRoot:
            "MERKLE_DEF456XYZ",
          miningTime: 521,
        },
      ];

      setBlocks(demoBlocks);
      setSelectedBlock(demoBlocks[0]);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const totalBlocks = blocks.length;

  const avgMining =
    blocks.length > 0
      ? Math.floor(
          blocks.reduce(
            (acc, b) => acc + (b.miningTime || 0),
            0
          ) / blocks.length
        )
      : 0;

  return (
    <Layout role="institute">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h2
            style={{
              margin: "0 0 8px",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            Blockchain Explorer
          </h2>

          <p
            style={{
              margin: 0,
              color: "var(--gray)",
            }}
          >
            Secure academic certificate verification chain.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={loadBlockchain}
        >
          Refresh Chain
        </button>
      </div>

      {/* STATS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",
          gap: 20,
          marginBottom: 32,
        }}
      >
        <div className="card">
          <h4>Total Blocks</h4>
          <h1>{totalBlocks}</h1>
        </div>

        <div className="card">
          <h4>Chain Status</h4>
          <h1 style={{ color: "#22c55e" }}>
            VALID
          </h1>
        </div>

        <div className="card">
          <h4>Average Mining</h4>
          <h1>{avgMining}ms</h1>
        </div>

        <div className="card">
          <h4>Network Security</h4>
          <h1>100%</h1>
        </div>
      </div>

      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: 80,
          }}
        >
          <h3>Loading Blockchain...</h3>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          {blocks.map((block) => (
            <div
              key={block.index}
              onClick={() =>
                setSelectedBlock(block)
              }
              style={{
                cursor: "pointer",
                border:
                  selectedBlock?.index === block.index
                    ? "2px solid #2563eb"
                    : "1px solid #e5e7eb",
                borderRadius: 18,
                padding: 24,
                background: "#fff",
                boxShadow:
                  "0 4px 12px rgba(0,0,0,0.06)",
                transition: "0.3s",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems: "center",
                  marginBottom: 20,
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <h3
                    style={{
                      margin: 0,
                    }}
                  >
                    Block #{block.index}
                  </h3>

                  <p
                    style={{
                      margin: "6px 0 0",
                      color: "#666",
                    }}
                  >
                    {new Date(
                      block.timestamp
                    ).toLocaleString()}
                  </p>
                </div>

                <div
                  style={{
                    background: "#dcfce7",
                    color: "#166534",
                    padding:
                      "8px 16px",
                    borderRadius: 30,
                    fontWeight: 600,
                  }}
                >
                  VERIFIED
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit,minmax(220px,1fr))",
                  gap: 20,
                }}
              >
                <div>
                  <strong>Student</strong>
                  <p>{block.student}</p>
                </div>

                <div>
                  <strong>Course</strong>
                  <p>{block.course}</p>
                </div>

                <div>
                  <strong>Document</strong>
                  <p>{block.document}</p>
                </div>

                <div>
                  <strong>Nonce</strong>
                  <p>{block.nonce}</p>
                </div>
              </div>

              <div
                style={{
                  marginTop: 20,
                }}
              >
                <strong>Current Hash</strong>

                <div
                  style={{
                    marginTop: 8,
                    padding: 12,
                    borderRadius: 10,
                    background: "#f3f4f6",
                    fontSize: 13,
                    wordBreak: "break-all",
                    fontFamily: "monospace",
                  }}
                >
                  {block.hash}
                </div>
              </div>

              <div
                style={{
                  marginTop: 20,
                }}
              >
                <strong>Previous Hash</strong>

                <div
                  style={{
                    marginTop: 8,
                    padding: 12,
                    borderRadius: 10,
                    background: "#f9fafb",
                    fontSize: 13,
                    wordBreak: "break-all",
                    fontFamily: "monospace",
                  }}
                >
                  {block.previousHash}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DETAILS */}
      {selectedBlock && (
        <div
          className="card"
          style={{
            marginTop: 40,
            padding: 24,
          }}
        >
          <h3
            style={{
              marginBottom: 20,
            }}
          >
            Block Details
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit,minmax(250px,1fr))",
              gap: 20,
            }}
          >
            <div>
              <strong>Block ID</strong>
              <p>{selectedBlock.index}</p>
            </div>

            <div>
              <strong>Mining Time</strong>
              <p>
                {selectedBlock.miningTime}
                ms
              </p>
            </div>

            <div>
              <strong>Merkle Root</strong>
              <p
                style={{
                  wordBreak:
                    "break-all",
                }}
              >
                {selectedBlock.merkleRoot}
              </p>
            </div>

            <div>
              <strong>Status</strong>
              <p>
                {selectedBlock.status}
              </p>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}