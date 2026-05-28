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

  const token = localStorage.getItem("token");

  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedForm = { ...form, [name]: value };

    // reset dependent fields
    if (name === "bed_type") {
      updatedForm.ac_nonac = "";
      updatedForm.bed_style = "";
    }

    setForm(updatedForm);
  };

  // 🔹 Fetch preferences + user info
  useEffect(() => {
    // ✨ Hardcoded IP replaced
    fetch(`${import.meta.env.VITE_API_URL}/preferences/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data) setForm(data);
      });

    // ✨ Hardcoded IP replaced
    fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setHostel(data.hostel);
        setBlock(data.block);
      });
  }, []);

  // 🔹 Bed type rules
  const getAllowedBedTypes = () => {
    // GIRLS LOGIC
    if (hostel === "girls") {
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

    // 🔹 SAME RULES FOR BOTH BOYS & GIRLS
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

  // ✅ UX FIX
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
  }, [hostel, block]);

  const handleSubmit = async () => {
    setMessage("");

    // ✨ Hardcoded IP replaced
    await fetch(`${import.meta.env.VITE_API_URL}/preferences/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });

    // ✨ Removed emoji from success message for consistency
    setMessage("Saved. We'll use this to find better matches.");
  };

  return (
    <div className="pref-container">
      <div className="pref-card">
        {/* ✨ Replaced ⚙️ with Settings icon, matching dashboard styling */}
        <h2 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Settings color="#8b5cf6" size={28} /> Your Preferences
        </h2>
        <p className="subtitle">
          Tell us how you live so we can match you better
        </p>

        {/* ❌ PEHLE MESSAGE YAHAN THA, AB UTAR KE NEECHE CHALA GAYA */}

        {/* Lifestyle */}
        <div className="pref-section">
          {/* ✨ Replaced 🛌 with Bed icon */}
          <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Bed size={20} color="#a39bb8" /> Lifestyle
          </h3>

          <div className="input-group">
            <label>Sleeping Time</label>
            <select name="sleeping_time" value={form.sleeping_time} onChange={handleChange}>
              <option value="">Select</option>
              <option value="early">Early (before 11 PM)</option>
              <option value="normal">Normal (11 PM – 1 AM)</option>
              <option value="late">Late (after 1 AM)</option>
            </select>
          </div>

          <div className="input-group">
            <label>Study Time</label>
            <select name="study_time" value={form.study_time} onChange={handleChange}>
              <option value="">Select</option>
              <option value="morning">Morning (6 AM – 12 PM)</option>
              <option value="afternoon">Afternoon (12 PM – 5 PM)</option>
              <option value="evening">Evening (5 PM – 9 PM)</option>
              <option value="night">Night (9 PM – 1 AM)</option>
              <option value="late night">Late Night (1 AM – 3 AM)</option>
            </select>
          </div>

          <div className="input-group">
            <label>Cleanliness</label>
            <select name="cleanliness_level" value={form.cleanliness_level} onChange={handleChange}>
              <option value="">Select</option>
              <option value="low">Low (messy)</option>
              <option value="medium">Medium (manageable)</option>
              <option value="high">High (very clean)</option>
            </select>
          </div>
        </div>

        {/* Room */}
        <div className="pref-section">
           {/* ✨ Replaced 🏠 with Home icon */}
          <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Home size={20} color="#a39bb8" /> Room
          </h3>

          <div className="input-group">
            <label>Bed Type</label>
            <select name="bed_type" value={form.bed_type} onChange={handleChange}>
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

        {/* Personal */}
        <div className="pref-section">
          {/* ✨ Replaced 🧠 with Brain icon */}
          <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Brain size={20} color="#a39bb8" /> Personal
          </h3>

          <div className="input-group">
            <label>Personality</label>
            <select name="personality" value={form.personality} onChange={handleChange}>
              <option value="">Select</option>
              <option value="introvert">Introvert (quiet)</option>
              <option value="extrovert">Extrovert (social)</option>
              <option value="ambivert">Ambivert (balanced)</option>
            </select>
          </div>

          <div className="input-group">
            <label>Noise Tolerance</label>
            <select name="noise_tolerance" value={form.noise_tolerance} onChange={handleChange}>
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
              name="cgpa"
              value={form.cgpa}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* ✨ NAYA: Message ab button ke bilkul upar render hoga spacing ke saath */}
        {message && (
          <div
            style={{
              background: message.toLowerCase().includes("saved") ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
              color: message.toLowerCase().includes("saved") ? "#10b981" : "#ef4444",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
              textAlign: "center",
              fontWeight: "600",
              border: message.toLowerCase().includes("saved") ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(239, 68, 68, 0.2)",
              width: "100%",
            }}
          >
            {message}
          </div>
        )}

        <button className="primary-btn" onClick={handleSubmit}>
          Save Preferences
        </button>
      </div>
    </div>
  );
}

export default Preferences;