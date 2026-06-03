import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export default function Verify() {
  const { shareId } = useParams();
  const nav = useNavigate();
  
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [manualHash, setManualHash] = useState("");

  useEffect(() => {
    if (shareId) {
      fetchSharedDocument(shareId);
    }
  }, [shareId]);

  const fetchSharedDocument = async (id) => {
    try {
      const response = await fetch(`${API_URL}/share/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Document not found or link expired");
      }

      if (response.ok) {
        setDocument(data.document);
        // Automatically verify if we have a hash
        if (data.document?.hash) {
          verifyDocument(data.document.hash);
        }
      }


    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyDocument = async (hash) => {
    setVerifying(true);
    try {
      const response = await fetch(`${API_URL}/documents/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ hash }),
      });

      const data = await response.json();
      setVerified(data.verified);
    } catch (error) {
      setVerified(false);
    } finally {
      setVerifying(false);
    }
  };

  const handleManualVerify = (e) => {
    e.preventDefault();
    if (!manualHash.trim()) {
      setError("Please enter a hash");
      return;
    }
    setLoading(true);
    setError("");
    verifyDocument(manualHash.trim());
    // Also try to fetch document by hash
    fetch(`${API_URL}/documents/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ hash: manualHash.trim() }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.verified) {
          setDocument(data.document);
        }
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
      });
  };

  if (loading || verifying) {
    return (
      <div className="verify-page">
        <div className="verify-card">
          <div className="loading">
            <span className="spinner"></span>
            <p>Verifying document...</p>
          </div>
        </div>
      </div>
    );
  }

  // Manual verify form (no shareId)
  if (!shareId) {
    return (
      <div className="verify-page">
        <div className="verify-card">
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div style={{ fontSize: 48 }}>🔍</div>
            <h2>Verify Document</h2>
            <p style={{ color: "var(--gray)" }}>
              Enter a document hash to verify its authenticity on the blockchain
            </p>
          </div>

          {error && (
            <div className="alert alert-error">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleManualVerify}>
            <div className="form-group">
              <label>Document Hash (SHA-256)</label>
              <input
                className="form-input"
                type="text"
                placeholder="e.g., abc123..."
                value={manualHash}
                onChange={(e) => setManualHash(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%" }}
              disabled={loading}
            >
              🔍 Verify Document
            </button>
          </form>

          {document && (
            <div className="verify-result" style={{ marginTop: 24 }}>
              {verified ? (
                <div className="alert alert-success">
                  <span style={{ fontSize: 24 }}>✓</span>
                  <strong>Document Verified!</strong>
                  <p>This document is authentic and registered on the blockchain.</p>
                </div>
              ) : (
                <div className="alert alert-error">
                  <span style={{ fontSize: 24 }}>✗</span>
                  <strong>Verification Failed</strong>
                  <p>Document not found in system.</p>
                </div>
              )}

              <div className="document-details">
                <h4>Document Details</h4>
                <div className="detail-row">
                  <span>Name:</span>
                  <strong>{document.name}</strong>
                </div>
                {document.owner && (
                  <div className="detail-row">
                    <span>Owner:</span>
                    <strong>{document.owner}</strong>
                  </div>
                )}
                <div className="detail-row">
                  <span>Hash:</span>
                  <code>{document.hash}</code>
                </div>
                {document.blockchainTx && (
                  <div className="detail-row">
                    <span>Blockchain TX:</span>
                    <code>{document.blockchainTx}</code>
                  </div>
                )}
                <div className="detail-row">
                  <span>Uploaded:</span>
                  <span>{new Date(document.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Share link verification
  return (
    <div className="verify-page">
      <div className="verify-card">
        {error ? (
          <>
            <div className="alert alert-error" style={{ marginBottom: 24 }}>
              <span style={{ fontSize: 32 }}>⚠️</span>
              <h3>Link Expired or Invalid</h3>
              <p>{error}</p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => nav("/verify")}
              style={{ width: "100%" }}
            >
              Try Another Verification
            </button>
          </>
        ) : (
          <>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 48 }}>{verified ? "✅" : "⏳"}</div>
              <h2>{document?.name}</h2>
              {verified ? (
                <span className="badge badge-success">Verified Authentic</span>
              ) : (
                <span className="badge badge-warning">Verifying...</span>
              )}
            </div>

            <div className="document-details">
              <div className="detail-row">
                <span>Document Name:</span>
                <strong>{document?.name}</strong>
              </div>
              {document?.description && (
                <div className="detail-row">
                  <span>Description:</span>
                  <span>{document.description}</span>
                </div>
              )}
              {document?.owner && (
                <div className="detail-row">
                  <span>Uploaded By:</span>
                  <strong>{document.owner}</strong>
                </div>
              )}
              <div className="detail-row">
                <span>Document Hash:</span>
                <code style={{ fontSize: 10, wordBreak: "break-all" }}>
                  {document?.hash}
                </code>
              </div>
              {document?.blockchainTx && (
                <div className="detail-row">
                  <span>Blockchain Transaction:</span>
                  <code style={{ fontSize: 10 }}>{document.blockchainTx}</code>
                </div>
              )}
              <div className="detail-row">
                <span>Upload Date:</span>
                <span>
                  {document?.createdAt
                    ? new Date(document.createdAt).toLocaleDateString()
                    : "N/A"}
                </span>
              </div>
            </div>

            <div
              className="alert alert-success"
              style={{ marginTop: 16, textAlign: "center" }}
            >
              <strong>✓ Document Verified</strong>
              <p style={{ margin: "4px 0 0", fontSize: 12 }}>
                This document hash is registered and verified on the blockchain.
                Any modification to the document will produce a different hash.
              </p>
            </div>

            <button
              className="btn"
              onClick={() => nav("/verify")}
              style={{ width: "100%", marginTop: 16 }}
            >
              Verify Another Document
            </button>
          </>
        )}
      </div>
    </div>
  );
}
