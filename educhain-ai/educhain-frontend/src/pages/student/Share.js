import Layout from "../../components/Layout";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth, API_URL } from "../../context/AuthContext";

export default function Share() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  
  const [document, setDocument] = useState(null);
  const [shareLink, setShareLink] = useState("");
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [expiryDays, setExpiryDays] = useState(30);

  useEffect(() => {
    if (id) {
      fetchDocument();
    }
  }, [id]);

  const fetchDocument = async () => {
    try {
      const token = localStorage.getItem("educhain_token");
      const response = await fetch(`${API_URL}/documents/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setDocument(data);
        if (data.isShared && data.shareId) {
          setShareLink(`${window.location.origin}/verify/${data.shareId}`);
        }
      } else {
        setMessage({ type: "error", text: data.message || "Failed to fetch document" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Network error: Failed to fetch document" });
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    setSharing(true);
    setMessage({ type: "", text: "" });

    try {
      const token = localStorage.getItem("educhain_token");
      const response = await fetch(`${API_URL}/share/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          documentId: id,
          expiryDays: parseInt(expiryDays),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create share link");
      }

      setShareLink(`${window.location.origin}/verify/${data.shareId}`);
      setMessage({ type: "success", text: "Share link created successfully!" });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setSharing(false);
    }
  };

  const handleRevoke = async () => {
    if (!window.confirm("Are you sure you want to revoke this share link?")) return;

    try {
      const token = localStorage.getItem("educhain_token");
      const response = await fetch(`${API_URL}/share/revoke/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setShareLink("");
        setMessage({ type: "success", text: "Share link revoked successfully!" });
        fetchDocument();
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to revoke share link" });
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setMessage({ type: "success", text: "Link copied to clipboard!" });
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading...</div>
      </Layout>
    );
  }

  if (!document) {
    return (
      <Layout>
        <div className="alert alert-error">Document not found</div>
        <button className="btn btn-primary" onClick={() => nav("/student/documents")}>
          Back to My Documents
        </button>
      </Layout>
    );
  }

  return (
    <Layout>
      <button
        className="btn"
        onClick={() => nav("/student/documents")}
        style={{ marginBottom: 16 }}
      >
        ← Back
      </button>

      <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>Share Document</h2>
      <p style={{ color: "var(--gray)", margin: "0 0 24px" }}>
        Generate a secure share link for "{document.name}"
      </p>

      {/* Document Info */}
      <div className="card" style={{ maxWidth: 600, marginBottom: 24 }}>
        <h4 style={{ margin: "0 0 12px" }}>Document Information</h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8, fontSize: 14 }}>
          <span style={{ color: "var(--gray)" }}>Name:</span>
          <strong>{document.name}</strong>
          
          <span style={{ color: "var(--gray)" }}>Type:</span>
          <span>{document.fileType}</span>
          
          <span style={{ color: "var(--gray)" }}>Hash:</span>
          <code style={{ fontSize: 11, wordBreak: "break-all" }}>{document.hash}</code>
          
          <span style={{ color: "var(--gray)" }}>Uploaded:</span>
          <span>{new Date(document.createdAt).toLocaleDateString()}</span>
          
          <span style={{ color: "var(--gray)" }}>Status:</span>
          <span className={`badge badge-${document.isShared ? "success" : "default"}`}>
            {document.isShared ? "Shared" : "Not Shared"}
          </span>
        </div>
      </div>

      {/* Share Link Section */}
      <div className="card" style={{ maxWidth: 600 }}>
        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.type === "success" ? "✅" : "⚠️"} {message.text}
          </div>
        )}

        {!shareLink ? (
          <>
            <div className="form-group">
              <label>Link Expiry (days)</label>
              <select
                className="form-input"
                value={expiryDays}
                onChange={(e) => setExpiryDays(e.target.value)}
              >
                <option value={7}>7 days</option>
                <option value={30}>30 days</option>
                <option value={60}>60 days</option>
                <option value={90}>90 days</option>
                <option value={365}>1 year</option>
              </select>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleShare}
              disabled={sharing}
              style={{ width: "100%" }}
            >
              {sharing ? (
                <>
                  <span className="spinner" style={{ marginRight: 8 }}></span>
                  Creating link...
                </>
              ) : (
                "🔗 Generate Share Link"
              )}
            </button>
          </>
        ) : (
          <>
            <div className="form-group">
              <label>Share Link</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="form-input"
                  type="text"
                  value={shareLink}
                  readOnly
                  style={{ flex: 1 }}
                />
                <button className="btn" onClick={copyLink}>
                  📋 Copy
                </button>
              </div>
            </div>

            <p style={{ fontSize: 12, color: "var(--gray)", marginTop: 8 }}>
              Anyone with this link can view and verify the document. The link will expire on{' '}
              {document.shareExpiry
                ? new Date(document.shareExpiry).toLocaleDateString()
                : "the selected date"}.
            </p>

            <button
              className="btn btn-danger"
              onClick={handleRevoke}
              style={{ width: "100%", marginTop: 16 }}
            >
              ❌ Revoke Link
            </button>
          </>
        )}
      </div>

      {/* Security Info */}
      <div className="card" style={{ maxWidth: 600, marginTop: 24 }}>
        <h4 style={{ margin: "0 0 12px" }}>🔐 Security Features</h4>
        <ul style={{ margin: 0, paddingLeft: 20, color: "var(--gray)", fontSize: 14 }}>
          <li>The link contains a unique identifier (not the document itself)</li>
          <li>Document hash is verified from blockchain on access</li>
          <li>Receivers can verify authenticity without downloading</li>
          <li>Link can be revoked at any time</li>
        </ul>
      </div>
    </Layout>
  );
}
