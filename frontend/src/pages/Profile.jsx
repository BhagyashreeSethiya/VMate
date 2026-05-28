import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// ✨ Only necessary icons imported
import { User, ArrowLeft } from "lucide-react";

function Profile() {
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setForm(data);
    } catch (err) {
      console.log(err);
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

    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setMessage("Saved. Your profile is updated."); 
      } else {
        setMessage("Couldn’t update profile.");
      }
    } catch (err) {
      console.log(err);
      setMessage("Something went wrong");
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm("Delete your account?");
    if (!confirmDelete) return;

    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        localStorage.clear();
        navigate("/");
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-card">
        {/* ✨ Updated to match Dashboard's exact icon setup: placed first, matching color & size */}
        <h2 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <User color="#8b5cf6" size={28} /> Your Profile
        </h2>
        <p className="subtitle">Keep your details updated</p>

        {message && <p className="message">{message}</p>}

        <div className="form-grid">
          <div className="input-group">
            <label>Name</label>
            <input name="name" value={form.name || ""} onChange={handleChange} />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input name="email" value={form.email || ""} onChange={handleChange} />
          </div>

          <div className="input-group">
            <label>Phone</label>
            <input name="phone" value={form.phone || ""} onChange={handleChange} />
          </div>

          <div className="input-group">
            <label>Hostel (boys/girls)</label>
            <input name="hostel" value={form.hostel || ""} onChange={handleChange} />
          </div>

          <div className="input-group">
            <label>Block (B1, B2...)</label>
            <input name="block" value={form.block || ""} onChange={handleChange} />
          </div>

          <div className="input-group">
            <label>Gender</label>
            <input name="gender" value={form.gender || ""} onChange={handleChange} />
          </div>
        </div>

        <div className="profile-actions">
          <button className="primary-btn" onClick={handleUpdate}>
            Save Changes
          </button>

          <button className="danger-btn" onClick={handleDelete}>
            Delete Account
          </button>
        </div>

        {/* ✨ Kept clean, matching layout flow symmetrically */}
        <button 
          className="back-btn" 
          onClick={() => navigate("/dashboard")}
          style={{ display: "flex", alignItems: "center", gap: "10px" }}
        >
          <ArrowLeft size={20} /> Back
        </button>
      </div>
    </div>
  );
}

export default Profile;