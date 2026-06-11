import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; 
import { Sparkles, User, Home, Eye, EyeOff } from "lucide-react";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    hostel: "", // Initially empty to force selection
    block: "",
    gender: "", // Initially empty to force selection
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

  const handleRegister = async (e) => {
    e.preventDefault(); 
    setLoading(true);
    setMessage("");

    const { name, email, password, hostel, block, gender } = form;

    // 🔒 1. Mandatory Fields Guard
    if (!name.trim() || !email.trim() || !password.trim() || !block.trim() || !hostel || !gender) {
      setMessage("Failed: All fields are mandatory. Please fill them out.");
      setLoading(false);
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    // 🎓 2. Domain & Student Validation Lock
    // Strict Regex: name(only alphabets) . batch(2 digits) branch(letters) rollNo(digits) @domain
    const studentEmailRegex = /^[a-z]+\.\d{2}[a-z]+\d+@vitbhopal\.ac\.in$/;

    if (!studentEmailRegex.test(cleanEmail)) {
      setMessage("Failed: Only valid VIT student emails are allowed (e.g., firstname.24bce10000@vitbhopal.ac.in).");
      setLoading(false);
      return;
    }

    // 🔑 3. Password Strength/Validity
    if (password.trim().length < 6) {
      setMessage("Failed: Password must be at least 6 characters long.");
      setLoading(false);
      return;
    }

    // 🏢 4. Block formatting & Strict Validation
    let cleanBlock = block.trim().toUpperCase();
    
    if (/^\d+$/.test(cleanBlock)) {
      cleanBlock = (hostel === "Boys" ? "B" : "G") + cleanBlock;
    }

    const validBoysBlocks = ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8"];
    const validGirlsBlocks = ["G1", "G2", "SB"];

    if (hostel === "Boys" && !validBoysBlocks.includes(cleanBlock)) {
      setMessage("Failed: Invalid Block. Valid Boys blocks are B1 to B8, and SB.");
      setLoading(false);
      return;
    }

    if (hostel === "Girls" && !validGirlsBlocks.includes(cleanBlock)) {
      setMessage("Failed: Invalid Block. Valid Girls blocks are G1, G2, and SG.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: name.trim(),
          email: cleanEmail,
          block: cleanBlock
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // ✨ CHANGE HERE: Catching the dynamic message from FastAPI backend
        setMessage(`Success: ${data.message || "Registered successfully!"}`);
        setForm({ name: "", email: "", password: "", hostel: "", block: "", gender: "" });
      } else {
        setMessage(`Failed: ${data.detail || "Registration failed. Try again."}`);
      }
    } catch (err) {
      console.error(err);
      setMessage("Failed: Something went wrong. Check your network connection.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = message.toLowerCase().includes("success");

  return (
    <div className="auth-container">
      <div className="auth-card register-card">
        
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          Create Account <Sparkles color="#8b5cf6" size={28} />
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Join and find your ideal roommate</p>

        {message && (
          <div
            style={{
              background: isSuccess ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: isSuccess ? "#34d399" : "#f87171",
              border: isSuccess ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
              padding: "12px", borderRadius: "8px", marginBottom: "20px",
              textAlign: "center", fontWeight: "600", fontSize: "0.9rem", lineHeight: "1.4"
            }}
          >
            {message.replace("Failed: ", "").replace("Success: ", "")}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div className="form-row">
            
            {/* COLUMN 1: Basic Information */}
            <div className="form-col">
              <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <User size={20} color="#a39bb8" /> Basic Info
              </h3>

              <div className="input-group">
                <label>Name</label>
                <input 
                  name="name" 
                  placeholder="Enter your full name" 
                  value={form.name} 
                  onChange={handleChange} 
                  disabled={loading}
                />
              </div>

              <div className="input-group">
                <label>Email</label>
                <input 
                  name="email" 
                  type="email" 
                  placeholder="Enter your VIT email" 
                  value={form.email} 
                  onChange={handleChange} 
                  disabled={loading}
                />
              </div>

              <div className="input-group">
                <label>Password</label>
                <div className="password-input-wrapper" style={{ position: "relative" }}>
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
                  >
                    {showPassword ? <EyeOff size={18} color="#a39bb8" /> : <Eye size={18} color="#a39bb8" />}
                  </button>
                </div>
              </div>
            </div>

            {/* COLUMN 2: College & Location Specifics */}
            <div className="form-col">
              <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Home size={20} color="#a39bb8" /> Hostel Details
              </h3>

              <div className="input-group">
                <label>Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange} className="form-select" disabled={loading}>
                  <option value="" disabled>Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="input-group">
                <label>Hostel Type</label>
                <select name="hostel" value={form.hostel} onChange={handleChange} className="form-select" disabled={loading}>
                  <option value="" disabled>Select Hostel</option>
                  <option value="Boys">Boys Hostel</option>
                  <option value="Girls">Girls Hostel</option>
                </select>
              </div>

              <div className="input-group">
                <label>Block</label>
                <input 
                  name="block" 
                  placeholder="e.g., B1, B2, G1, SB" 
                  value={form.block} 
                  onChange={handleChange} 
                  disabled={loading}
                />
              </div>
            </div>

          </div>

          <button 
            type="submit" 
            className={`primary-btn ${loading ? "btn-loading" : ""}`} 
            disabled={loading}
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="footer-text" style={{ marginTop: "25px", textAlign: "center", color: "#94a3b8", fontSize: "0.9rem" }}>
          Already have an account?{" "}
          <Link to="/" style={{ color: "#8b5cf6", fontWeight: "600", textDecoration: "none", marginLeft: "5px" }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;