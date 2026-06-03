import Layout from "../../components/Layout";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth, API_URL } from "../../context/AuthContext";

export default function Upload() {
  const nav = useNavigate();
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [uploadedDoc, setUploadedDoc] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      // Validate file type
      const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
      if (!allowedTypes.includes(selected.type)) {
        setMessage({ type: "error", text: "Only PDF, JPG, and PNG files are allowed" });
        return;
      }
      // Validate file size (max 10MB)
      if (selected.size > 10 * 1024 * 1024) {
        setMessage({ type: "error", text: "File size must be less than 10MB" });
        return;
      }
      setFile(selected);
      setMessage({ type: "", text: "" });
      
      // Create preview for images
      if (selected.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(selected);
      } else {
        setPreview(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!name.trim()) {
      setMessage({ type: "error", text: "Document name is required" });
      return;
    }
    if (!file) {
      setMessage({ type: "error", text: "Please select a file to upload" });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    const formData = new FormData();
    formData.append("file", file);
    formData.append("name", name);
    formData.append("description", description);

    try {
      const token = localStorage.getItem("educhain_token");
      const response = await fetch(`${API_URL}/documents/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed");
      }

      setUploadedDoc(data.document);
      setMessage({ type: "success", text: "Document uploaded and hashed successfully!" });
      
      // Clear form
      setName("");
      setDescription("");
      setFile(null);
      setPreview(null);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>Upload Document</h2>
      <p style={{ color: "var(--gray)", margin: "0 0 24px" }}>
        Securely upload documents that will be hashed and stored on blockchain
      </p>

      {/* Upload Form Card */}
      <div className="card" style={{ maxWidth: 600 }}>
        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.type === "success" ? "✅" : "⚠️"} {message.text}
          </div>
        )}

        {uploadedDoc && (
          <div className="alert alert-success" style={{ marginBottom: 16 }}>
            <strong>Document Hash:</strong>
            <code style={{ display: "block", marginTop: 8, wordBreak: "break-all" }}>
              {uploadedDoc.hash}
            </code>
            {uploadedDoc.blockchainTx && (
              <div style={{ marginTop: 8, fontSize: 12 }}>
                <strong>Blockchain Tx:</strong> {uploadedDoc.blockchainTx}
              </div>
            )}
          </div>
        )}

        <div className="form-group">
          <label>Document Name *</label>
          <input
            className="form-input"
            type="text"
            placeholder="e.g., Degree Certificate"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            className="form-input"
            placeholder="Add a description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>Select File * (PDF, JPG, PNG - Max 10MB)</label>
          <div
            style={{
              border: "2px dashed var(--border)",
              borderRadius: 8,
              padding: 24,
              textAlign: "center",
              cursor: "pointer",
              background: preview ? "#f9f9f9" : "transparent",
            }}
            onClick={() => document.getElementById("fileInput").click()}
          >
            {preview ? (
              <img src={preview} alt="Preview" style={{ maxWidth: "100%", maxHeight: 200, borderRadius: 4 }} />
            ) : (
              <>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
                <p style={{ margin: 0, color: "var(--gray)" }}>
                  {file ? file.name : "Click to select file"}
                </p>
                {file && (
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--gray)" }}>
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                )}
              </>
            )}
            <input
              id="fileInput"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </div>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={loading || !file || !name}
          style={{ width: "100%", marginTop: 8 }}
        >
          {loading ? (
            <>
              <span className="spinner" style={{ marginRight: 8 }}></span>
              Uploading & Hashing...
            </>
          ) : (
            "🔒 Upload & Generate Hash"
          )}
        </button>
      </div>

      {/* Security Info */}
      <div className="card" style={{ maxWidth: 600, marginTop: 24 }}>
        <h4 style={{ margin: "0 0 12px" }}>🔐 Security Process</h4>
        <ol style={{ margin: 0, paddingLeft: 20, color: "var(--gray)" }}>
          <li>Your file is encrypted and hashed using SHA-256</li>
          <li>The unique hash is stored on the blockchain</li>
          <li>Any modification to the file will produce a different hash</li>
          <li>Receivers can verify authenticity using the hash</li>
        </ol>
      </div>
    </Layout>
  );
}
