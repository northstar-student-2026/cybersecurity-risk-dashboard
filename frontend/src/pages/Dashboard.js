import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import { getAssessment } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const getRiskColor = (level) => {
  if (level === "Low Risk") return "#4CAF50";
  if (level === "Medium Risk") return "#FF9800";
  if (level === "High Risk") return "#FF5722";
  return "#f44336";
};

const getScoreColor = (score) => {
  if (score >= 80) return "#4CAF50";
  if (score >= 60) return "#FF9800";
  if (score >= 40) return "#FF5722";
  return "#f44336";
};

export default function Dashboard() {
  const { id } = useParams();
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        const res = await getAssessment(id);
        setAssessment(res.data.assessment);
      } catch (err) {
        navigate("/");
      }
      setLoading(false);
    };
    fetchAssessment();
  }, [id, navigate]);

  if (loading) return <div style={styles.loading}>Loading results...</div>;
  if (!assessment) return null;

  const radarData = Object.entries(assessment.domainScores).map(([domain, score]) => ({
    domain: domain.replace(" Security", "").replace(" Control", " Ctrl").replace(" Response", " Resp").replace(" Protection", " Prot."),
    score,
  }));

  const barData = Object.entries(assessment.domainScores).map(([domain, score]) => ({
    domain: domain.replace(" Security", "").replace(" Control", " Ctrl").replace(" Response", " Resp").replace(" Protection", " Prot."),
    score,
  }));

  const riskColor = getRiskColor(assessment.riskLevel);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>🔒 CyberRisk Dashboard</h1>
          <p style={styles.subtitle}>Assessment Results</p>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.userName}>👤 {user?.name}</span>
          <button style={styles.btn} onClick={() => navigate("/")}>New Assessment</button>
          <button style={styles.btn} onClick={() => navigate("/history")}>📋 History</button>
          <button style={styles.btn} onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Overall Risk Score */}
        <div style={styles.scoreCard}>
          <div style={{ ...styles.scoreBadge, background: riskColor }}>
            <div style={styles.scoreNumber}>{assessment.overallScore}%</div>
            <div style={styles.scoreLabel}>{assessment.riskLevel}</div>
          </div>
          <div style={styles.scoreInfo}>
            <h2 style={styles.companyName}>{assessment.companyName}</h2>
            <p style={styles.scoreDate}>Assessment completed: {new Date(assessment.createdAt).toLocaleDateString()}</p>
            <div style={styles.riskExplain}>
              {assessment.riskLevel === "Low Risk" && <p>✅ Strong cybersecurity posture. Your organisation demonstrates strong alignment with ISO 27001, NIST CSF, and Cyber Essentials baseline controls.</p>}
              {assessment.riskLevel === "Medium Risk" && <p>⚠️ Adequate posture with notable gaps. Targeted improvements are recommended before pursuing formal certification.</p>}
              {assessment.riskLevel === "High Risk" && <p>🔶 Weak posture. Major control gaps require urgent attention before approaching compliance readiness.</p>}
              {assessment.riskLevel === "Critical Risk" && <p>🔴 Severely inadequate posture. Fundamental cybersecurity controls must be established as an immediate priority.</p>}
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div style={styles.chartsRow}>
          {/* Radar Chart */}
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Domain Overview</h3>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="domain" tick={{ fontSize: 12 }} />
                <Radar name="Score" dataKey="score" stroke="#1F4E79" fill="#2E75B6" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Domain Scores</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="domain" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => [`${value}%`, "Score"]} />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={index} fill={getScoreColor(entry.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Domain Score Cards */}
        <div style={styles.domainCards}>
          {Object.entries(assessment.domainScores).map(([domain, score]) => (
            <div key={domain} style={styles.domainCard}>
              <div style={styles.domainName}>{domain}</div>
              <div style={{ ...styles.domainScore, color: getScoreColor(score) }}>{score}%</div>
              <div style={styles.domainBar}>
                <div style={{ ...styles.domainBarFill, width: `${score}%`, background: getScoreColor(score) }} />
              </div>
              <div style={{ ...styles.domainRisk, color: getScoreColor(score) }}>
                {score >= 80 ? "Low Risk" : score >= 60 ? "Medium Risk" : score >= 40 ? "High Risk" : "Critical Risk"}
              </div>
            </div>
          ))}
        </div>

        {/* Recommendations */}
        <div style={styles.recsCard}>
          <h3 style={styles.recsTitle}>📋 Prioritised Recommendations ({assessment.recommendations.length})</h3>
          {assessment.recommendations.map((rec, index) => (
            <div key={index} style={styles.recItem}>
              <div style={styles.recHeader}>
                <span style={{ ...styles.recPriority, background: rec.priority === "High" ? "#C00000" : rec.priority === "Medium" ? "#E26B0A" : "#375623" }}>
                  {rec.priority} Priority
                </span>
                <span style={styles.recDomain}>{rec.domain}</span>
              </div>
              <p style={styles.recQuestion}>❓ {rec.questionText}</p>
              <p style={styles.recText}>💡 {rec.recommendation}</p>
            </div>
          ))}
        </div>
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
  content: { maxWidth: "1100px", margin: "24px auto", padding: "0 24px" },
  scoreCard: { background: "white", borderRadius: "16px", padding: "24px", display: "flex", gap: "24px", alignItems: "center", marginBottom: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" },
  scoreBadge: { minWidth: "140px", height: "140px", borderRadius: "50%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "white" },
  scoreNumber: { fontSize: "36px", fontWeight: "700" },
  scoreLabel: { fontSize: "13px", fontWeight: "600", textAlign: "center" },
  scoreInfo: { flex: 1 },
  companyName: { fontSize: "22px", color: "#1F4E79", marginBottom: "6px" },
  scoreDate: { color: "#888", fontSize: "13px", marginBottom: "12px" },
  riskExplain: { color: "#555", fontSize: "14px", lineHeight: "1.6" },
  chartsRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "24px" },
  chartCard: { background: "white", borderRadius: "16px", padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" },
  chartTitle: { fontSize: "16px", fontWeight: "700", color: "#1F4E79", marginBottom: "16px" },
  domainCards: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "12px", marginBottom: "24px" },
  domainCard: { background: "white", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", textAlign: "center" },
  domainName: { fontSize: "12px", color: "#666", marginBottom: "8px", fontWeight: "600" },
  domainScore: { fontSize: "28px", fontWeight: "700", marginBottom: "8px" },
  domainBar: { height: "6px", background: "#e0e0e0", borderRadius: "3px", overflow: "hidden", marginBottom: "6px" },
  domainBarFill: { height: "100%", borderRadius: "3px", transition: "width 0.5s" },
  domainRisk: { fontSize: "11px", fontWeight: "600" },
  recsCard: { background: "white", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" },
  recsTitle: { fontSize: "18px", fontWeight: "700", color: "#1F4E79", marginBottom: "16px" },
  recItem: { borderLeft: "4px solid #1F4E79", padding: "12px 16px", marginBottom: "12px", background: "#f8f9fa", borderRadius: "0 8px 8px 0" },
  recHeader: { display: "flex", gap: "10px", alignItems: "center", marginBottom: "8px" },
  recPriority: { color: "white", padding: "3px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "600" },
  recDomain: { color: "#1F4E79", fontSize: "13px", fontWeight: "600" },
  recQuestion: { fontSize: "13px", color: "#555", marginBottom: "6px" },
  recText: { fontSize: "14px", color: "#333", fontWeight: "500" },
};