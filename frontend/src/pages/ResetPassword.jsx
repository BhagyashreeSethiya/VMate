import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
// ✨ Imported Lucide icons for structure and eye toggles
import { Lock, Eye, EyeOff } from "lucide-react";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false); // ✨ NEW: Loading state

  // ✨ Eye icon toggle states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!token) {
      setMsg("Invalid reset link.");
      return;
    }

    fetch(`${import.meta.env.VITE_API_URL}/auth/reset-password/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(() => setMsg(""))
      .catch(() => setMsg("Invalid or expired token."));
  }, [token]);

  const handleReset = async (e) => {
    e.preventDefault(); // ✨ Prevents browser reload on form submit
    setMsg("");

    if (!password || !confirmPassword) {
      setMsg("Please fill all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/reset-password/${token}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ new_password: password }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        setMsg("Password reset successful."); // Removed emoji for clean text format
        setPassword("");
        setConfirmPassword("");
        setTimeout(() => navigate("/"), 2000);
      } else {
        setMsg(data.detail || "Failed to reset password.");
      }
    } catch {
      setMsg("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = msg.toLowerCase().includes("successful");

  return (
    <div className="auth-container"> {/* ✨ Swapped with unified wrapper */}
      <div className="auth-card">       {/* ✨ Swapped with unified card class */}
        
        {/* ✨ Left-aligned header with signature purple lock icon */}
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          <Lock color="#8b5cf6" size={28} /> Reset Password
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Create a secure new password for your account</p>

        {/* ✨ Upgraded alert styling that fits beautifully into dark glass layout */}
        {msg && (
          <div
            style={{
              background: isSuccess ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
              color: isSuccess ? "#10b981" : "#ef4444",
              border: isSuccess ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(239, 68, 68, 0.2)",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "20px",
              textAlign: "center",
              fontWeight: "600",
              fontSize: "0.9rem"
            }}
          >
            {msg}
          </div>
        )}

        <form onSubmit={handleReset}>
          {/* New Password Input Field */}
          <div className="input-group">
            <label>New Password</label>
            <div className="password-input-wrapper" style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={msg.includes("expired") || msg.includes("Invalid link")}
              />
              <button
                type="button" 
                className="eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                {showPassword ? <EyeOff size={20} color="#a39bb8" /> : <Eye size={20} color="#a39bb8" />}
              </button>
            </div>
          </div>

          {/* Confirm Password Input Field */}
          <div className="input-group">
            <label>Confirm Password</label>
            <div className="password-input-wrapper" style={{ position: "relative" }}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={msg.includes("expired") || msg.includes("Invalid link")}
              />
              <button
                type="button" 
                className="eye-btn"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                {showConfirmPassword ? <EyeOff size={20} color="#a39bb8" /> : <Eye size={20} color="#a39bb8" />}
              </button>
            </div>
          </div>

          {/* Primary Submit Button with clean loading triggers */}
          <button
            type="submit"
            className="primary-btn"
            disabled={loading || !password || password !== confirmPassword || msg.includes("expired") || msg.includes("Invalid link")}
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;