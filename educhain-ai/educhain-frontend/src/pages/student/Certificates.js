import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export default function Certificates() {
  const token = useMemo(() => localStorage.getItem("educhain_token"), []);

  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [uploadLoading, setUploadLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [certificateFile, setCertificateFile] = useState(null);
  const [certificateName, setCertificateName] = useState("");
  const [course, setCourse] = useState("");
  const [institute, setInstitute] = useState("");

  useEffect(() => {
    fetchCertificates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/certificates`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      const text = await res.text();
      if (!res.ok) throw new Error(text);

      const data = JSON.parse(text);
      if (Array.isArray(data)) setCerts(data);
      else if (data.success && Array.isArray(data.certificates)) setCerts(data.certificates);
      else setCerts([]);
    } catch (e) {
      console.error(e);
      setCerts([]);
    } finally {
      setLoading(false);
    }
  };

  const uploadCertificate = async () => {
    setMessage({ type: "", text: "" });

    if (!certificateName.trim()) {
      setMessage({ type: "error", text: "Certificate name is required" });
      return;
    }
    if (!certificateFile) {
      setMessage({ type: "error", text: "Select a file to upload" });
      return;
    }

    setUploadLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", certificateFile);
      formData.append("name", certificateName);
      formData.append("course", course);
      formData.append("institute", institute);

      const res = await fetch(`${API_URL}/certificates/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // IMPORTANT: do NOT set Content-Type for FormData
        },
        body: formData,
      });

      const text = await res.text();
      if (!res.ok) throw new Error(text);

      const data = JSON.parse(text);
      if (!data.success && !data.certificate) {
        throw new Error(data.message || "Upload failed");
      }

      setMessage({ type: "success", text: "Certificate uploaded successfully" });
      // Reload UI immediately
      await fetchCertificates();

      // Clear form
      setCertificateFile(null);
      setCertificateName("");
      setCourse("");
      setInstitute("");
    } catch (e) {
      setMessage({ type: "error", text: e.message || "Upload failed" });
    } finally {
      setUploadLoading(false);
    }
  };

  const getBadge = (status) => {
    if (status === "verified")
      return (
        <span className="badge badge-verified">
          <span className="badge-dot"></span> Verified
        </span>
      );
    if (status === "pending")
      return (
        <span className="badge badge-pending">
          <span className="badge-dot"></span> Pending
        </span>
      );
    return (
      <span className="badge badge-rejected">
        <span className="badge-dot"></span> Rejected
      </span>
    );
  };

  return (
    <Layout role="student">
      <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>My Certificates</h2>
      <p style={{ color: "var(--gray)", margin: "0 0 24px" }}>
        Upload certificates for IPFS storage and blockchain verification.
      </p>

      {/* Upload */}
      <div className="card" style={{ maxWidth: 700, marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 18 }}>Upload Certificate</h3>

        {message.text ? (
          <div className={`alert alert-${message.type}`} style={{ marginBottom: 16 }}>
            {message.type === "success" ? "✅" : "⚠️"} {message.text}
          </div>
        ) : null}

        <div className="form-group">
          <label>Certificate Name *</label>
          <input
            className="form-input"
            value={certificateName}
            onChange={(e) => setCertificateName(e.target.value)}
            placeholder="e.g., AI Certification"
          />
        </div>

        <div className="form-group">
          <label>Course (optional)</label>
          <input
            className="form-input"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            placeholder="e.g., Machine Learning"
          />
        </div>

        <div className="form-group">
          <label>Institute (optional)</label>
          <input
            className="form-input"
            value={institute}
            onChange={(e) => setInstitute(e.target.value)}
            placeholder="e.g., Institute ABC"
          />
        </div>

        <div className="form-group">
          <label>Select File * (PDF/JPG/PNG)</label>
          <input
            className="form-input"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
          />
        </div>

        <button
          className="btn btn-primary"
          onClick={uploadCertificate}
          disabled={uploadLoading || !certificateFile || !certificateName.trim()}
          style={{ width: "100%", marginTop: 8 }}
        >
          {uploadLoading ? "Uploading..." : "🔒 Upload Certificate"}
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="empty-state">
          <div
            className="spinner"
            style={{
              width: 32,
              height: 32,
              margin: "0 auto 16px",
              borderColor: "var(--primary)",
              borderTopColor: "transparent",
            }}
          ></div>
          <p>Loading certificates...</p>
        </div>
      ) : certs.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📂</div>
          <p>No certificates uploaded yet.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Document</th>
                <th>Course</th>
                <th>Institute</th>
                <th>Status</th>
                <th>IPFS</th>
                <th>Blockchain</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {certs.map((cert) => (
                <tr key={cert._id || cert.id}>
                  <td style={{ fontWeight: 500 }}>{cert.name}</td>
                  <td>{cert.course}</td>
                  <td>{cert.institute}</td>
                  <td>{getBadge(cert.status)}</td>
                  <td>
                    {cert.ipfsHash ? (
                      <a
                        href={cert.ipfsUrl || `https://gateway.pinata.cloud/ipfs/${cert.ipfsHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="ipfs-link"
                      >
                        {cert.ipfsHash.slice(0, 12)}...
                      </a>
                    ) : (
                      <span style={{ color: "var(--gray)", fontSize: 12 }}>—</span>
                    )}
                  </td>
                  <td>
                    {cert.blockHash ? (
                      <span className="hash" style={{ fontSize: 12 }}>
                        {cert.blockHash.slice(0, 14)}...
                      </span>
                    ) : (
                      <span style={{ color: "var(--gray)", fontSize: 12 }}>Pending</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => {
                        const url = cert.ipfsUrl || (cert.ipfsHash ? `https://gateway.pinata.cloud/ipfs/${cert.ipfsHash}` : "");
                        if (url) window.open(url, "_blank");
                      }}
                    >
                      View
                    </button>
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

