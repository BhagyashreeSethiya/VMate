import { useNavigate } from "react-router-dom";
import { User, Lock, Settings, Heart, Users, Mail, Key } from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* User Dashboard */}
      {role === "user" && (
        <div className="card-grid">
          <div className="dash-card" onClick={() => navigate("/profile")}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <User color="#8b5cf6" size={28} /> Profile
            </h3>
            <p>View and update your profile</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/change-password")}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Lock color="#8b5cf6" size={28} /> Change Password
            </h3>
            <p>Update your account password</p>
          </div>
          
          <div className="dash-card" onClick={() => navigate("/preferences")}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Settings color="#8b5cf6" size={28} /> Preferences
            </h3>
            <p>Set your roommate preferences</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/matches")}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Heart color="#ef4444" size={28} /> Matches
            </h3>
            <p>Find compatible roommates</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/requests")}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Mail color="#8b5cf6" size={28} /> Connections
            </h3>
            <p>Manage your requests</p>
          </div>
        </div>
      )}

      {/* Admin Dashboard */}
      {role === "admin" && (
        <div className="card-grid">
          <div className="dash-card" onClick={() => navigate("/admin/users")}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Users color="#8b5cf6" size={28} /> Users
            </h3>
            <p>Manage all users</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/admin/matches")}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Heart color="#ef4444" size={28} /> Matches
            </h3>
            <p>View compatibility between students</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/admin/reset-password")}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Key color="#8b5cf6" size={28} /> Reset User Password
            </h3>
            <p>Generate password reset links for users</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;