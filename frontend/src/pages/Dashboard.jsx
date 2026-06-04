import { useNavigate } from "react-router-dom";
import { User, Lock, Settings, Heart, Users, Mail, Key, LogOut } from "lucide-react"; // ✨ Added LogOut icon for button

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
        <button className="logout-btn" onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
          <LogOut size={16} /> Logout
        </button>
      </div>

      {/* User Dashboard */}
      {role === "user" && (
        <div className="card-grid">
          <div className="dash-card" onClick={() => navigate("/profile")}>
            <h3 >
              <User color="#8b5cf6" size={24} /> Profile
            </h3>
            <p>View and update your profile</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/change-password")}>
            <h3 >
              <Lock color="#8b5cf6" size={24} /> Change Password
            </h3>
            <p>Update your account password</p>
          </div>
          
          <div className="dash-card" onClick={() => navigate("/preferences")}>
            <h3 >
              <Settings color="#8b5cf6" size={24} /> Preferences
            </h3>
            <p>Set your roommate preferences</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/matches")}>
            <h3 >
              <Heart color="#ef4444" size={24} /> Matches
            </h3>
            <p>Find compatible roommates</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/requests")}>
            <h3 >
              <Mail color="#8b5cf6" size={24} /> Connections
            </h3>
            <p>Manage your requests</p>
          </div>
        </div>
      )}

      {/* Admin Dashboard */}
      {role === "admin" && (
        <div className="card-grid">
          <div className="dash-card" onClick={() => navigate("/admin/users")}>
            <h3 >
              <Users color="#8b5cf6" size={24} /> Users
            </h3>
            <p>Manage all users</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/admin/matches")}>
            <h3 >
              <Heart color="#ef4444" size={24} /> Matches
            </h3>
            <p>View compatibility between students</p>
          </div>

          <div className="dash-card" onClick={() => navigate("/admin/reset-password")}>
            <h3 >
              <Key color="#8b5cf6" size={24} /> Reset User Password
            </h3>
            <p>Generate password reset links for users</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;