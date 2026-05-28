import { useState } from "react";
// ✨ Imported Lucide icons to replace emoji
import { Key } from "lucide-react";

function AdminResetPassword() {
  const [email, setEmail] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const generateResetLink = async () => {
    setMessage("");
    setResetLink("");

    try {
      // ✨ Hardcoded IP replaced with Environment Variable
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
        // ✨ Removed hardcoded ✅ emoji, UI will handle success state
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
      <div className="auth-card login-card">
        {/* ✨ Replaced 🔑 emoji with Lucide Key icon */}
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          Admin Password Reset <Key color="#8b5cf6" size={28} />
        </h2>

        <p className="subtitle" style={{ textAlign: "center" }}>
          Generate password reset link for users
        </p>

        {/* ✨ FIXED: Message Box ab dynamic hai (Success = Green, Error = Red) */}
        {message && (
          <div
            style={{
              background: message.toLowerCase().includes("fail") || message.toLowerCase().includes("wrong") ? "#fee2e2" : "#dcfce7",
              color: message.toLowerCase().includes("fail") || message.toLowerCase().includes("wrong") ? "#b91c1c" : "#166534",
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
              background: "#f9fafb",
              color: "#1f2937", 
              borderRadius: "10px",
              wordBreak: "break-word",
              border: "1px solid #e5e7eb" /* 🔹 Added a subtle border for premium look */
            }}
          >
            <p
              style={{
                fontWeight: "600",
                marginBottom: "10px",
                color: "#1f2937", 
              }}
            >
              Reset Link:
            </p>

            <a
              href={resetLink}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#8b5cf6", textDecoration: "underline", fontWeight: "500" }} /* 🔹 Matched link color with theme */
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