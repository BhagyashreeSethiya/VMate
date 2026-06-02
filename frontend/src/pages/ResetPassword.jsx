import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom"; // ✨ Duplicate imports hata diye

function ResetPassword() {
  const { token } = useParams(); // ✨ Sirf yeh wala token rahega
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) {
      setMsg("Invalid link");
      return;
    }

    // Backend se check karte hain
    fetch(`${import.meta.env.VITE_API_URL}/auth/reset-password/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error("Invalid token");
        return res.json();
      })
      .then(() => setMsg(""))
      .catch(() => setMsg("Invalid or expired token"));
  }, [token]);

  const handleReset = async () => {
    setMsg("");

    // 🔴 Validation
    if (!password || !confirmPassword) {
      setMsg("Please fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      setMsg("Passwords do not match");
      return;
    }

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
        setMsg("Password reset successful 🎉");
        setTimeout(() => navigate("/"), 2000); 
      } else {
        setMsg(data.detail || "Something went wrong");
      }
    } catch {
      setMsg("Something went wrong");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Reset Password</h2>

        <div className="input-group">
          <label>New Password</label>
          <input
            type="password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button 
          onClick={handleReset} 
          disabled={!password || password !== confirmPassword}
        >
        Reset Password
        </button>

        {msg && <p className="error">{msg}</p>}
      </div>
    </div>
  );
}

export default ResetPassword;