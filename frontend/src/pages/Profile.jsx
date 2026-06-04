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
    }  finally {
      // ✨ Data aa gaya (ya error aa gaya), ab skeleton hatado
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

    // Destructure variables for clean validation lookup
    const { name, email, phone, hostel, block, gender } = form;

    // 🔒 1. Mandatory Fields Guard
    if (!name?.trim() || !email?.trim() || !hostel?.trim() || !block?.trim() || !gender?.trim()) {
      setMessage("Failed: Please fill in all the mandatory details before saving.");
      return;
    }

    // 🎓 2. Domain Validation Lock
    if (!email.trim().toLowerCase().endsWith("@vitbhopal.ac.in")) {
      setMessage("Failed: Use only VIT email address.");
      return;
    }

    // 📱 3. Phone Format Regex (Check only if the user has entered something)
    if (phone?.trim()) {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(phone.trim())) {
        setMessage("Failed: Please enter a valid 10-digit mobile number or leave it blank.");
        return;
      }
    }

    // 🏢 4. Standardization Rules for Hostel and Gender
    const normalizedHostel = hostel.trim().toLowerCase();
    if (normalizedHostel !== "boys" && normalizedHostel !== "girls") {
      setMessage("Failed: Hostel input must be exactly 'boys' or 'girls'.");
      return;
    }

    const normalizedGender = gender.trim().toLowerCase();
    if (normalizedGender !== "male" && normalizedGender !== "female") {
      setMessage("Failed: Gender input must be exactly 'male' or 'female'.");
      return;
    }

    // 🏢 5. Block formatting & Strict Validation
    let cleanBlock = block.trim().toUpperCase();
    
    // Auto-format: If user types just "1", convert to "B1" or "G1" based on hostel selection
    if (/^\d+$/.test(cleanBlock)) {
      cleanBlock = (normalizedHostel === "boys" ? "B" : "G") + cleanBlock;
    }

    const validBoysBlocks = ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8", "SB"];
    const validGirlsBlocks = ["G1", "G2", "SG"];

    if (normalizedHostel === "boys" && !validBoysBlocks.includes(cleanBlock)) {
      setMessage("Failed: Invalid Block. Valid Boys blocks are B1 to B8, and SB.");
      return;
    }

    if (normalizedHostel === "girls" && !validGirlsBlocks.includes(cleanBlock)) {
      setMessage("Failed: Invalid Block. Valid Girls blocks are G1, G2, and SG.");
      return;
    }

    setIsUpdating(true); // ✨ Save animation starts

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
          phone: phone?.trim() || "", // Send trimmed phone or empty string
          hostel: normalizedHostel,
          gender: normalizedGender,
          block: cleanBlock // Updated with clean formatted block
        }),
      });

      if (res.ok) {
        setMessage("Success: Saved. Your profile is updated."); 
        // Local state ko bhi sync kar dete hain taaki input field updated dikhe
        setForm(prev => ({ ...prev, block: cleanBlock }));
      } else {
        const data = await res.json();
        setMessage(`Failed: ${data.detail || "Couldn’t update profile."}`);
      }
    } catch (err) {
      console.log(err);
      setMessage("Failed: Something went wrong. Please check network connection.");
    } finally {
      setIsUpdating(false); // ✨ Save animation stops
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm("Are you absolutely sure you want to delete your account? This cannot be undone.");
    if (!confirmDelete) return;

    setIsDeleting(true); // ✨ Delete animation starts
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

  // ==========================================================================
  // ✨ SKELETON UI: Page load hone se pehle yeh dikhega
  // ==========================================================================
  if (isFetching) {
    return (
      <div className="profile-container">
        <div className="profile-card" style={{ position: "relative" }}>
          
          {/* Skeleton Back Button */}
          <div className="skeleton-box" style={{ height: "35px", width: "160px", borderRadius: "8px", marginBottom: "25px" }}></div>

          {/* Skeleton Headers */}
          <div className="skeleton-box" style={{ height: "32px", width: "220px", marginBottom: "10px", borderRadius: "6px" }}></div>
          <div className="skeleton-box" style={{ height: "20px", width: "280px", marginBottom: "30px", borderRadius: "6px" }}></div>

          {/* Skeleton Form Grid */}
          <div className="form-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="input-group">
                <div className="skeleton-box" style={{ height: "16px", width: "80px", marginBottom: "8px", borderRadius: "4px" }}></div>
                <div className="skeleton-box" style={{ height: "42px", width: "100%", borderRadius: "8px" }}></div>
              </div>
            ))}
          </div>

          {/* Skeleton Buttons */}
          <div className="profile-actions" style={{ marginTop: "30px", display: "flex", gap: "15px" }}>
            <div className="skeleton-box" style={{ height: "45px", flex: 1, borderRadius: "8px" }}></div>
            <div className="skeleton-box" style={{ height: "45px", width: "150px", borderRadius: "8px" }}></div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // ✨ ORIGINAL UI: Data aane ke baad main page render hoga
  // ==========================================================================
  return (
    <div className="profile-container">
      <div className="profile-card" style={{ position: "relative" }}>
        
        {/* ✨ Premium Back Navigation Trigger */}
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
            e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"; e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h2 className="page-title" style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "0" }}>
          <User color="#8b5cf6" size={28} /> Your Profile
        </h2>
        <p className="subtitle">Keep your details updated</p>

        {/* ✨ Upgraded Glassmorphism Message Box */}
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
            <label>Hostel (boys/girls)</label>
            <input name="hostel" placeholder="boys or girls" value={form.hostel || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Block (B1-B8, SB, G1, G2, SG)</label>
            <input name="block" placeholder="e.g. B1, SB, G1" value={form.block || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Gender (male/female)</label>
            <input name="gender" placeholder="male or female" value={form.gender || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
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