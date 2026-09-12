import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getHistory } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const getRiskColor = (level) => {
  if (level === "Low Risk") return "#4CAF50";
  if (level === "Medium Risk") return "#FF9800";
  if (level === "High Risk") return "#FF5722";
  return "#f44336";
};

export default function History() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await getHistory();
        setAssessments(res.data.assessments);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchHistory();
  }, []);

  if (loading) return <div style={styles.loading}>Loading history...</div>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>🔒 CyberRisk Dashboard</h1>
          <p style={styles.subtitle}>Assessment History</p>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.userName}>👤 {user?.name}</span>
          <button style={styles.btn} onClick={() => navigate("/")}>New Assessment</button>
          <button style={styles.btn} onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        <h2 style={styles.pageTitle}>Your Assessment History</h2>
        {assessments.length === 0 ? (
          <div style={styles.empty}>
            <p>No assessments yet.</p>
            <button style={styles.startBtn} onClick={() => navigate("/")}>Start Your First Assessment</button>
          </div>
        ) : (
          <div style={styles.list}>
            {assessments.map((a) => (
              <div key={a._id} style={styles.card} onClick={() => navigate(`/dashboard/${a._id}`)}>
                <div style={{ ...styles.riskBadge, background: getRiskColor(a.riskLevel) }}>
                  <div style={styles.riskScore}>{a.overallScore}%</div>
                  <div style={styles.riskLabel}>{a.riskLevel}</div>
                </div>
                <div style={styles.cardInfo}>
                  <h3 style={styles.cardCompany}>{a.companyName}</h3>
                  <p style={styles.cardDate}>📅 {new Date(a.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
                  <div style={styles.domainRow}>
                    {Object.entries(a.domainScores).map(([domain, score]) => (
                      <span key={domain} style={styles.domainChip}>
                        {domain.split(" ")[0]}: <strong style={{ color: getRiskColor(score >= 80 ? "Low Risk" : score >= 60 ? "Medium Risk" : score >= 40 ? "High Risk" : "Critical Risk") }}>{score}%</strong>
                      </span>
                    ))}
                  </div>
                </div>
                <div style={styles.viewBtn}>View Results →</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", background: "#f0f2f5" },
  loading: { display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", fontSize: "18px" },
  header: { background: "linear-gradient(135deg, #1F4E79, #2E75B6)", color: "white", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: "22px", fontWeight: "700" },
  subtitle: { fontSize: "13px", opacity: 0.8 },
  headerRight: { display: "flex", alignItems: "center", gap: "10px" },
  userName: { fontSize: "14px", opacity: 0.9 },
  btn: { padding: "8px 14px", background: "rgba(255,255,255,0.2)", color: "white", border: "1px solid rgba(255,255,255,0.4)", borderRadius: "6px", fontSize: "13px" },
  content: { maxWidth: "900px", margin: "24px auto", padding: "0 24px" },
  pageTitle: { fontSize: "24px", color: "#1F4E79", marginBottom: "20px", fontWeight: "700" },
  empty: { textAlign: "center", padding: "60px", background: "white", borderRadius: "16px", color: "#666" },
  startBtn: { marginTop: "16px", padding: "12px 24px", background: "#1F4E79", color: "white", border: "none", borderRadius: "8px", fontSize: "15px", cursor: "pointer" },
  list: { display: "flex", flexDirection: "column", gap: "16px" },
  card: { background: "white", borderRadius: "16px", padding: "20px", display: "flex", alignItems: "center", gap: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", cursor: "pointer", transition: "transform 0.2s" },
  riskBadge: { minWidth: "90px", height: "90px", borderRadius: "50%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "white" },
  riskScore: { fontSize: "22px", fontWeight: "700" },
  riskLabel: { fontSize: "10px", fontWeight: "600", textAlign: "center" },
  cardInfo: { flex: 1 },
  cardCompany: { fontSize: "18px", color: "#1F4E79", marginBottom: "4px" },
  cardDate: { color: "#888", fontSize: "13px", marginBottom: "10px" },
  domainRow: { display: "flex", gap: "8px", flexWrap: "wrap" },
  domainChip: { background: "#f0f2f5", padding: "4px 10px", borderRadius: "12px", fontSize: "12px", color: "#555" },
  viewBtn: { color: "#1F4E79", fontWeight: "600", fontSize: "14px", whiteSpace: "nowrap" },
};