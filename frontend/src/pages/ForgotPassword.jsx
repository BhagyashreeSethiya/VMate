import { useState } from "react";
import { Link } from "react-router-dom";
// ✨ Imported Lock icon cleanly
import { Lock } from "lucide-react";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // ✨ Prevents page reload
    setMsg("");

    if (!email.trim()) {
      setMsg("Please enter your email address first.");
      return;
    }

    setLoading(true);

    // ✨ SMART HACK: Kept your professional maintenance text intact
    setTimeout(() => {
      setMsg("Password reset via email is currently unavailable. Please contact the system administrator or Developer (Bhagyashree) directly to reset your account credentials.");
      setLoading(false);
    }, 800);

    /* try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/forgot-password?email=${email}`,
        { method: "POST" }
      );
      const data = await res.json();
      setMsg(data.message || data.detail || "Reset link sent!");
    } catch (err) {
      setMsg("Something went wrong");
    } finally {
      setLoading(false);
    }
    */
  };

  // ✨ Helper to dynamically check if the message is an error/warning or success notice
  const isErrorOrWarning = msg.toLowerCase().includes("unavailable") || msg.toLowerCase().includes("first") || msg.toLowerCase().includes("wrong");

  return (
    <div className="auth-container"> {/* ✨ Swapped with unified auth container */}
      <div className="auth-card">       {/* ✨ Swapped with unified auth card */}
        
        {/* ✨ Aligned icon to the left to match ChangePassword & Dashboard headers */}
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          <Lock color="#8b5cf6" size={28} /> Forgot Password
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Enter your email to receive a reset link</p>

        {msg && (
          <div
            style={{
              /* ✨ UPGRADED: Sleek translucent styling matches the glassmorphism theme */
              background: isErrorOrWarning ? "rgba(239, 68, 68, 0.1)" : "rgba(16, 185, 129, 0.1)",
              color: isErrorOrWarning ? "#ef4444" : "#10b981",
              border: isErrorOrWarning ? "1px solid rgba(239, 68, 68, 0.2)" : "1px solid rgba(16, 185, 129, 0.2)",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "20px",
              textAlign: "center",
              fontSize: "0.9rem",
              fontWeight: "500",
              lineHeight: "1.4"
            }}
          >
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* ✨ Replaced with unified primary-btn style */}
          <button 
            type="submit" 
            className="primary-btn" 
            disabled={loading}
          >
            {loading ? "Processing..." : "Send Reset Link"}
          </button>
        </form>

        {/* ✨ Styled footer text and link to match the premium theme */}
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