import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, ArrowLeft } from "lucide-react"; // ✨ Added ArrowLeft for premium back button

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    const targetEmail = email.trim().toLowerCase();

    // 🔒 1. Mandatory Check
    if (!targetEmail) {
      setMsg("Failed: Please enter your email address first.");
      return;
    }

    // 🎓 2. Domain Validity Check (@vitbhopal.ac.in)
    if (!targetEmail.endsWith("@vitbhopal.ac.in")) {
      setMsg("Failed: Access Denied. Only @vitbhopal.ac.in emails are allowed.");
      return;
    }

    setLoading(true);

    // 🌐 3. Real Backend API Hit (Database Verification)
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/forgot-password?email=${targetEmail}`,
        { method: "POST" }
      );
      
      const data = await res.json();
      
      if (res.ok) {
        setMsg("Password reset via email is currently unavailable. Please contact the system administrator or Developer (Bhagyashree) directly to reset your account credentials.");
        
        setEmail(""); // Clear input on success
      } else {
        // Agar email database me nahi hoga, toh backend ka detail error handle hoga
        setMsg(`Failed: ${data.detail || "This email is not registered in our database."}`);
      }
    } catch (err) {
      console.log(err);
      setMsg("Failed: Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = msg.toLowerCase().includes("success");

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ position: "relative" }}> 
        
        {/* ✨ Premium Back Button for layout consistency across all pages */}
        <button 
          onClick={() => navigate("/")}
          type="button"
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "#94a3b8", padding: "8px 14px", borderRadius: "8px",
            cursor: "pointer", fontSize: "0.85rem", fontWeight: "500",
            marginBottom: "25px", transition: "all 0.2s ease", width: "fit-content"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#8b5cf6"; e.currentTarget.style.borderColor = "rgba(139, 92, 246, 0.3)"; e.currentTarget.style.background = "rgba(139, 92, 246, 0.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"; e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
          }}
        >
          <ArrowLeft size={16} /> Back to Login
        </button>
        
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginTop: "0" }}>
          <Lock color="#8b5cf6" size={28} /> Forgot Password
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Enter your email to receive a reset link</p>

        {/* Dynamic Alert Styling */}
        {msg && (
          <div
            style={{
              background: isSuccess ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: isSuccess ? "#34d399" : "#f87171",
              border: isSuccess ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
              padding: "12px", borderRadius: "8px", marginBottom: "20px",
              textAlign: "center", fontSize: "0.9rem", fontWeight: "600", lineHeight: "1.4"
            }}
          >
            {msg.replace("Failed: ", "").replace("Success: ", "")}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your registered VIT email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {/* ✨ Restored consistent shimmering 'btn-loading' class & text logic */}
          <button 
            type="submit" 
            className={`primary-btn ${loading ? "btn-loading" : ""}`} 
            disabled={loading}
          >
            Send Reset Link
          </button>
        </form>

        <p className="footer-text" style={{ marginTop: "25px", textAlign: "center", color: "#94a3b8", fontSize: "0.9rem" }}>
          Remembered your password?{" "}
          <Link to="/" style={{ color: "#8b5cf6", fontWeight: "600", textDecoration: "none", marginLeft: "5px" }}>
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;