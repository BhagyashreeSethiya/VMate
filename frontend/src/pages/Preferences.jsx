import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; 
import { Settings, Bed, Home, Brain, ArrowLeft } from "lucide-react"; 

function Preferences() {
  const navigate = useNavigate(); 
  const [form, setForm] = useState({
    sleeping_time: "",
    study_time: "",
    class_timing: "", // ✨ Naya field
    sleep_lighting: "", // ✨ Naya field
    cleanliness_level: "",
    cgpa: "",
    noise_tolerance: "",
    bed_type: "",
    ac_nonac: "",
    bed_style: "",
    personality: "",
  });

  const [hostel, setHostel] = useState("");
  const [block, setBlock] = useState("");
  const [message, setMessage] = useState("");
  
  const [isFetching, setIsFetching] = useState(true); 
  const [loading, setLoading] = useState(false); 

  const token = localStorage.getItem("token");

  const handleChange = (e) => {
    const { name, value } = e.target;

    // 🛑 CGPA Restriction Logic (0 se 10 ke beech)
    if (name === "cgpa") {
      if (value !== "" && (Number(value) > 10 || Number(value) < 0)) {
        return; 
      }
    }

    let updatedForm = { ...form, [name]: value };

    // Reset dependent fields if bed type changes
    if (name === "bed_type") {
      updatedForm.ac_nonac = "";
      updatedForm.bed_style = "";
    }

    setForm(updatedForm);
  };

  useEffect(() => {
    if (!token) {
      setIsFetching(false);
      return;
    }

    const fetchInitialData = async () => {
      try {
        const prefPromise = fetch(`${import.meta.env.VITE_API_URL}/preferences/me`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.ok ? res.json() : null));

        const userPromise = fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.ok ? res.json() : null));

        const [prefData, userData] = await Promise.all([prefPromise, userPromise]);

        if (prefData) setForm(prefData);
        if (userData) {
          setHostel(userData.hostel);
          setBlock(userData.block);
        }
      } catch (err) {
        console.error("Error fetching preferences setup data:", err);
      } finally {
        setIsFetching(false);
      }
    };

    fetchInitialData();
  }, [token]);

  const getBlockGroup = () => {
    if (!block) return "";
    const clean = block.trim().toUpperCase();
    if (clean === "B1") return "B1";
    if (["B2", "B3", "B4", "B5", "B6", "B7", "B8"].includes(clean)) return "B2_B8";
    if (clean === "G1") return "G1";
    if (clean === "G2") return "G2";
    if (clean === "SB") return "SB";
    return "";
  };

  const getAllowedBedTypes = () => {
    const bg = getBlockGroup();
    if (bg === "B1") return ["double", "three", "four", "five", "six", "eight"];
    if (bg === "B2_B8") return ["double", "three", "four"];
    if (bg === "G1") return ["single", "double", "three", "four", "five", "six", "eight"];
    if (bg === "G2") return ["double", "three", "four"];
    if (bg === "SB") return ["single", "double", "three", "four", "five", "six", "eight"];
    return []; 
  };

  const getAllowedOptions = () => {
    const bg = getBlockGroup();
    const bt = form.bed_type;
    const bs = form.bed_style; 
    const ac = form.ac_nonac; 

    if (!bt || !bg) return { ac: [], bedStyle: [] };

    let allowedAC = [];
    let allowedBS = [];

    if (bt === "single") {
      allowedAC = ["NonAC"];
      allowedBS = ["flat"];
    } else if (bt === "double" || bt === "three") {
      allowedAC = ["AC", "NonAC"];
      allowedBS = ["flat"];
    } else if (bt === "four") {
      if (bg === "B1" || bg === "G1") {
        allowedAC = bs === "bunker" ? ["NonAC"] : ["AC", "NonAC"];
        allowedBS = ac === "AC" ? ["flat"] : ["flat", "bunker"];
      } else if (bg === "B2_B8" || bg === "G2" || bg === "SB") {
        allowedAC = ["AC", "NonAC"];
        allowedBS = ["flat", "bunker"];
      }
    } else if (bt === "five" || bt === "eight") {
      allowedAC = ["NonAC"];
      allowedBS = ["flat"];
    } else if (bt === "six") {
      allowedAC = ["AC", "NonAC"];
      allowedBS = ["flat"];
    }

    return { ac: allowedAC, bedStyle: allowedBS };
  };

  const allowed = getAllowedOptions();

  useEffect(() => {
    const allowedBeds = getAllowedBedTypes();
    if (form.bed_type && !allowedBeds.includes(form.bed_type)) {
      setForm((prev) => ({
        ...prev,
        bed_type: "",
        ac_nonac: "",
        bed_style: "",
      }));
    }
  }, [block, form.bed_type]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/preferences/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setMessage("Success: Saved. We'll use this to find better matches.");
      } else {
        const data = await res.json();
        setMessage(`Failed: ${data.detail || "Failed to save preferences."}`);
      }
    } catch (err) {
      console.error(err);
      setMessage("Failed: Network error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = message.toLowerCase().includes("success");

  if (isFetching) {
    return (
      <div className="pref-container">
        <div className="pref-card" style={{ position: "relative" }}>
          <div className="skeleton-box" style={{ height: "35px", width: "160px", borderRadius: "8px", marginBottom: "25px" }}></div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "35px" }}>
            <div className="skeleton-box" style={{ height: "32px", width: "240px", marginBottom: "10px", borderRadius: "6px" }} ></div>
            <div className="skeleton-box" style={{ height: "18px", width: "340px", borderRadius: "4px" }} ></div>
          </div>

          {[1, 2, 3].map((sectionIndex) => (
            <div key={sectionIndex} className="pref-section" style={{ marginBottom: "25px" }}>
              <div className="skeleton-box" style={{ height: "24px", width: "130px", marginBottom: "15px", borderRadius: "4px" }}></div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" }}>
                {[1, 2, 3].map((inputIndex) => (
                  <div key={inputIndex} className="input-group">
                    <div className="skeleton-box" style={{ height: "15px", width: "90px", marginBottom: "8px", borderRadius: "4px" }}></div>
                    <div className="skeleton-box" style={{ height: "42px", width: "100%", borderRadius: "8px" }}></div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="skeleton-box" style={{ height: "46px", width: "100%", borderRadius: "8px", marginTop: "15px" }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="pref-container">
      <div className="pref-card" style={{ position: "relative" }}>
        
        <button 
          onClick={() => navigate("/dashboard")}
          type="button"
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "#94a3b8", padding: "8px 14px", borderRadius: "8px",
            cursor: "pointer", fontSize: "0.85rem", fontWeight: "500",
            marginBottom: "25px", transition: "all 0.2s ease", width: "fit-content"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#8b5cf6"; e.currentTarget.style.borderColor = "rgba(139, 92, 246, 0.3)"; e.currentTarget.style.background = "rgba(139, 92, 246, 0.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"; e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginTop: "0" }}>
          <Settings color="#8b5cf6" size={28} /> Your Preferences
        </h2>
        <p className="subtitle" style={{ textAlign: "center" }}>
          Tell us how you live so we can match you better
        </p>

        <form onSubmit={handleSubmit}>
          
          <div className="pref-section">
            <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Bed size={20} color="#a39bb8" /> Lifestyle
            </h3>

            <div className="input-group">
              <label>Sleeping Time</label>
              <select name="sleeping_time" value={form.sleeping_time} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="early">Early (before 11 PM)</option>
                <option value="normal">Normal (11 PM – 1 AM)</option>
                <option value="late">Late (after 1 AM)</option>
              </select>
            </div>

            <div className="input-group">
              <label>Study Time</label>
              <select name="study_time" value={form.study_time} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="morning">Morning (6 AM – 12 PM)</option>
                <option value="afternoon">Afternoon (12 PM – 5 PM)</option>
                <option value="evening">Evening (5 PM – 9 PM)</option>
                <option value="night">Night (9 PM – 1 AM)</option>
                <option value="late night">Late Night (1 AM – 3 AM)</option>
                <option value="flexible">Flexible Hours</option> 
                <option value="exam_only">Exam time only</option>
              </select>
            </div>

            {/* ✨ Naya Class Timing Field */}
            <div className="input-group">
              <label>Class Timings</label>
              <select name="class_timing" value={form.class_timing} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="before_lunch">Before Lunch</option>
                <option value="after_lunch">After Lunch</option>
                <option value="mixed">Mixed</option>
                <option value="flexible">Flexible (can vary from sem to sem)</option>
              </select>
            </div>

            {/* ✨ Naya Sleep Lighting Field */}
            <div className="input-group">
              <label>Sleep Lighting</label>
              <select name="sleep_lighting" value={form.sleep_lighting} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="zero_light">Needs Zero Light</option>
                <option value="study_lamp">Study Lamp Okay</option>
                <option value="tubelight_ok">Okay with Tubelight (only when needed)</option>
                <option value="exam_only">Study Lamp Okay (exams/urgent work only)</option>
              </select>
            </div>

            <div className="input-group">
              <label>Cleanliness</label>
              <select name="cleanliness_level" value={form.cleanliness_level} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="low">Low (messy)</option>
                <option value="medium">Medium (manageable)</option>
                <option value="high">High (very clean)</option>
              </select>
            </div>
          </div>

          <div className="pref-section">
            <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Home size={20} color="#a39bb8" /> Room
            </h3>

            <div className="input-group">
              <label>Bed Type</label>
              <select name="bed_type" value={form.bed_type} onChange={handleChange} required>
                <option value="">Select</option>
                {getAllowedBedTypes().map((type) => (
                  <option key={type} value={type}>
                    {type === "single" && "Single (1 sharing)"}
                    {type === "double" && "Double (2 sharing)"}
                    {type === "three" && "Triple (3 sharing)"}
                    {type === "four" && "Four (4 sharing)"}
                    {type === "five" && "Five (5 sharing)"}
                    {type === "six" && "Six (6 sharing)"}
                    {type === "eight" && "Eight (8 sharing)"}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label>AC Preference</label>
              <select
                name="ac_nonac"
                value={form.ac_nonac}
                onChange={handleChange}
                disabled={!form.bed_type}
                required={!!form.bed_type}
              >
                <option value="">Select</option>
                {allowed.ac.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === "AC" ? "AC (air conditioned)" : "Non-AC"}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label>Bed Style</label>
              <select
                name="bed_style"
                value={form.bed_style}
                onChange={handleChange}
                disabled={!form.bed_type}
                required={!!form.bed_type}
              >
                <option value="">Select</option>
                {allowed.bedStyle.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === "flat" ? "Flat (normal)" : "Bunker (upper/lower)"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pref-section">
            <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Brain size={20} color="#a39bb8" /> Personal
            </h3>

            <div className="input-group">
              <label>Personality</label>
              <select name="personality" value={form.personality} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="introvert">Introvert (quiet)</option>
                <option value="extrovert">Extrovert (social)</option>
                <option value="ambivert">Ambivert (balanced)</option>
              </select>
            </div>

            <div className="input-group">
              <label>Noise Tolerance</label>
              <select name="noise_tolerance" value={form.noise_tolerance} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="low">Low (needs silence)</option>
                <option value="medium">Medium (some noise ok)</option>
                <option value="high">High (no issue)</option>
              </select>
            </div>

            <div className="input-group">
              <label>CGPA</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                name="cgpa"
                value={form.cgpa}
                onChange={handleChange}
                placeholder="e.g. 8.5"
                required
              />
            </div>
          </div>

          {message && (
            <div
              style={{
                background: isSuccess ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
                color: isSuccess ? "#34d399" : "#f87171",
                border: isSuccess ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
                padding: "12px", borderRadius: "8px", marginBottom: "20px",
                textAlign: "center", fontWeight: "600", fontSize: "0.95rem"
              }}
            >
              {message.replace("Failed: ", "").replace("Success: ", "")}
            </div>
          )}

          <button 
            type="submit" 
            className={`primary-btn ${loading ? "btn-loading" : ""}`} 
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? "Saving Preferences..." : "Save Preferences"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Preferences;  
