import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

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

    // ✨ Hardcoded IP replaced with Environment Variable
    fetch(`${import.meta.env.VITE_API_URL}/auth/verify/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(() => {
        setMessage("✅ Email verified successfully!");
        setStatus("success");

        setTimeout(() => {
          navigate("/");
        }, 2000);
      })
      .catch(() => {
        setMessage("❌ Verification failed. Link may be expired.");
        setStatus("error");
      });
  }, [params, navigate]); // Added dependencies to follow best practices

  return (
    <div className="auth-container">
      <div className="card verify-card">
        <h2>{message}</h2>

        {status === "loading" && (
          <p className="subtitle">Please wait...</p>
        )}

        {status === "success" && (
          <p className="success-text">Redirecting to login...</p>
        )}

        {status === "error" && (
          <button
            className="primary-btn"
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