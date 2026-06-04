import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, ArrowLeft } from "lucide-react";

function Profile() {
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  
  // ✨ NEW: Actions ke liye individual loading states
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
    setIsUpdating(true); // ✨ Save animation starts

    try {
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
    } finally {
      setIsUpdating(false); // ✨ Save animation stops
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm("Delete your account?");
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
      }
    } catch (err) {
      console.log(err);
      setIsDeleting(false); // ✨ Error ke case mein animation stop karenge
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2 className="page-title">
          <User color="#8b5cf6" size={28} /> Your Profile
        </h2>
        <p className="subtitle">Keep your details updated</p>

        {message && <p className="message">{message}</p>}

        <div className="form-grid">
          <div className="input-group">
            <label>Name</label>
            <input name="name" value={form.name || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input name="email" value={form.email || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Phone</label>
            <input name="phone" value={form.phone || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Hostel (boys/girls)</label>
            <input name="hostel" value={form.hostel || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Block (B1, B2...)</label>
            <input name="block" value={form.block || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>

          <div className="input-group">
            <label>Gender</label>
            <input name="gender" value={form.gender || ""} onChange={handleChange} disabled={isUpdating || isDeleting} />
          </div>
        </div>

        <div className="profile-actions">
          {/* ✨ Updated: Added conditional 'btn-loading' class and disabled state */}
          <button 
            className={`primary-btn ${isUpdating ? "btn-loading" : ""}`} 
            onClick={handleUpdate}
            disabled={isUpdating || isDeleting}
          >
            Save Changes
          </button>

          {/* ✨ Updated: Added conditional 'btn-loading' class and disabled state */}
          <button 
            className={`danger-btn ${isDeleting ? "btn-loading" : ""}`} 
            onClick={handleDelete}
            disabled={isUpdating || isDeleting}
          >
            Delete Account
          </button>
        </div>

        <button 
          className="back-btn" 
          onClick={() => navigate("/dashboard")}
          disabled={isUpdating || isDeleting} // loading ke time navigation disabled rakhein
        >
          <ArrowLeft size={20} /> Back
        </button>
      </div>
    </div>
  );
}

export default Profile;