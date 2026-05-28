import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// ✨ Imported Lucide icons to replace all emojis
import { 
  Users, 
  ChevronLeft, 
  ChevronRight, 
  Moon, 
  BookOpen, 
  Sparkles, 
  GraduationCap, 
  Volume2, 
  Bed, 
  Snowflake, 
  BedDouble, 
  Smile 
} from "lucide-react";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  // ✨ NAYI STATES: Frontend Pagination ke liye
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 6; // Ek page par kitne users dikhane hain

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.clear();
        navigate("/");
        return;
      }

      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
      setUsers([]);
    }
  };

  // 🔍 Search Handling (Reset page to 1 when searching)
  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1); // Jab bhi kuch type ho, page 1 par wapas aao
  };

  // 1. Pehle users ko filter karo search query ke hisaab se
  const filteredUsers = users.filter((user) => {
    const q = search.toLowerCase();
    return (
      user.name?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q) ||
      user.block?.toLowerCase().includes(q)
    );
  });

  // ✨ 2. Pagination Logic: Filtered users ko slice karo current page ke hisaab se
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage) || 1;
  const startIndex = (currentPage - 1) * usersPerPage;
  const currentUsers = filteredUsers.slice(startIndex, startIndex + usersPerPage);

  return (
    <div className="admin-container">
      {/* ✨ Replaced 👥 emoji */}
      <h2 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Users color="#8b5cf6" size={28} /> All Users
      </h2>

      <input
        type="text"
        placeholder="Search by name, email or block..."
        value={search}
        onChange={handleSearch}
        className="search-input"
      />

      {filteredUsers.length === 0 ? (
        <p>No users found</p>
      ) : (
        <>
          <div className="admin-grid">
            {/* ✨ CHANGED: filteredUsers.map ki jagah currentUsers.map */}
            {currentUsers.map((user) => (
              <div key={user.id} className="card admin-card">
                <h3>{user.name}</h3>
                <p className="meta">{user.email}</p>
                <p className="meta">{user.hostel} • {user.block}</p>

                <span className={user.is_verified ? "status verified" : "status not-verified"}>
                  {user.is_verified ? "Verified" : "Not Verified"}
                </span>

                <button
                  className="primary-btn"
                  onClick={() => setSelectedUser(user)}
                >
                  View Preferences
                </button>
              </div>
            ))}
          </div>

          {/* ✨ PAGINATION CONTROLS with Lucide icons */}
          {totalPages > 1 && (
            <div className="mini-pagination" style={{ display: "flex", justifyContent: "space-between", marginTop: "25px", fontSize: "14px" }}>
              <button 
                style={{ display: "flex", alignItems: "center", gap: "4px", background: "transparent", color: "white", border: "none", cursor: currentPage > 1 ? "pointer" : "not-allowed", opacity: currentPage > 1 ? 1 : 0.5 }}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} 
                disabled={currentPage === 1}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              
              <span>Page {currentPage} of {totalPages}</span>
              
              <button 
                style={{ display: "flex", alignItems: "center", gap: "4px", background: "transparent", color: "white", border: "none", cursor: currentPage < totalPages ? "pointer" : "not-allowed", opacity: currentPage < totalPages ? 1 : 0.5 }}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))} 
                disabled={currentPage === totalPages}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      {/* 🔹 Modal/Pop-up UI */}
      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedUser(null)}>
              &times;
            </button>
            
            <h3 style={{ marginBottom: "15px" }}>{selectedUser.name}'s Preferences</h3>
            
            {selectedUser.preference ? (
              <div className="pref-grid-modal">
                {/* ✨ Replaced emojis with neatly aligned Lucide icons */}
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><Moon size={16} color="#a39bb8" /> <strong>Sleep:</strong> {selectedUser.preference.sleeping_time || "-"}</p>
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><BookOpen size={16} color="#a39bb8" /> <strong>Study:</strong> {selectedUser.preference.study_time || "-"}</p>
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><Sparkles size={16} color="#a39bb8" /> <strong>Clean:</strong> {selectedUser.preference.cleanliness_level || "-"}</p>
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><GraduationCap size={16} color="#a39bb8" /> <strong>CGPA:</strong> {selectedUser.preference.cgpa ?? "-"}</p>
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><Volume2 size={16} color="#a39bb8" /> <strong>Noise:</strong> {selectedUser.preference.noise_tolerance || "-"}</p>
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><Bed size={16} color="#a39bb8" /> <strong>Bed Type:</strong> {selectedUser.preference.bed_type || "-"}</p>
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><Snowflake size={16} color="#a39bb8" /> <strong>AC:</strong> {selectedUser.preference.ac_nonac || "-"}</p>
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><BedDouble size={16} color="#a39bb8" /> <strong>Bed Style:</strong> {selectedUser.preference.bed_style || "-"}</p>
                <p style={{ display: "flex", alignItems: "center", gap: "8px" }}><Smile size={16} color="#a39bb8" /> <strong>Vibe:</strong> {selectedUser.preference.personality || "-"}</p>
              </div>
            ) : (
              <p style={{ color: "gray", marginTop: "20px" }}>No preferences set by this user.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;