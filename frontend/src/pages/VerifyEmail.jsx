import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

function VerifyEmail() {
  const [message, setMessage] = useState("Verifying your email...");
  const [status, setStatus] = useState("loading"); // success | error | loading
  const [params] = useSearchParams();
  const navigate = useNavigate();
  
  // Strict mode double-fetch block karne ke liye
  const hasFetched = useRef(false);

  useEffect(() => {
    // Agar API already hit ho chuki hai, toh return kar jao
    if (hasFetched.current) return;
    
    const token = params.get("token");

    if (!token) {
      setMessage("Invalid or missing verification link.");
      setStatus("error");
      return;
    }

    // Mark as fetched
    hasFetched.current = true;

    fetch(`${import.meta.env.VITE_API_URL}/auth/verify/${token}`)
      .then(async (res) => {
        if (!res.ok) {
          // Backend ka specific error lene ki koshish (optional but good)
          const errData = await res.json();
          throw new Error(errData.detail || "Verification failed");
        }
        return res.json();
      })
      .then(() => {
        setMessage("✅ Email verified successfully!");
        setStatus("success");

        // 2 second baad login page par le jao
        setTimeout(() => {
          navigate("/");
        }, 2000);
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
          <p className="subtitle">Please wait, we are checking your token...</p>
        )}

        {status === "success" && (
          <p className="success-text" style={{ color: "#34d399", marginTop: "10px" }}>
            Redirecting to login...
          </p>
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