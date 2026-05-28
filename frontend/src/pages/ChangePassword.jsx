import { useState } from "react";
// ✨ Imported matching icons from lucide-react
import { Lock, Eye, EyeOff } from "lucide-react";

function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const token = localStorage.getItem("token");

  const handleChangePassword = async () => {
    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("Please fill all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    try {
      // ✨ Hardcoded IP replaced with Environment Variable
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
        // ✨ Clean text without emoji
        setMessage("Password changed successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowCurrent(false);
        setShowNew(false);
        setShowConfirm(false);
      } else {
        setMessage(data.detail || "Failed to change password");
      }
    } catch (err) {
      console.log(err);
      setMessage("Something went wrong");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* ✨ Matches Dashboard & Profile header theme (size 28, gap 10px, signature purple) */}
        <h2 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Lock color="#8b5cf6" size={28} /> Change Password
        </h2>
        <p className="subtitle">Update your account password</p>

        {message && (
          <div
            style={{
              background: message.toLowerCase().includes("successfully") ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
              color: message.toLowerCase().includes("successfully") ? "#10b981" : "#ef4444",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
              textAlign: "center",
              fontWeight: "600",
              border: message.toLowerCase().includes("successfully") ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(239, 68, 68, 0.2)",
            }}
          >
            {message}
          </div>
        )}

        <div className="input-group">
          <label>Current Password</label>
          <div className="password-input-wrapper" style={{ position: "relative" }}>
            <input
              type={showCurrent ? "text" : "password"}
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            {/* ✨ Replaced "Show/Hide" text with standard Eye icons */}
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
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {/* ✨ Replaced with Eye icons */}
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
            />
            {/* ✨ Replaced with Eye icons */}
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

        <button className="primary-btn" onClick={handleChangePassword}>
          Change Password
        </button>
      </div>
    </div>
  );
}

export default ChangePassword;