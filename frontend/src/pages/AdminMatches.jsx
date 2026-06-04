import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Heart, 
  SearchX, 
  Star, 
  ChevronLeft, 
  ChevronRight,
  ArrowLeft 
} from "lucide-react";

function AdminMatches() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState([]);

  const [selectedUser, setSelectedUser] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);

  // Matches ki pagination ke liye
  const [matchPage, setMatchPage] = useState(1);
  const [matchTotalPages, setMatchTotalPages] = useState(1);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.clear();
        navigate("/");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
        setFiltered(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching admin users:", err);
    }
  };

  // 🔍 Search logic
  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setQuery(value);

    const result = users.filter(
      (u) =>
        u.name?.toLowerCase().includes(value) ||
        u.email?.toLowerCase().includes(value)
    );

    setFiltered(result);
  };

  // 🎯 Fetch matches for selected user
  const fetchMatches = async (user, page = 1) => {
    setSelectedUser(user);
    setLoading(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/matches/${user.id}?page=${page}&limit=6`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.data)) {
          setMatches(data.data);
          setMatchTotalPages(data.total_pages || 1);
          setMatchPage(data.current_page || 1);
        } else {
          setMatches([]); 
          setMatchTotalPages(1);
        }
      } else {
        setMatches([]);
        setMatchTotalPages(1);
      }
    } catch (err) {
      console.error("Error fetching matches:", err);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const getPercent = (sim) => Math.round((sim || 0) * 100);

  return (
    <div className="admin-container">
      
      {/* ✨ Premium Back Button */}
      <button 
        onClick={() => navigate(-1)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          background: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          color: "#94a3b8",
          padding: "8px 14px",
          borderRadius: "8px",
          cursor: "pointer",
          fontSize: "0.85rem",
          fontWeight: "500",
          marginBottom: "25px",
          transition: "all 0.2s ease",
          width: "fit-content"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = "#8b5cf6";
          e.currentTarget.style.borderColor = "rgba(139, 92, 246, 0.3)";
          e.currentTarget.style.background = "rgba(139, 92, 246, 0.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = "#94a3b8";
          e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
          e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
        }}
      >
        <ArrowLeft size={16} /> Back
      </button>

      <h2 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Heart color="#8b5cf6" size={28} /> Matches Dashboard
      </h2>
      <p className="subtitle" style={{ marginBottom: "20px" }}>
        Select a student to view their top compatible roommates
      </p>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search student by name or email..."
        value={query}
        onChange={handleSearch}
        className="search-input"
      />

      {/* SEARCH RESULTS */}
      {query.trim() !== "" && (
        <div className="admin-grid">
          {filtered.length === 0 ? (
            <p style={{ color: "#94a3b8", gridColumn: "1 / -1", textAlign: "center" }}>
              No users found for "{query}"
            </p>
          ) : (
            filtered.slice(0, 6).map((u) => (
              <div
                key={u.id}
                className="admin-card"
                onClick={() => fetchMatches(u, 1)}
                style={{ cursor: "pointer" }}
              >
                <h3>{u.name}</h3>
                <p className="meta">{u.email}</p>
                <span className="status verified" style={{ width: "fit-content" }}>
                  Block {u.block || "N/A"}
                </span>
                <button className="primary-btn">View Matches</button>
              </div>
            ))
          )}
        </div>
      )}

      {selectedUser && (
        <div style={{ textAlign: "center", marginTop: "50px", marginBottom: "20px" }}>
          <h2>Matches for {selectedUser.name}</h2>
        </div>
      )}

      {selectedUser && loading && (
        <div style={{ textAlign: "center", color: "#8b5cf6", padding: "20px" }}>
          Finding best matches...
        </div>
      )}

      {selectedUser && !loading && matches.length === 0 && (
        <div className="contact-box" style={{ textAlign: "center", maxWidth: "400px", margin: "0 auto", padding: "30px 20px" }}>
          <SearchX color="#94a3b8" size={32} style={{ margin: "0 auto 10px", display: "block" }} />
          <p>No matches found</p>
          <span style={{ color: "#94a3b8", fontSize: "0.85rem", display: "block", marginTop: "5px" }}>
            This usually happens when preferences are too strict.
          </span>
        </div>
      )}

      {selectedUser && !loading && matches.length > 0 && (
        <>
          <div className="matches-grid">
            {matches.map((m, index) => {
              const percent = getPercent(m.similarity);
              const isBestMatch = matchPage === 1 && index === 0 && percent > 0;

              return (
                <div key={m.user?.id || index} className="match-card" style={{ position: "relative" }}>
                  
                  {isBestMatch && (
                    <span className="badge" style={{ position: "absolute", top: "15px", right: "15px", display: "flex", alignItems: "center", gap: "4px" }}>
                      <Star size={14} fill="currentColor" /> Best Match
                    </span>
                  )}

                  <h3>{m.user?.name || "Unknown User"}</h3>
                  <p className="meta">{m.user?.email || "No Email"}</p>

                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
                    <p className="match-label">Compatibility</p>
                    <p className="percent">{percent}%</p>
                  </div>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>

                  <div className="tags">
                    {!m.reasons || m.reasons.length === 0 ? (
                      <span className="tag">Low compatibility</span>
                    ) : (
                      m.reasons.map((r, i) => (
                        <span key={i} className="tag">
                          {r}
                        </span>
                      ))
                    )}
                  </div>

                </div>
              );
            })}
          </div>

          {/* MATCHES PAGINATION BUTTONS */}
          {matchTotalPages > 1 && (
            <div className="mini-pagination" style={{ display: "flex", justifyContent: "space-between", marginTop: "25px", fontSize: "14px" }}>
              <button 
                style={{ display: "flex", alignItems: "center", gap: "4px", background: "transparent", color: "white", border: "none", cursor: matchPage > 1 ? "pointer" : "not-allowed", opacity: matchPage > 1 ? 1 : 0.5 }}
                onClick={() => fetchMatches(selectedUser, Math.max(matchPage - 1, 1))} 
                disabled={matchPage === 1}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <span>Page {matchPage} of {matchTotalPages}</span>
              <button 
                style={{ display: "flex", alignItems: "center", gap: "4px", background: "transparent", color: "white", border: "none", cursor: matchPage < matchTotalPages ? "pointer" : "not-allowed", opacity: matchPage < matchTotalPages ? 1 : 0.5 }}
                onClick={() => fetchMatches(selectedUser, Math.min(matchPage + 1, matchTotalPages))} 
                disabled={matchPage === matchTotalPages}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

    </div>
  );
}

export default AdminMatches;