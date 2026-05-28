import { useState } from "react";
import { Link } from "react-router-dom";
// ✨ Imported Lucide icons for a premium look
import { Sparkles, User, Home, Eye, EyeOff } from "lucide-react";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    hostel: "Boys", 
    block: "",
    gender: "Male",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async () => {
    setLoading(true);
    setMessage("");

    if (!form.email.trim().endsWith("@vitbhopal.ac.in")) {
      setMessage("Only VIT Bhopal email addresses are allowed");
      setLoading(false);
      return;
    }

    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(data.message || "Registered successfully! Check your email to verify your account.");
      } else {
        setMessage(data.detail || "Registration failed");
      }
    } catch (err) {
      setMessage("Something went wrong");
    }

    setLoading(false);
  };

  // Success ya Error ke hisaab se class decide karna
  const messageClass = message.toLowerCase().includes("success") ? "message-success" : "message-error";

  return (
    <div className="login-container">
      {/* 🔹 "register-card" extra class add ki width badhane ke liye */}
      <div className="login-card register-card">
        {/* ✨ Replaced ✨ emoji */}
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          Create Account <Sparkles color="#8b5cf6" size={28} />
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Join and find your ideal roommate</p>

        {message && <div className={`message-box ${messageClass}`}>{message}</div>}

        {/* 🔹 2-Column Layout */}
        <div className="form-row">
          
          {/* COLUMN 1 */}
          <div className="form-col">
            {/* ✨ Replaced 👤 emoji */}
            <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <User size={20} color="#a39bb8" /> Basic Info
            </h3>

            <div className="input-group">
              <label>Name</label>
              <input name="name" placeholder="Enter your full name" value={form.name} onChange={handleChange} />
            </div>

            <div className="input-group">
              <label>Email</label>
              <input name="email" type="email" placeholder="Enter college email id" value={form.email} onChange={handleChange} />
            </div>

            <div className="input-group password-group" style={{ position: "relative" }}>
              <label>Password</label>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
              />
              {/* ✨ Bonus: Eye icon instead of plain text for Show/Hide */}
              <button
                type="button"
                className="eye-btn-text"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 0
                }}
              >
                {showPassword ? <EyeOff size={20} color="#a39bb8" /> : <Eye size={20} color="#a39bb8" />}
              </button>
            </div>
          </div>

          {/* COLUMN 2 */}
          <div className="form-col">
            {/* ✨ Replaced 🏠 emoji */}
            <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Home size={20} color="#a39bb8" /> Hostel Details
            </h3>

            <div className="input-group">
              <label>Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="form-select">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="input-group">
              <label>Hostel Type</label>
              <select name="hostel" value={form.hostel} onChange={handleChange} className="form-select">
                <option value="Boys">Boys Hostel</option>
                <option value="Girls">Girls Hostel</option>
              </select>
            </div>

            <div className="input-group">
              <label>Block</label>
              <input name="block" placeholder="e.g., B1, B2" value={form.block} onChange={handleChange} />
            </div>
          </div>

        </div>

        <button type="button" className="primary-btn" onClick={handleRegister} disabled={loading} style={{ marginTop: "20px" }}>
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="footer-text" style={{ textAlign: "center", marginTop: "15px" }}>
          Already have an account? <Link to="/">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;