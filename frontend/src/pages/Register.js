import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", companyName: "", role: "standard" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await registerUser(form);
      login(res.data.user, res.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>🔒 CyberRisk Dashboard</h1>
          <p style={styles.subtitle}>Create your account</p>
        </div>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Full Name</label>
            <input style={styles.input} type="text" placeholder="Your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Email Address</label>
            <input style={styles.input} type="email" placeholder="Your email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" placeholder="Min 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Company Name</label>
            <input style={styles.input} type="text" placeholder="Your company name" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Role</label>
            <select style={styles.input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="standard">Company Director / Senior Manager</option>
              <option value="professional">CISO / IT Manager</option>
            </select>
          </div>
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
        <p style={styles.link}>
          Already have an account?{" "}
          <Link to="/login" style={styles.linkText}>Sign in here</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #1F4E79 0%, #2E75B6 100%)", padding: "20px" },
  card: { background: "white", borderRadius: "16px", padding: "40px", width: "100%", maxWidth: "420px", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" },
  header: { textAlign: "center", marginBottom: "24px" },
  title: { color: "#1F4E79", fontSize: "24px", marginBottom: "8px" },
  subtitle: { color: "#666", fontSize: "14px" },
  error: { background: "#fff0f0", border: "1px solid #ffcccc", color: "#cc0000", padding: "10px", borderRadius: "8px", marginBottom: "16px", fontSize: "14px" },
  field: { marginBottom: "14px" },
  label: { display: "block", marginBottom: "6px", fontWeight: "600", color: "#555", fontSize: "14px" },
  input: { width: "100%", padding: "12px", border: "2px solid #e0e0e0", borderRadius: "8px", fontSize: "15px" },
  button: { width: "100%", padding: "14px", background: "linear-gradient(135deg, #1F4E79, #2E75B6)", color: "white", border: "none", borderRadius: "8px", fontSize: "16px", fontWeight: "600", marginTop: "8px" },
  link: { textAlign: "center", marginTop: "20px", color: "#666", fontSize: "14px" },
  linkText: { color: "#1F4E79", fontWeight: "600", textDecoration: "none" },
};