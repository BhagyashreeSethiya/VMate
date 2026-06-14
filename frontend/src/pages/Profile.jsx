import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, ArrowLeft } from "lucide-react";

function Profile() {
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  
  // ✨ Initial page load state for skeleton UI
  const [isFetching, setIsFetching] = useState(true); 
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setForm(data);
    } catch (err) {
      console.log(err);
    } finally {
      setIsFetching(false); 
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async () => {
    setMessage("");

    // ✨ counseling_phase ko form se nikal liya
    const { name, email, phone, hostel, block, gender, counseling_phase } = form;

    // 🔒 1. Mandatory Fields Guard (counseling_phase bhi add kar diya)
    if (!name?.trim() || !email?.trim() || !hostel?.trim() || !block?.trim() || !gender?.trim() || !counseling_phase?.trim()) {
      setMessage("Failed: Please fill in all the mandatory details before saving.");
      return;
    }

    // 🎓 2. Domain Validation Lock
    if (!email.trim().toLowerCase().endsWith("@vitbhopal.ac.in")) {
      setMessage("Failed: Use only VIT email address.");
      return;
    }

    // 📱 3. Phone Format Regex
    if (phone?.trim()) {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(phone.trim())) {
        setMessage("Failed: Please enter a valid 10-digit mobile number or leave it blank.");
        return;
      }
    }

    // 🏢 4. Standardization Rules (Strict Title Case Sync)
    const trimmedHostel = hostel.trim();
    if (trimmedHostel !== "Boys" && trimmedHostel !== "Girls") {
      setMessage("Failed: Hostel must be 'Boys' or 'Girls'.");
      return;
    }

    const trimmedGender = gender.trim();
    if (trimmedGender !== "Male" && trimmedGender !== "Female" && trimmedGender !== "Other") {
      setMessage("Failed: Gender must be 'Male', 'Female', or 'Other'.");
      return;
    }

    // 🏢 5. Block formatting & Strict Validation
    let cleanBlock = block.trim().toUpperCase();
    
    // Auto-format: e.g., converts "1" to "B1" or "G1"
    if (/^\d+$/.test(cleanBlock)) {
      cleanBlock = (trimmedHostel === "Boys" ? "B" : "G") + cleanBlock;
    }

    const validBoysBlocks = ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8"];
    const validGirlsBlocks = ["G1", "G2", "SB"];

    if (trimmedHostel === "Boys" && !validBoysBlocks.includes(cleanBlock)) {
      setMessage("Failed: Invalid Block. Valid Boys blocks are B1 to B8, and SB.");
      return;
    }

    if (trimmedHostel === "Girls" && !validGirlsBlocks.includes(cleanBlock)) {
      setMessage("Failed: Invalid Block. Valid Girls blocks are G1, G2, and SG.");
      return;
    }

    // ✨ 6. Phase Validation
    const trimmedPhase = counseling_phase.trim();
    if (trimmedPhase !== "Phase 1" && trimmedPhase !== "Phase 2") {
      setMessage("Failed: Counseling Phase must be 'Phase 1' or 'Phase 2'.");
      return;
    }

    setIsUpdating(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          email: email.trim().toLowerCase(),
          phone: phone?.trim() || "", 
          hostel: trimmedHostel,
          gender: trimmedGender,
          block: cleanBlock,
          counseling_phase: trimmedPhase // ✨ Naya field backend ko bhej diya
        }),
      });

      if (res.ok) {
        setMessage("Success: Saved. Your profile is updated."); 
        setForm(prev => ({ ...prev, block: cleanBlock, hostel: trimmedHostel, gender: trimmedGender, counseling_phase: trimmedPhase }));
      } else {
        const data = await res.json();
        setMessage(`Failed: ${data.detail || "Couldn’t update profile."}`);
      }
    } catch (err) {
      console.log(err);
      setMessage("Failed: Something went wrong. Please check network connection.");
    } finally {
      setIsUpdating(false); 
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm("Are you absolutely sure you want to delete your account? This cannot be undone.");
    if (!confirmDelete) return;

    setIsDeleting(true); 
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        localStorage.clear();
        navigate("/");
      } else {
        setMessage("Failed: Account deletion encountered a server error.");
        setIsDeleting(false);
      }
    } catch (err) {
      console.log(err);
      setIsDeleting(false);
      setMessage("Failed: Connection problem. Unable to request account deletion.");
    }
  };

  const isSuccess = message.toLowerCase().includes("success");

  if (isFetching) {
    return (
      <div className="profile-container">
        <div className="profile-card" style={{ position: "relative" }}>
          <div className="skeleton-box" style={{ height: "35px", width: "160px", borderRadius: "8px", marginBottom: "25px" }}></div>
          <div className="skeleton-box" style={{ height: "32px", width: "220px", marginBottom: "10px", borderRadius: "6px" }}></div>
          <div className="skeleton-box" style={{ height: "20px", width: "280px", marginBottom: "30px", borderRadius: "6px" }}></div>
          <div className="form-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="input-group">
                <div className="skeleton-box" style={{ height: "16px", width: "80px", marginBottom: "8px", borderRadius: "4px" }}></div>
                <div className="skeleton-box" style={{ height: "42px", width: "100%", borderRadius: "8px" }}></div>
              </div>
            ))}
          </div>
          <div className="profile-actions" style={{ marginTop: "30px", display: "flex", gap: "15px" }}>
            <div className="skeleton-box" style={{ height: "45px", flex: 1, borderRadius: "8px" }}></div>
            <div className="skeleton-box" style={{ height: "45px", width: "150px", borderRadius: "8px" }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card" style={{ position: "relative" }}>
        
        <button 
          onClick={() => navigate("/dashboard")}
          type="button"
          disabled={isUpdating || isDeleting}
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "#94a3b8", padding: "8px 14px", borderRadius: "8px",
            cursor: (isUpdating || isDeleting) ? "not-allowed" : "pointer", 
            fontSize: "0.85rem", fontWeight: "500",
            marginBottom: "25px", transition: "all 0.2s ease", width: "fit-content"
          }}
          onMouseEnter={(e) => {
            if (isUpdating || isDeleting) return;
            e.currentTarget.style.color = "#8b5cf6"; e.currentTarget.style.borderColor = "rgba(139, 92, 246, 0.3)"; e.currentTarget.style.background = "rgba(139, 92, 246, 0.05)";
          }}
          onMouseLeave={(e) => {
            if (isUpdating || isDeleting) return;
            e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"; e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h2 className="page-title" style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "0" }}>
          <User color="#8b5cf6" size={28} /> Your Profile
        </h2>
        <p className="subtitle">Keep your details updated</p>

        {message && (
          <div
            style={{
              background: isSuccess ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: isSuccess ? "#34d399" : "#f87171",
              border: isSuccess ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
              padding: "12px", borderRadius: "8px", marginBottom: "25px",
              textAlign: "center", fontSize: "0.9rem", fontWeight: "600"
            }}
          >
            {message.replace("Failed: ", "").replace("Success: ", "")}
          </div>
        )}

        <div className="form-grid">
          <div className="input-group">
            <label>Name</label>
            <input name="name" placeholder="John Doe" value={form.name || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Email Address</label>
            <input name="email" placeholder="Use college email id" value={form.email || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>
              Phone Number <span style={{ color: "#a39bb8", fontSize: "0.85em", fontWeight: "normal" }}>(Optional)</span>
            </label>
            <input name="phone" placeholder="9876543210 (Optional)" value={form.phone || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Hostel</label>
            <select name="hostel" value={form.hostel || "Boys"} onChange={handleChange} disabled={isUpdating || isDeleting} className="form-select" style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", color: "white" }}>
              <option value="Boys" style={{ background: "#1e1b4b" }}>Boys Hostel</option>
              <option value="Girls" style={{ background: "#1e1b4b" }}>Girls Hostel</option>
            </select>
          </div>

          <div className="input-group">
            <label>Block (B1-B8, SB, G1, G2)</label>
            <input name="block" placeholder="e.g. B1, SB, G1" value={form.block || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Gender</label>
            <select name="gender" value={form.gender || "Male"} onChange={handleChange} disabled={isUpdating || isDeleting} className="form-select" style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", color: "white" }}>
              <option value="Male" style={{ background: "#1e1b4b" }}>Male</option>
              <option value="Female" style={{ background: "#1e1b4b" }}>Female</option>
              <option value="Other" style={{ background: "#1e1b4b" }}>Other</option>
            </select>
          </div>

          {/* ✨ Dropdown for Counseling Phase */}
          <div className="input-group">
            <label>Counseling Phase</label>
            <select 
              name="counseling_phase" 
              value={form.counseling_phase || "Phase 1"} 
              onChange={handleChange} 
              disabled={isUpdating || isDeleting} 
              className="form-select" 
              style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", color: "white" }}
            >
              <option value="Phase 1" style={{ background: "#1e1b4b" }}>Phase 1</option>
              <option value="Phase 2" style={{ background: "#1e1b4b" }}>Phase 2</option>
            </select>
          </div>
        </div>

        <div className="profile-actions" style={{ marginTop: "30px", display: "flex", gap: "15px" }}>
          <button 
            className={`primary-btn ${isUpdating ? "btn-loading" : ""}`} 
            onClick={handleUpdate}
            disabled={isUpdating || isDeleting}
            style={{ flex: 1 }}
          >
            {isUpdating ? "Saving Changes..." : "Save Changes"}
          </button>

          <button 
            className={`danger-btn ${isDeleting ? "btn-loading" : ""}`} 
            onClick={handleDelete}
            disabled={isUpdating || isDeleting}
            style={{
              padding: "12px 20px", background: "rgba(239, 68, 68, 0.1)", 
              color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.2)", 
              borderRadius: "8px", cursor: "pointer", fontWeight: "600"
            }}
          >
            {isDeleting ? "Deleting..." : "Delete Account"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default Profile;