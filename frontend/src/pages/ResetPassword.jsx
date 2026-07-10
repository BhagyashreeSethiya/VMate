import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { KeyRound, CheckCircle2 } from "lucide-react";

function ResetPassword() {
  const { token } = useParams(); // URL se token extract karega
  const navigate = useNavigate();
  
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const baseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

  // 1. Component load hote hi token verify karo (Backend GET route use karke)
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const res = await fetch(`${baseUrl}/auth/reset-password/${token}`);
        if (res.ok) {
          setIsTokenValid(true);
        } else {
          setMsg("Failed: This password reset link is invalid or has expired.");
        }
      } catch (err) {
        setMsg("Failed: Server error. Please try again later.");
      } finally {
        setIsValidating(false);
      }
    };
    
    if (token) verifyToken();
  }, [token, baseUrl]);

  // 2. Naya password submit karo (Backend PATCH route)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (newPassword.length < 6) {
      setMsg("Failed: Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMsg("Failed: Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${baseUrl}/auth/reset-password/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_password: newPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        setMsg("Success: Password has been reset successfully!");
        setResetSuccess(true);
        // Optional: Redirect to login after 3 seconds
        setTimeout(() => navigate("/"), 3000);
      } else {
        setMsg(`Failed: ${data.detail || "Something went wrong"}`);
      }
    } catch (err) {
      setMsg("Failed: Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = msg.toLowerCase().includes("success");

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ position: "relative" }}>
        
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginTop: "0" }}>
          {resetSuccess ? <CheckCircle2 color="#10b981" size={28} /> : <KeyRound color="#8b5cf6" size={28} />}
          {resetSuccess ? "Password Reset!" : "Set New Password"}
        </h2>

        {/* Dynamic Alert Styling */}
        {msg && (
          <div
            style={{
              background: isSuccess ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: isSuccess ? "#34d399" : "#f87171",
              border: isSuccess ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
              padding: "12px", borderRadius: "8px", marginBottom: "20px", marginTop: "15px",
              textAlign: "center", fontSize: "0.9rem", fontWeight: "600", lineHeight: "1.4"
            }}
          >
            {msg.replace("Failed: ", "").replace("Success: ", "")}
          </div>
        )}

        {isValidating ? (
          <p style={{ textAlign: "center", color: "#94a3b8", padding: "20px 0" }}>Verifying security token...</p>
        ) : !isTokenValid && !resetSuccess ? (
          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <Link to="/forgot-password" style={{ color: "#8b5cf6", fontWeight: "600", textDecoration: "none" }}>
              Request a new reset link
            </Link>
          </div>
        ) : !resetSuccess ? (
          <>
            <p className="subtitle" style={{ textAlign: "center" }}>Enter your new strong password below</p>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              <div className="input-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              <button 
                type="submit" 
                className={`primary-btn ${loading ? "btn-loading" : ""}`} 
                disabled={loading}
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: "center", marginTop: "20px" }}>
             <p style={{ color: "#94a3b8", marginBottom: "20px" }}>Redirecting to login...</p>
             <button onClick={() => navigate("/")} className="primary-btn">Go to Login</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResetPassword;