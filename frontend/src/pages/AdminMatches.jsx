import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Heart, 
  SearchX, 
  Star, 
  ChevronLeft, 
  ChevronRight,
  ArrowLeft,
  Flame, 
  ThumbsUp, 
  AlertTriangle,
  Info,
  Moon, BookOpen, GraduationCap, Volume2, Bed, 
  Snowflake, BedDouble, Smile, Lightbulb, Sparkles, MapPin,
  Clock, CheckCircle, MessageSquare // Added missing icons
} from "lucide-react";

// ✨ Updated Helper function with CGPA Logic (Admin visible)
const getCompatibilityBreakdown = (userPrefs, matchPrefs, userProfile, matchProfile) => {
  if (!userPrefs || !matchPrefs) return { matches: [], mismatches: [] };

  const allFeatures = [
    { key: "block", label: "Block", icon: <MapPin size={16} />, fromProfile: true, priority: "high" },
    { key: "ac_nonac", label: "AC/Non-AC", icon: <Snowflake size={16} />, priority: "high" },
    { key: "bed_type", label: "Bed Type", icon: <Bed size={16} />, priority: "high" },
    { key: "sleeping_time", label: "Sleeping Time", icon: <Moon size={16} />, priority: "medium" },
    { key: "study_time", label: "Study Time", icon: <BookOpen size={16} />, priority: "medium" },
    { key: "cleanliness_level", label: "Cleanliness", icon: <Sparkles size={16} />, priority: "medium" },
    { key: "noise_tolerance", label: "Noise Tolerance", icon: <Volume2 size={16} />, priority: "medium" },
    { key: "class_timing", label: "Class Routine", icon: <Clock size={16} />, priority: "low" }, 
    { key: "sleep_lighting", label: "Sleep Lighting", icon: <Lightbulb size={16} />, priority: "low" }, 
    { key: "cgpa", label: "CGPA", icon: <GraduationCap size={16} />, priority: "low" },
    { key: "bed_style", label: "Bed Style", icon: <BedDouble size={16} />, priority: "low" },
    { key: "personality", label: "Personality", icon: <Smile size={16} />, priority: "low" },
  ];

  const breakdown = { matches: [], mismatches: [] };

  allFeatures.forEach((feature) => {
    const userVal = feature.fromProfile ? userProfile?.[feature.key] : userPrefs?.[feature.key];
    const matchVal = feature.fromProfile ? matchProfile?.[feature.key] : matchPrefs?.[feature.key];

    if (!userVal && !matchVal) return; 

    // 🎓 SPECIAL CHECK FOR CGPA (Difference <= 0.5) - Admin sees exact values
    if (feature.key === "cgpa" && userVal && matchVal) {
      const userNum = parseFloat(userVal);
      const matchNum = parseFloat(matchVal);

      if (!isNaN(userNum) && !isNaN(matchNum)) {
        if (Math.abs(userNum - matchNum) <= 0.5) {
          breakdown.matches.push({ 
            ...feature, 
            value: `Similar Range (${matchVal})` // Show actual value for admin
          });
          return;
        } else {
          breakdown.mismatches.push({ ...feature, userVal, matchVal });
          return;
        }
      }
    }

    // 🔸 Default String Comparison
    const cleanUserVal = String(userVal || "").toLowerCase().trim();
    const cleanMatchVal = String(matchVal || "").toLowerCase().trim();

    if (cleanUserVal === cleanMatchVal && cleanUserVal !== "") {
      breakdown.matches.push({ ...feature, value: matchVal });
    } else {
      breakdown.mismatches.push({ ...feature, userVal: userVal || "Not set", matchVal: matchVal || "Not set" });
    }
  });

  return breakdown;
};

function AdminMatches() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState([]);

  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserPrefs, setSelectedUserPrefs] = useState(null); 
  
  const [matches, setMatches] = useState([]);
  const [selectedMatchForModal, setSelectedMatchForModal] = useState(null); 
  const [loading, setLoading] = useState(false);

  const [matchPage, setMatchPage] = useState(1);
  const [matchTotalPages, setMatchTotalPages] = useState(1);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const baseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${baseUrl}/users/admin`, {
        headers: { Authorization: `Bearer ${token}` },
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

  const fetchMatches = async (user, page = 1) => {
    setSelectedUser(user);
    setLoading(true);

    try {
      const resMatches = await fetch(`${baseUrl}/matches/${user.id}?page=${page}&limit=6`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const resPrefs = await fetch(`${baseUrl}/preferences/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (resPrefs.ok) {
        const prefData = await resPrefs.json();
        setSelectedUserPrefs(prefData);
      } else {
        setSelectedUserPrefs(user.preference || null); 
      }

      if (resMatches.ok) {
        const data = await resMatches.json();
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
      console.error("Network Error fetching matches:", err);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const getPercent = (sim) => Math.round((sim || 0) * 100);

  const getMatchInfo = (sim) => {
    if (sim > 0.8) return { text: "Excellent match", icon: <Flame size={18} color="#fbbf24" /> };
    if (sim > 0.5) return { text: "Good match", icon: <ThumbsUp size={18} color="#34d399" /> };
    return { text: "Could be better", icon: <AlertTriangle size={18} color="#f87171" /> };
  };

  // Helper to render priority tags beautifully
  const getPriorityIndicator = (priority) => {
    const baseStyle = { 
      fontSize: "0.65rem", padding: "2px 8px", borderRadius: "12px", 
      marginLeft: "auto", fontWeight: "600", border: "1px solid", 
      textTransform: "uppercase", letterSpacing: "0.5px" 
    };
    switch(priority) {
      case 'high':
        return <span style={{ ...baseStyle, backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }}>High Impact</span>;
      case 'medium':
        return <span style={{ ...baseStyle, backgroundColor: "rgba(245, 158, 11, 0.1)", color: "#f59e0b", borderColor: "rgba(245, 158, 11, 0.3)" }}>Medium</span>;
      case 'low':
        return <span style={{ ...baseStyle, backgroundColor: "rgba(156, 163, 175, 0.1)", color: "#9ca3af", borderColor: "rgba(156, 163, 175, 0.3)" }}>Low</span>;
      default:
        return null;
    }
  };

  return (
    <div className="admin-container">
      
      <button 
        onClick={() => navigate(-1)}
        style={{
          display: "flex", alignItems: "center", gap: "6px",
          background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)",
          color: "#94a3b8", padding: "8px 14px", borderRadius: "8px",
          cursor: "pointer", fontSize: "0.85rem", fontWeight: "500",
          marginBottom: "25px", transition: "all 0.2s ease", width: "fit-content"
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

      <input
        type="text"
        placeholder="Search student by name or email..."
        value={query}
        onChange={handleSearch}
        className="search-input"
      />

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
              const matchInfo = getMatchInfo(m.similarity);

              return (
                <div key={m.user?.id || index} className={`match-card ${isBestMatch ? "best-match" : ""}`} style={{ position: "relative" }}>
                  
                  {isBestMatch && (
                    <span className="badge" style={{ position: "absolute", top: "15px", right: "15px", display: "flex", alignItems: "center", gap: "4px" }}>
                      <Star size={14} fill="currentColor" /> Best Match
                    </span>
                  )}

                  <h3>{m.user?.name || "Unknown User"}</h3>
                  <p className="meta">
                    {m.user?.email || "No Email"} • Block {m.user?.block || "N/A"}
                  </p>

                  <p className="match-label" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {matchInfo.icon} {matchInfo.text}
                  </p>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>

                  <div style={{ marginBottom: "15px", display: "flex", flexDirection: "column", gap: "4px" }}>
                    <p className="percent" style={{ color: "#a39bb8", fontSize: "0.95rem", fontWeight: "600" }}>
                      {percent}% compatible
                    </p>
                    
                    {m.reasons && m.reasons.length > 0 ? (
                      <p style={{ color: "#a78bfa", fontSize: "0.82rem", fontStyle: "italic", opacity: 0.9, display: "flex", alignItems: "center", gap: "6px" }}>
                        <Sparkles size={14} color="#c4b5fd" style={{ flexShrink: 0 }} /> 
                        {m.reasons.join(" • ")}
                      </p>
                    ) : (
                      <p style={{ color: "#a78bfa", fontSize: "0.82rem", fontStyle: "italic", opacity: 0.9, display: "flex", alignItems: "center", gap: "6px" }}>
                        <AlertTriangle size={14} color="#f87171" style={{ flexShrink: 0 }} /> 
                        Low compatibility
                      </p>
                    )}
                  </div>

                  <div className="action-buttons" style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "auto" }}>
                    <button 
                      className="compare-full-btn" 
                      style={{ 
                        width: "100%", 
                        padding: "10px", 
                        borderRadius: "8px", 
                        backgroundColor: "rgba(139, 92, 246, 0.1)", 
                        border: "1px solid #8b5cf6", 
                        color: "#c4b5fd", 
                        display: "flex", 
                        justifyContent: "center", 
                        alignItems: "center", 
                        gap: "8px", 
                        cursor: "pointer", 
                        fontWeight: "500",
                        transition: "all 0.2s ease"
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = "rgba(139, 92, 246, 0.2)"}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = "rgba(139, 92, 246, 0.1)"}
                      onClick={() => setSelectedMatchForModal(m)}
                    >
                      <Info size={16} /> Compatibility Breakdown
                    </button>
                  </div>

                </div>
              );
            })}
          </div>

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

      {selectedMatchForModal && (() => {
        const matchPrefsData = selectedMatchForModal.preference || (selectedMatchForModal.user && selectedMatchForModal.user.preference) || {}; 
        const matchProfileData = selectedMatchForModal.user || {}; 
        
        const breakdown = getCompatibilityBreakdown(selectedUserPrefs, matchPrefsData, selectedUser, matchProfileData);
        
        // Priority order mapping
        const priorityOrder = { high: 1, medium: 2, low: 3 };

        return (
          <div className="modal-overlay" onClick={() => setSelectedMatchForModal(null)}>
            <div className="modal-content match-modal" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={() => setSelectedMatchForModal(null)}>&times;</button>
              
              <h3 style={{ marginBottom: "5px", textAlign: "center" }}>Compatibility Breakdown</h3>
              <p className="meta" style={{ textAlign: "center", marginBottom: "20px" }}>
                {selectedUser?.name} & {selectedMatchForModal.user?.name}
              </p>

              <div className="breakdown-container">
                <div className="breakdown-section">
                  <h4 className="section-title success-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <CheckCircle size={18} color="#10b981" /> In Sync
                  </h4>
                  <div className="pref-list-modal">
                    {breakdown.matches.length > 0 ? (
                      breakdown.matches
                        .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
                        .map((item, idx) => (
                          <p key={idx} className="match-item" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "4px" }}>
                            <span className="icon-wrapper" style={{ display: "flex" }}>{item.icon}</span>
                            <strong>{item.label}:</strong> <span className="value-text">{item.value}</span>
                            {getPriorityIndicator(item.priority)}
                          </p>
                      ))
                    ) : (
                      <p className="empty-state" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Smile size={16} color="#a39bb8" /> No exact matches. Opposites attract?
                      </p>
                    )}
                  </div>
                </div>

                <div className="breakdown-section">
                  <h4 className="section-title warning-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <MessageSquare size={18} color="#f59e0b" /> Things to Discuss
                  </h4>
                  <div className="pref-list-modal">
                    {breakdown.mismatches.length > 0 ? (
                      breakdown.mismatches
                        .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
                        .map((item, idx) => (
                          <div key={idx} className="mismatch-item">
                             <p className="mismatch-header" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "4px" }}>
                               <span className="icon-wrapper" style={{ display: "flex" }}>{item.icon}</span>
                               <strong>{item.label}</strong>
                               {getPriorityIndicator(item.priority)}
                             </p>
                             <div className="mismatch-details">
                               <span className="user-pref">{selectedUser?.name.split(" ")[0]}: {item.userVal}</span>
                               <span className="vs-text">vs</span>
                               <span className="match-pref">Them: {item.matchVal}</span>
                             </div>
                          </div>
                      ))
                    ) : (
                      <p className="empty-state" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Sparkles size={16} color="#10b981" /> Wow! They agree on absolutely everything!
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}

export default AdminMatches;