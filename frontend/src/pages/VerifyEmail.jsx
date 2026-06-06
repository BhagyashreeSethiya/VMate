import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

// 🛑 STRICT MODE FIX: Component ke bahar memory banayi hai 
// Taaki React ka double-render API ko do baar hit na kar paye
const processedTokens = new Set();

function VerifyEmail() {
  const [message, setMessage] = useState("Verifying your email...");
  const [status, setStatus] = useState("loading"); // success | error | loading
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get("token");

    if (!token) {
      setMessage("Invalid or missing verification link.");
      setStatus("error");
      return;
    }

    // Agar yeh token pehle hi process ho chuka hai (Strict Mode ki wajah se), toh API hit mat karo
    if (processedTokens.has(token)) {
      return;
    }
    
    // Naya token hai, isko Set mein daal do taaki duplicate API call na ho
    processedTokens.add(token);

    fetch(`${import.meta.env.VITE_API_URL}/auth/verify/${token}`)
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.detail || "Verification failed");
        }
        return res.json();
      })
      .then(() => {
        // ✨ PERFECT SUCCESS FLOW
        setMessage("✅ Email verified successfully!");
        setStatus("success");

        // 2.5 seconds baad automatically login par bhej dega
        setTimeout(() => {
          navigate("/");
        }, 2500);
      })
      .catch((err) => {
        console.error(err);
        setMessage("❌ Verification failed. Link may be invalid or expired.");
        setStatus("error");
      });
  }, [params, navigate]);

  return (
    <div className="auth-container">
      <div className="card verify-card" style={{ padding: "30px", textAlign: "center" }}>
        <h2>{message}</h2>

        {status === "loading" && (
          <p className="subtitle">Please wait, we are checking your link...</p>
        )}

        {status === "success" && (
          <div style={{ marginTop: "15px" }}>
            <p className="success-text" style={{ color: "#34d399", fontWeight: "600", fontSize: "1.1rem" }}>
              Proceeding to login...
            </p>
          </div>
        )}

        {status === "error" && (
          <button
            className="primary-btn"
            style={{ marginTop: "20px" }}
            onClick={() => navigate("/")}
          >
            Go to Login
          </button>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;