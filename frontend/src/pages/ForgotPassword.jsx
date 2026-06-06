import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react"; 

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

    // 🎓 2. Domain Validity & Prefix Check (@vitbhopal.ac.in)
    if (!targetEmail.endsWith("@vitbhopal.ac.in") || targetEmail.split("@")[0].length === 0) {
      setMsg("Failed: Access Denied. Only valid @vitbhopal.ac.in emails are allowed.");
      return;
    }

    // ✨ FIX 1: Correct state setter function called
    setLoading(true);

    // 🌐 3. Real Backend API Hit (Database Verification)
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/forgot-password?email=${targetEmail}`,
        { method: "POST" }
      );
      
      const data = await res.json();
      
      if (res.ok) {
        // ✨ FIX 2: Added "Success: " prefix so the alert box turns GREEN beautifully
        setMsg("Success: Password reset request received. However, email service is currently unavailable. Please contact the system administrator or Developer (Bhagyashree) directly to reset your credentials.");
        setEmail(""); // Clear input on success
      } else {
        // Agar email database me nahi hoga, toh backend ka detail error handle hoga
        setMsg(`Failed: ${data.detail || "This email is not registered in our database."}`);
      }
    } catch (err) {
      console.error(err);
      setMsg("Failed: Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = msg.toLowerCase().includes("success");

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ position: "relative" }}> 
        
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

          {/* ✨ FIX 3: Made button text dynamic according to loading state */}
          <button 
            type="submit" 
            className={`primary-btn ${loading ? "btn-loading" : ""}`} 
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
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