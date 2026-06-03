import { useState } from "react";
import { Link } from "react-router-dom";
// ✨ Imported Lucide icon to replace emoji
import { Lock } from "lucide-react";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async () => {
    if (!email.trim()) {
      setMsg("Please enter your email address first.");
      return;
    }

    // ✨ SMART HACK: Showing a professional maintenance/security message
    setMsg("Password reset via email is currently unavailable. Please contact the system administrator or Developer (Bhagyashree) directly to reset your account credentials.");
    /*try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/forgot-password?email=${email}`,
        { method: "POST" }
      );

      const data = await res.json();
      setMsg(data.message || data.detail || "Reset link sent!");
    } catch (err) {
      setMsg("Something went wrong");
    }*/
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* ✨ Replaced 🔐 emoji with Lucide Lock icon */}
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          Forgot Password <Lock color="#8b5cf6" size={28} />
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Enter your email to receive a reset link</p>

        {msg && (
          <div
            style={{
              background: msg.toLowerCase().includes("wrong") ? "#fee2e2" : "#dcfce7",
              color: msg.toLowerCase().includes("wrong") ? "#b91c1c" : "#166534",
              padding: "10px",
              borderRadius: "8px",
              marginBottom: "15px",
              textAlign: "center",
              fontSize: "0.9rem",
              fontWeight: "500",
            }}
          >
            {msg}
          </div>
        )}

        <div className="input-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button onClick={handleSubmit}>Send Reset Link</button>

        <p className="footer-text" style={{ marginTop: "20px", textAlign: "center" }}>
          Remembered your password? <Link to="/">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;