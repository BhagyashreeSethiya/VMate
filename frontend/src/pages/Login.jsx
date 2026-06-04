import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault(); // ✨ Form submit par page reload rokne ke liye
    setError("");

    const targetEmail = email.trim().toLowerCase();

    // 🔒 1. Mandatory Checks
    if (!targetEmail || !password.trim()) {
      setError("Failed: Please fill in both email and password.");
      return;
    }

    // 🎓 2. Validity Checks
    if (!targetEmail.endsWith("@vitbhopal.ac.in")) {
      setError("Failed: Access Denied. Only @vitbhopal.ac.in emails are allowed.");
      return;
    }

    if (password.length < 6) {
      setError("Failed: Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true); // ✨ Animation Start

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: targetEmail, password }),
      });

      const data = await res.json();

      if (data.access_token) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("role", data.role);
        navigate("/dashboard");
      } else {
        setError(`Failed: ${data.detail || "Invalid email or password"}`);
      }
    } catch (err) {
      setError("Failed: Something went wrong. Try again.");
    } finally {
      setIsLoading(false); // ✨ Animation Stop
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 style={{ marginTop: "0" }}>Welcome Back 👋</h2>
        <p className="subtitle">Find your perfect roommate</p>

        {/* ✨ Upgraded Alert Box for Consistency */}
        {error && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              color: "#f87171",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              padding: "12px", borderRadius: "8px", marginBottom: "20px",
              textAlign: "center", fontSize: "0.9rem", fontWeight: "600"
            }}
          >
            {error.replace("Failed: ", "")}
          </div>
        )}

        {/* ✨ Wrapped in a form so the "Enter" key works for submission */}
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="username202x@vitbhopal.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="password-input-wrapper" style={{ position: "relative", width: "100%", display: "flex" }}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                style={{ width: "100%", paddingRight: "40px" }} 
              />
              <button
                type="button"
                className="eye-btn-text"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  padding: "0",
                  color: "#a39bb8"
                }}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <p className="footer-text" style={{ textAlign: "right", marginTop: "-10px", marginBottom: "20px" }}>
            <Link to="/forgot-password" style={{ color: "#8b5cf6", fontWeight: "500", textDecoration: "none" }}>
              Forgot Password?
            </Link>
          </p>

          <button 
            type="submit"
            className={isLoading ? "btn-loading" : ""}
            disabled={isLoading}
            style={{ width: "100%" }}
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="footer-text" style={{ marginTop: "20px", textAlign: "center" }}>
          Don’t have an account?{" "}
          <Link to="/register" style={{ color: "#8b5cf6", fontWeight: "600", textDecoration: "none" }}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;