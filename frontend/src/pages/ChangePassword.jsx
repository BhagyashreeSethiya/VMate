import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowLeft } from "lucide-react"; 

function ChangePassword() {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const token = localStorage.getItem("token");

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage("");

    // 🔒 Validation Checks
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setMessage("Failed: Please fill all fields.");
      return;
    }

    if (newPassword.length < 6) {
      setMessage("Failed: New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Failed: New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/change-password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Success: Password changed successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowCurrent(false);
        setShowNew(false);
        setShowConfirm(false);
      } else {
        // ✨ Smarter Error Handling
        if (res.status === 400 || res.status === 401 || data.detail?.toLowerCase().includes("incorrect")) {
            setMessage("Failed: Current password entered is wrong.");
        } else {
            setMessage(`Failed: ${data.detail || "Failed to change password."}`);
        }
      }
    } catch (err) {
      console.log(err);
      setMessage("Failed: Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = message.toLowerCase().includes("success");

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ position: "relative" }}>
        
        {/* ✨ Premium Back Button Placement */}
        <button 
          onClick={() => navigate("/dashboard")}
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
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h2 style={{ display: "flex", alignItems: "center", gap: "10px", justifyContent: "center", marginTop: "0" }}>
          <Lock color="#8b5cf6" size={28} /> Change Password
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Update your account password</p>

        {/* Upgraded Alert Box */}
        {message && (
          <div
            style={{
              background: isSuccess ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: isSuccess ? "#34d399" : "#f87171",
              padding: "12px", borderRadius: "8px", marginBottom: "20px",
              textAlign: "center", fontWeight: "600", fontSize: "0.9rem",
              border: isSuccess ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
            }}
          >
             {message.replace("Failed: ", "").replace("Success: ", "")}
          </div>
        )}

        <form onSubmit={handleChangePassword}>
          <div className="input-group">
            <label>Current Password</label>
            <div className="password-input-wrapper" style={{ position: "relative" }}>
              <input
                type={showCurrent ? "text" : "password"}
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={loading}
              />
              <button
                type="button" 
                className="eye-btn"
                onClick={() => setShowCurrent(!showCurrent)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                {showCurrent ? <EyeOff size={20} color="#a39bb8" /> : <Eye size={20} color="#a39bb8" />}
              </button>
            </div>
          </div>

          <div className="input-group">
            <label>New Password</label>
            <div className="password-input-wrapper" style={{ position: "relative" }}>
              <input
                type={showNew ? "text" : "password"}
                placeholder="Enter new password (min 6 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={loading}
              />
              <button 
                type="button" 
                className="eye-btn" 
                onClick={() => setShowNew(!showNew)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                {showNew ? <EyeOff size={20} color="#a39bb8" /> : <Eye size={20} color="#a39bb8" />}
              </button>
            </div>
          </div>

          <div className="input-group">
            <label>Confirm New Password</label>
            <div className="password-input-wrapper" style={{ position: "relative" }}>
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
              <button 
                type="button" 
                className="eye-btn" 
                onClick={() => setShowConfirm(!showConfirm)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                {showConfirm ? <EyeOff size={20} color="#a39bb8" /> : <Eye size={20} color="#a39bb8" />}
              </button>
            </div>
          </div>

          {/* ✨ Restored your original button style perfectly */}
          <button 
            type="submit" 
            className={`primary-btn ${loading ? "btn-loading" : ""}`}
            disabled={loading}
            style={{ marginTop: "10px" }}
          >
            {loading ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChangePassword;