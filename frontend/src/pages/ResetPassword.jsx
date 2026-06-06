import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Lock, Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react"; // ✨ NEW: Loader2 & ArrowLeft added

function ResetPassword() {
  const [searchParams] = useSearchParams();
const token = searchParams.get("token");
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false); 

  // Eye icon toggle states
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
    e.preventDefault();
    setMsg("");

    // ✨ Mandatory & Validity Checks
    if (!password.trim() || !confirmPassword.trim()) {
      setMsg("Failed: Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      setMsg("Failed: Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setMsg("Failed: Passwords do not match.");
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
        setMsg("Success: Password reset successful. Redirecting...");
        setPassword("");
        setConfirmPassword("");
        setTimeout(() => navigate("/login"), 2000); // Redirect to login
      } else {
        setMsg(`Failed: ${data.detail || "Failed to reset password."}`);
      }
    } catch {
      setMsg("Failed: Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = msg.toLowerCase().includes("success");
  const isError = msg.toLowerCase().includes("fail") || msg.toLowerCase().includes("invalid") || msg.toLowerCase().includes("expired");

  return (
    <div className="auth-container"> 
      <div className="auth-card" style={{ position: "relative" }}> 
        
        {/* ✨ Premium Back Button */}
        <button 
          onClick={() => navigate("/login")} // Token se aaya hai, sidha piche login pe jaye toh better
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
          <Lock color="#8b5cf6" size={28} /> Reset Password
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Create a secure new password for your account</p>

        {/* Upgraded Alert Styling */}
        {msg && (
          <div
            style={{
              background: isSuccess ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: isSuccess ? "#34d399" : "#f87171",
              border: isSuccess ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
              padding: "12px", borderRadius: "8px", marginBottom: "20px",
              textAlign: "center", fontWeight: "600", fontSize: "0.9rem"
            }}
          >
            {msg.replace("Failed: ", "").replace("Success: ", "")}
          </div>
        )}

        <form onSubmit={handleReset}>
          {/* New Password Input Field */}
          <div className="input-group">
            <label>New Password</label>
            <div className="password-input-wrapper" style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isError && msg.includes("token")} // Token error pe disable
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
                disabled={isError && msg.includes("token")} 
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

          {/* Primary Submit Button with Animation */}
          <button
            type="submit"
            className={`primary-btn ${loading ? "loading" : ""}`}
            disabled={loading || (isError && msg.includes("token"))}
            style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginTop: "10px" }}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Resetting...
              </>
            ) : (
              "Reset Password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;