import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout";

export default function Recommendations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // SAFE ANALYSIS STATE
  const [analysis, setAnalysis] = useState(null);

  const [selectedFile, setSelectedFile] =
    useState(null);

  const token = useMemo(
    () =>
      localStorage.getItem("educhain_token"),
    []
  );

  useEffect(() => {
    setError("");
  }, []);

  // ==========================================
  // SAFE ANALYZE
  // ==========================================

  const handleAnalyze = async () => {
    try {
      setError("");

      if (!selectedFile) {
        setError("Select a document first");
        return;
      }

      const formData = new FormData();

      formData.append("file", selectedFile);

      setLoading(true);

      const response = await fetch(
        `${
          process.env.REACT_APP_API_URL ||
          "http://localhost:5000/api"
        }/ai/recommendations`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "AI analysis failed"
        );
      }

      // ==========================================
      // SAFE NORMALIZATION
      // ==========================================

      const safeData =
        data?.data || data || {};

      setAnalysis(safeData);
    } catch (error) {
      console.log(error);

      setError(
        error.message || "AI analysis failed"
      );

      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // SAFE ARRAYS
  // ==========================================

  const safeRecommendations = Array.isArray(
    analysis?.recommendations
  )
    ? analysis.recommendations
    : [];

  const safeSkills = Array.isArray(
    analysis?.skills
  )
    ? analysis.skills
    : [];

  return (
    <Layout role="student">
      <h2
        style={{
          margin: "0 0 8px",
          fontSize: 24,
        }}
      >
        🤖 AI Recommendations
      </h2>

      <p
        style={{
          color: "var(--gray)",
          margin: "0 0 24px",
        }}
      >
        Upload your documents to generate
        personalized recommendations based on
        real content.
      </p>

      {/* ========================================== */}
      {/* UPLOAD CARD */}
      {/* ========================================== */}

      <div
        className="card"
        style={{ marginBottom: 24 }}
      >
        <div className="form-group">
          <label>
            Select a document (PDF/JPG/PNG) *
          </label>

          <input
            className="form-input"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) =>
              setSelectedFile(
                e.target.files?.[0] || null
              )
            }
          />
        </div>

        <button
          className="btn btn-primary"
          onClick={handleAnalyze}
          disabled={loading || !selectedFile}
          style={{
            width: "100%",
            marginTop: 12,
          }}
        >
          {loading
            ? "Analyzing..."
            : "Analyze & Get Recommendations"}
        </button>
      </div>

      {/* ========================================== */}
      {/* ERROR */}
      {/* ========================================== */}

      {error && (
        <div
          className="alert alert-error"
          style={{ marginBottom: 24 }}
        >
          {error}
        </div>
      )}

      {/* ========================================== */}
      {/* EMPTY STATE */}
      {/* ========================================== */}

      {!analysis && !loading && (
        <div className="empty-state">
          <p style={{ color: "var(--gray)" }}>
            Upload documents to generate AI
            analysis
          </p>
        </div>
      )}

      {/* ========================================== */}
      {/* RESULTS */}
      {/* ========================================== */}

      {analysis && (
        <div
          className="card"
          style={{ marginBottom: 24 }}
        >
          <h3
            style={{
              fontSize: 18,
              margin: "0 0 16px",
            }}
          >
            AI Analysis Results
          </h3>

          {/* DOCUMENT INFO */}

          <div
            style={{
              marginBottom: 20,
            }}
          >
            <p>
              <strong>Total Documents:</strong>{" "}
              {analysis?.totalDocuments || 0}
            </p>

            <p>
              <strong>Marks:</strong>{" "}
              {analysis?.marks || 0}
            </p>
          </div>

          {/* SKILLS */}

          <div
            style={{
              marginBottom: 20,
            }}
          >
            <h4
              style={{
                fontSize: 16,
                marginBottom: 10,
              }}
            >
              Detected Skills
            </h4>

            {safeSkills.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                {safeSkills.map(
                  (skill, index) => (
                    <span
                      key={index}
                      className="badge badge-success"
                    >
                      {skill}
                    </span>
                  )
                )}
              </div>
            ) : (
              <p style={{ color: "var(--gray)" }}>
                No skills detected
              </p>
            )}
          </div>

          {/* RECOMMENDATIONS */}

          <div>
            <h4
              style={{
                fontSize: 16,
                marginBottom: 10,
              }}
            >
              Recommendations
            </h4>

            {safeRecommendations.length >
            0 ? (
              <ul>
                {safeRecommendations.map(
                  (item, index) => (
                    <li
                      key={index}
                      style={{
                        marginBottom: 10,
                      }}
                    >
                      {item}
                    </li>
                  )
                )}
              </ul>
            ) : (
              <p style={{ color: "var(--gray)" }}>
                No recommendations generated
              </p>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}