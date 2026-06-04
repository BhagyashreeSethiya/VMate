import { useState, useEffect } from "react";
// ✨ Imported matching Lucide icons based on your emojis
import { Settings, Bed, Home, Brain } from "lucide-react";

function Preferences() {
  const [form, setForm] = useState({
    sleeping_time: "",
    study_time: "",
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
  const [loading, setLoading] = useState(false); // ✨ NEW: Loading state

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

    // Reset dependent fields
    if (name === "bed_type") {
      updatedForm.ac_nonac = "";
      updatedForm.bed_style = "";
    }

    setForm(updatedForm);
  };

  // 🔹 Fetch preferences + user info
  useEffect(() => {
    if (!token) return;

    fetch(`${import.meta.env.VITE_API_URL}/preferences/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setForm(data);
      })
      .catch((err) => console.error("Error fetching preferences:", err));

    fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setHostel(data.hostel);
          setBlock(data.block);
        }
      })
      .catch((err) => console.error("Error fetching user info:", err));
  }, [token]);

  // 🔹 Bed type rules
  const getAllowedBedTypes = () => {
    if (hostel.toLowerCase() === "girls") {
      if (block === "G1" || block === "1" || block === "block1") {
        return ["single", "double", "three", "four", "five", "six", "eight"];
      }
      if (block === "G2" || block === "2" || block === "block2") {
        return ["double", "three", "four"];
      }
    }

    if (block === "B1" || block === "1" || block === "block1") {
      return ["single", "double", "three", "four", "five", "six", "eight"];
    }

    return ["double", "three", "four"];
  };

  // 🔹 AC + Bed style rules
  const getAllowedOptions = () => {
    const bt = form.bed_type;
    if (!bt) return { ac: [], bedStyle: [] };

    switch (bt) {
      case "single":
        return { ac: ["NonAC"], bedStyle: ["flat"] };
      case "double":
      case "three":
        return { ac: ["AC", "NonAC"], bedStyle: ["flat"] };
      case "four":
        return { 
          ac: form.bed_style === "bunker" ? ["NonAC"] : ["AC", "NonAC"],
          bedStyle: ["flat", "bunker"]
        };
      case "five":
        return { ac: ["NonAC"], bedStyle: ["flat"] };
      case "six":
        return { ac: ["AC", "NonAC"], bedStyle: ["flat"] };
      case "eight":
        return { ac: ["NonAC"], bedStyle: ["flat"] };
      default:
        return { ac: [], bedStyle: [] };
    }
  };

  const allowed = getAllowedOptions();

  // ✅ UX FIX: Validate bed selection when block/hostel loads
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
  }, [hostel, block, form.bed_type]);

  // ✨ UPGRADED: Semantic submission with error handling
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
        setMessage("Saved. We'll use this to find better matches.");
      } else {
        const data = await res.json();
        setMessage(data.detail || "Failed to save preferences.");
      }
    } catch (err) {
      console.error(err);
      setMessage("Network error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = message.toLowerCase().includes("saved");

  return (
    <div className="pref-container">
      <div className="pref-card">
        <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          <Settings color="#8b5cf6" size={28} /> Your Preferences
        </h2>
        <p className="subtitle">
          Tell us how you live so we can match you better
        </p>

        {/* ✨ NAYA: Semantic Form wrapper */}
        <form onSubmit={handleSubmit}>
          
          {/* Lifestyle Section */}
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
                <option value="exam_only">Exam time only</option>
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

          {/* Room Section */}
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

          {/* Personal Section */}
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

          {/* Dynamic Message Box */}
          {message && (
            <div
              style={{
                background: isSuccess ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
                color: isSuccess ? "#10b981" : "#ef4444",
                border: isSuccess ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(239, 68, 68, 0.2)",
                padding: "12px",
                borderRadius: "8px",
                marginBottom: "20px",
                textAlign: "center",
                fontWeight: "600",
                fontSize: "0.95rem"
              }}
            >
              {message}
            </div>
          )}

          <button 
            type="submit" 
            className="primary-btn" 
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