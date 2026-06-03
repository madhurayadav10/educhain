import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import { MarksBarChart, TrendLineChart, CategoryPieChart } from "../../components/Charts";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export default function Performance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPerformance();
  }, []);

  const fetchPerformance = async () => {
    try {
      const token = localStorage.getItem("educhain_token");
      const res = await fetch(`${API_URL}/analytics/performance`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (json.success || json.demo) {
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout role="student">
        <div className="empty-state">
          <div className="spinner" style={{ width: 32, height: 32, margin: "0 auto 16px", borderColor: "var(--primary)", borderTopColor: "transparent" }}></div>
          <p>Analyzing performance with AI...</p>
        </div>
      </Layout>
    );
  }

  const analysis = data;

  return (
    <Layout role="student">
      <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>AI Performance Analysis</h2>
      <p style={{ color: "var(--gray)", margin: "0 0 24px" }}>
        AI-generated insights based on your academic records and blockchain-verified marks.
      </p>

      <div className="stats-grid" style={{ marginBottom: 32 }}>
        <div className="stat-card">
          <h5>Overall Score</h5>
          <p className="value">{analysis.overall}%</p>
        </div>
        <div className="stat-card">
          <h5>AI Category</h5>
          <p className="value" style={{ color: analysis.categoryColor }}>
            {analysis.category}
          </p>
        </div>
        <div className="stat-card">
          <h5>Consistency</h5>
          <p className="value">{analysis.subjectAnalysis?.consistency || "Moderate"}</p>
        </div>
        <div className="stat-card">
          <h5>Blockchain Verified</h5>
          <p className="value" style={{ color: "var(--success)" }}>
            {analysis.blockchainVerified ? "Yes" : "No"}
          </p>
        </div>
      </div>

      {analysis.prediction && (
        <div className="card" style={{ marginBottom: 24, borderLeft: "4px solid var(--primary)" }}>
          <h4 style={{ margin: "0 0 12px", fontSize: 16 }}>🤖 AI Prediction</h4>
          <div className="stats-grid" style={{ marginBottom: 0 }}>
            <div className="stat-card" style={{ boxShadow: "none", border: "1px solid #e5e7eb" }}>
              <h5>Predicted Next Score</h5>
              <p className="value">{analysis.prediction.predictedScore}%</p>
            </div>
            <div className="stat-card" style={{ boxShadow: "none", border: "1px solid #e5e7eb" }}>
              <h5>Confidence</h5>
              <p className="value">{analysis.prediction.confidence}%</p>
            </div>
            <div className="stat-card" style={{ boxShadow: "none", border: "1px solid #e5e7eb" }}>
              <h5>Trend Direction</h5>
              <p className="value" style={{ fontSize: 18 }}>
                {analysis.prediction.trendDirection === "Upward" ? "📈" : analysis.prediction.trendDirection === "Downward" ? "📉" : "➡️"} {analysis.prediction.trendDirection}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="card-grid">
        <div className="card">
          <h4 style={{ margin: "0 0 16px", fontSize: 16 }}>Subject-wise Marks</h4>
          <MarksBarChart data={analysis.subjects || []} />
        </div>
        <div className="card">
          <h4 style={{ margin: "0 0 16px", fontSize: 16 }}>Performance Trend</h4>
          <TrendLineChart data={analysis.trend || []} />
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h4 style={{ margin: "0 0 16px", fontSize: 16 }}>Category Distribution</h4>
        <div style={{ maxWidth: 500, margin: "0 auto" }}>
          <CategoryPieChart data={analysis.distribution || []} />
        </div>
      </div>
    </Layout>
  );
}

