import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getQuestions, submitAssessment } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const DOMAINS = ["Access Control", "Data Protection", "Network Security", "Incident Response", "Physical Security"];

export default function Questionnaire() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentDomain, setCurrentDomain] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await getQuestions();
        setQuestions(res.data.questions);
      } catch (err) {
        setError("Failed to load questions");
      }
      setLoading(false);
    };
    fetchQuestions();
  }, []);

  const domainQuestions = questions.filter(q => q.category === DOMAINS[currentDomain]);
  const totalAnswered = Object.keys(answers).length;
  const progress = Math.round((totalAnswered / 40) * 100);

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    if (totalAnswered < questions.length) {
      setError(`Please answer all questions. ${questions.length - totalAnswered} remaining.`);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }));
      const res = await submitAssessment({ answers: answerArray });
      navigate(`/dashboard/${res.data.assessment.id}`);
    } catch (err) {
      setError("Failed to submit assessment. Please try again.");
    }
    setSubmitting(false);
  };

  if (loading) return <div style={styles.loading}>Loading questions...</div>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>🔒 CyberRisk Dashboard</h1>
          <p style={styles.subtitle}>Cybersecurity Risk Assessment</p>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.userName}>👤 {user?.name} — {user?.companyName}</span>
          <button style={styles.logoutBtn} onClick={() => { logout(); navigate("/login"); }}>Logout</button>
          <button style={styles.historyBtn} onClick={() => navigate("/history")}>📋 History</button>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={styles.progressContainer}>
        <div style={styles.progressInfo}>
          <span>Progress: {totalAnswered}/40 questions answered</span>
          <span>{progress}%</span>
        </div>
        <div style={styles.progressBar}>
          <div style={{ ...styles.progressFill, width: `${progress}%` }} />
        </div>
      </div>

      {/* Domain Tabs */}
      <div style={styles.tabs}>
        {DOMAINS.map((domain, index) => {
          const domainQs = questions.filter(q => q.category === domain);
          const domainAnswered = domainQs.filter(q => answers[q._id]).length;
          return (
            <button
              key={domain}
              style={{ ...styles.tab, ...(currentDomain === index ? styles.activeTab : {}) }}
              onClick={() => setCurrentDomain(index)}
            >
              {domain}
              <span style={styles.tabCount}>{domainAnswered}/{domainQs.length}</span>
            </button>
          );
        })}
      </div>

      {/* Questions */}
      <div style={styles.questionsContainer}>
        <h2 style={styles.domainTitle}>{DOMAINS[currentDomain]}</h2>
        {error && <div style={styles.error}>{error}</div>}
        {domainQuestions.map((q, index) => (
          <div key={q._id} style={styles.questionCard}>
            <div style={styles.questionHeader}>
              <span style={styles.questionNumber}>Q{index + 1}</span>
              <span style={{ ...styles.weightBadge, background: q.weight === 3 ? "#C00000" : q.weight === 2 ? "#E26B0A" : "#375623" }}>
                {q.weight === 3 ? "High Impact" : q.weight === 2 ? "Medium Impact" : "Low Impact"}
              </span>
            </div>
            <p style={styles.questionText}>{q.questionText}</p>
            <div style={styles.answerButtons}>
              {["yes", "partial", "no"].map(ans => (
                <button
                  key={ans}
                  style={{
                    ...styles.answerBtn,
                    ...(answers[q._id] === ans ? styles[`${ans}Active`] : {})
                  }}
                  onClick={() => handleAnswer(q._id, ans)}
                >
                  {ans === "yes" ? "✅ Yes" : ans === "partial" ? "⚠️ Partial" : "❌ No"}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div style={styles.navigation}>
        <button
          style={{ ...styles.navBtn, opacity: currentDomain === 0 ? 0.5 : 1 }}
          onClick={() => setCurrentDomain(prev => Math.max(0, prev - 1))}
          disabled={currentDomain === 0}
        >
          ← Previous Domain
        </button>

        {currentDomain === DOMAINS.length - 1 ? (
          <button style={styles.submitBtn} onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Assessment 🚀"}
          </button>
        ) : (
          <button
            style={styles.navBtn}
            onClick={() => setCurrentDomain(prev => Math.min(DOMAINS.length - 1, prev + 1))}
          >
            Next Domain →
          </button>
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
  headerRight: { display: "flex", alignItems: "center", gap: "12px" },
  userName: { fontSize: "14px", opacity: 0.9 },
  logoutBtn: { padding: "8px 16px", background: "rgba(255,255,255,0.2)", color: "white", border: "1px solid rgba(255,255,255,0.4)", borderRadius: "6px", fontSize: "13px" },
  historyBtn: { padding: "8px 16px", background: "rgba(255,255,255,0.2)", color: "white", border: "1px solid rgba(255,255,255,0.4)", borderRadius: "6px", fontSize: "13px" },
  progressContainer: { background: "white", padding: "16px 24px", borderBottom: "1px solid #e0e0e0" },
  progressInfo: { display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "14px", color: "#555" },
  progressBar: { height: "8px", background: "#e0e0e0", borderRadius: "4px", overflow: "hidden" },
  progressFill: { height: "100%", background: "linear-gradient(90deg, #1F4E79, #2E75B6)", borderRadius: "4px", transition: "width 0.3s" },
  tabs: { display: "flex", background: "white", borderBottom: "2px solid #e0e0e0", overflowX: "auto", padding: "0 24px" },
  tab: { padding: "12px 16px", border: "none", background: "none", cursor: "pointer", fontSize: "13px", color: "#666", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", borderBottom: "3px solid transparent", whiteSpace: "nowrap" },
  activeTab: { color: "#1F4E79", borderBottom: "3px solid #1F4E79", fontWeight: "600" },
  tabCount: { fontSize: "11px", background: "#e0e0e0", padding: "2px 6px", borderRadius: "10px" },
  questionsContainer: { maxWidth: "800px", margin: "24px auto", padding: "0 24px" },
  domainTitle: { fontSize: "22px", color: "#1F4E79", marginBottom: "20px", fontWeight: "700" },
  error: { background: "#fff0f0", border: "1px solid #ffcccc", color: "#cc0000", padding: "12px", borderRadius: "8px", marginBottom: "16px" },
  questionCard: { background: "white", borderRadius: "12px", padding: "20px", marginBottom: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" },
  questionHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  questionNumber: { fontWeight: "700", color: "#1F4E79", fontSize: "16px" },
  weightBadge: { color: "white", padding: "4px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "600" },
  questionText: { fontSize: "15px", lineHeight: "1.6", color: "#333", marginBottom: "16px" },
  answerButtons: { display: "flex", gap: "10px" },
  answerBtn: { flex: 1, padding: "10px", border: "2px solid #e0e0e0", borderRadius: "8px", background: "white", fontSize: "14px", fontWeight: "500", transition: "all 0.2s" },
  yesActive: { background: "#e8f5e9", border: "2px solid #4CAF50", color: "#2e7d32" },
  partialActive: { background: "#fff8e1", border: "2px solid #FF9800", color: "#e65100" },
  noActive: { background: "#ffebee", border: "2px solid #f44336", color: "#c62828" },
  navigation: { display: "flex", justifyContent: "space-between", maxWidth: "800px", margin: "0 auto", padding: "24px" },
  navBtn: { padding: "12px 24px", background: "#1F4E79", color: "white", border: "none", borderRadius: "8px", fontSize: "15px", fontWeight: "600" },
  submitBtn: { padding: "12px 32px", background: "linear-gradient(135deg, #1F4E79, #2E75B6)", color: "white", border: "none", borderRadius: "8px", fontSize: "15px", fontWeight: "600" },
};