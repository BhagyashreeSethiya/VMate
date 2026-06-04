import { useState } from "react";
import { useNavigate } from "react-router-dom"; // ✨ NEW: Imported useNavigate for back navigation
import { Key, ArrowLeft } from "lucide-react"; // ✨ NEW: Imported ArrowLeft icon

function AdminResetPassword() {
  const navigate = useNavigate(); // ✨ NEW: Navigation hook initialized
  const [email, setEmail] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const generateResetLink = async () => {
    setMessage("");
    setResetLink("");

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/admin/generate-reset-token`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            email: email,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        setResetLink(data.reset_link);
        setMessage("Reset link generated successfully!");
      } else {
        setMessage(data.detail || "Failed to generate reset link");
      }
    } catch (err) {
      console.log(err);
      setMessage("Something went wrong");
    }
  };

  return (
    <div className="auth-container login-container">
      <div className="auth-card login-card" style={{ position: "relative" }}>
        
        {/* ✨ NEW: Premium Back Button with Hover Effects */}
        <button 
          onClick={() => navigate(-1)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "#94a3b8",
            padding: "8px 14px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "0.85rem",
            fontWeight: "500",
            marginBottom: "25px",
            transition: "all 0.2s ease",
            width: "fit-content"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#8b5cf6";
            e.currentTarget.style.borderColor = "rgba(139, 92, 246, 0.3)";
            e.currentTarget.style.background = "rgba(139, 92, 246, 0.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#94a3b8";
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginTop: "0" }}>
          Admin Password Reset <Key color="#8b5cf6" size={28} />
        </h2>

        <p className="subtitle" style={{ textAlign: "center" }}>
          Generate password reset link for users
        </p>

        {message && (
          <div
            style={{
              background: message.toLowerCase().includes("fail") || message.toLowerCase().includes("wrong") ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)",
              color: message.toLowerCase().includes("fail") || message.toLowerCase().includes("wrong") ? "#f87171" : "#34d399",
              border: message.toLowerCase().includes("fail") || message.toLowerCase().includes("wrong") ? "1px solid rgba(239, 68, 68, 0.3)" : "1px solid rgba(16, 185, 129, 0.3)",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
              fontWeight: "600",
              textAlign: "center",
              fontSize: "0.9rem"
            }}
          >
            {message}
          </div>
        )}

        <div className="input-group">
          <label>User Email</label>
          <input
            type="email"
            placeholder="Enter student email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button
          className="primary-btn"
          onClick={generateResetLink}
        >
          Generate Reset Link
        </button>

        {/* Reset Link Box */}
        {resetLink && (
          <div
            style={{
              marginTop: "20px",
              padding: "15px",
              background: "rgba(15, 23, 42, 0.5)", 
              color: "#f8fafc", 
              borderRadius: "10px",
              wordBreak: "break-word",
              border: "1px solid rgba(255, 255, 255, 0.08)"
            }}
          >
            <p
              style={{
                fontWeight: "600",
                marginBottom: "10px",
                color: "#cbd5e1", 
              }}
            >
              Reset Link:
            </p>

            <a
              href={resetLink}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#8b5cf6", textDecoration: "underline", fontWeight: "500" }}
            >
              {resetLink}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminResetPassword;