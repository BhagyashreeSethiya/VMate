import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import { 
  Sparkles, Star, Flame, ThumbsUp, AlertTriangle, 
  Mail, Phone, Ban, CheckCircle, Clock, X,
  ChevronLeft, ChevronRight, ArrowLeft, Info,
  Moon, BookOpen, GraduationCap, Volume2, Bed, 
  Snowflake, BedDouble, Smile, Lightbulb,
  MapPin, MessageSquare
} from "lucide-react";

// ✨ Updated Helper function with Uniform Tags
const getCompatibilityBreakdown = (userPrefs, matchPrefs, userProfile, matchProfile) => {
  if (!userPrefs || !matchPrefs) return { matches: [], mismatches: [] };

  // Uniform "⚡ Core Rule" applied to critical features to avoid user confusion
  const allFeatures = [
    { key: "ac_nonac", label: "AC/Non-AC", icon: <Snowflake size={16} />, isCritical: true, criticalLabel: "⚡ Core Rule" },
    { key: "bed_type", label: "Bed Type", icon: <Bed size={16} />, isCritical: true, criticalLabel: "⚡ Core Rule" },
    { key: "bed_style", label: "Bed Style", icon: <BedDouble size={16} />, isCritical: true, criticalLabel: "⚡ Core Rule" },
    { key: "block", label: "Block", icon: <MapPin size={16} />, fromProfile: true, isCritical: true, criticalLabel: "⚡ Core Rule" },
    { key: "sleeping_time", label: "Sleeping Time", icon: <Moon size={16} /> },
    { key: "study_time", label: "Study Time", icon: <BookOpen size={16} /> },
    { key: "cleanliness_level", label: "Cleanliness", icon: <Sparkles size={16} /> },
    { key: "noise_tolerance", label: "Noise Tolerance", icon: <Volume2 size={16} /> },
    { key: "class_timing", label: "Class Routine", icon: <Clock size={16} /> }, 
    { key: "sleep_lighting", label: "Sleep Lighting", icon: <Lightbulb size={16} /> }, 
    { key: "cgpa", label: "CGPA", icon: <GraduationCap size={16} /> },
    { key: "personality", label: "Personality", icon: <Smile size={16} /> },
  ];

  const breakdown = { matches: [], mismatches: [] };

  allFeatures.forEach((feature) => {
    const userVal = feature.fromProfile ? userProfile?.[feature.key] : userPrefs?.[feature.key];
    const matchVal = feature.fromProfile ? matchProfile?.[feature.key] : matchPrefs?.[feature.key];

    if (!userVal && !matchVal) return; 

    // PRIVACY CHECK FOR CGPA
    if (feature.key === "cgpa" && userVal && matchVal) {
      const userNum = parseFloat(userVal);
      const matchNum = parseFloat(matchVal);

      if (!isNaN(userNum) && !isNaN(matchNum)) {
        if (Math.abs(userNum - matchNum) <= 0.5) {
          breakdown.matches.push({ 
            ...feature, 
            value: "Similar Range (±0.5)"
          });
          return;
        } else {
          breakdown.mismatches.push({ 
            ...feature, 
            userVal: userVal || "Not set", 
            matchVal: "Confidential (Diff. Range)"
          });
          return;
        }
      }
    }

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

function Matches() {
  const [matches, setMatches] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  
  const [currentUserPrefs, setCurrentUserPrefs] = useState(null); 
  const [currentUserProfile, setCurrentUserProfile] = useState(null); 
  
  const [selectedMatch, setSelectedMatch] = useState(null); 
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1); 
  const matchesPerPage = 6; 

  const navigate = useNavigate(); 
  const token = localStorage.getItem("token");
  const baseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      setLoading(true); 
      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [res1, res2, res3, res4, res5, res6] = await Promise.allSettled([
          fetch(`${baseUrl}/matches/me?page=${currentPage}&limit=${matchesPerPage}`, { headers }),
          fetch(`${baseUrl}/block`, { headers }), 
          fetch(`${baseUrl}/requests/matches`, { headers }),
          fetch(`${baseUrl}/requests/outgoing`, { headers }),
          fetch(`${baseUrl}/preferences/me`, { headers }),
          fetch(`${baseUrl}/users/me`, { headers }) 
        ]);

        if (res1.status === "fulfilled" && res1.value.ok) {
          const matchesResponse = await res1.value.json();
          if (matchesResponse && Array.isArray(matchesResponse.data)) {
            setMatches(matchesResponse.data);
            setTotalPages(matchesResponse.total_pages || 1);
          } else {
            setMatches([]);
          }
        } else if (res1.status === "fulfilled" && res1.value.status === 401) {
          alert("Session expired. Please login again.");
          localStorage.clear();
          navigate("/");
          return;
        }

        if (res2.status === "fulfilled" && res2.value.ok) {
          const blockedData = await res2.value.json();
          setBlockedUsers(Array.isArray(blockedData) ? blockedData.map(u => u.user_id) : []);
        }

        if (res3.status === "fulfilled" && res3.value.ok) {
          const contactsData = await res3.value.json();
          setContacts(Array.isArray(contactsData) ? contactsData : []);
        }

        if (res4.status === "fulfilled" && res4.value.ok) {
          const outgoingData = await res4.value.json();
          setOutgoingRequests(Array.isArray(outgoingData) ? outgoingData : []);
        }

        if (res5.status === "fulfilled" && res5.value.ok) {
          const prefData = await res5.value.json();
          setCurrentUserPrefs(prefData);
        }

        if (res6 && res6.status === "fulfilled" && res6.value.ok) {
          const profileData = await res6.value.json();
          setCurrentUserProfile(profileData);
        }

      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, currentPage, navigate, baseUrl]); 

  const sendRequest = async (receiver_id) => {
    setActionLoading(`connect-${receiver_id}`); 
    try {
      const res = await fetch(`${baseUrl}/requests/send?receiver_id=${receiver_id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json(); 
        setOutgoingRequests((prev) => [...prev, { id: data.id, receiver: { id: receiver_id }, status: "pending" }]);
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.error || errorData.detail || "Something went wrong.");
      }
    } catch (err) { alert("Network error"); } finally { setActionLoading(null); }
  };

  const cancelRequest = async (request_id) => {
    setActionLoading(`cancel-${request_id}`); 
    try {
      const res = await fetch(`${baseUrl}/requests/${request_id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setOutgoingRequests((prev) => prev.filter((r) => r.id !== request_id));
    } catch (err) {} finally { setActionLoading(null); }
  };

  const blockUser = async (user_id) => {
    setActionLoading(`block-${user_id}`); 
    try {
      const res = await fetch(`${baseUrl}/block/${user_id}`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setBlockedUsers((prev) => [...prev, user_id]);
    } catch (err) {} finally { setActionLoading(null); }
  };

  const unblockUser = async (user_id) => {
    setActionLoading(`unblock-${user_id}`); 
    try {
      const res = await fetch(`${baseUrl}/block/${user_id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setBlockedUsers((prev) => prev.filter((id) => id !== user_id));
    } catch (err) {} finally { setActionLoading(null); }
  };

  const getPercentage = (sim) => Math.round((sim || 0) * 100);
  
  const getMatchInfo = (sim) => {
    if (sim > 0.8) return { text: "Excellent match", icon: <Flame size={18} color="#fbbf24" /> };
    if (sim > 0.5) return { text: "Good match", icon: <ThumbsUp size={18} color="#34d399" /> };
    return { text: "Could be better", icon: <AlertTriangle size={18} color="#f87171" /> };
  };

  const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage((prev) => prev + 1); };
  const handlePrevPage = () => { if (currentPage > 1) setCurrentPage((prev) => prev - 1); };

  return (
    <div className="matches-container">
      <h2 className="page-title" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
        <Sparkles color="#8b5cf6" size={28} /> Your Matches
      </h2>
      <p className="subtitle" style={{ textAlign: "center" }}>Based on your preferences</p>

      {loading ? (
        <div className="loader-container">
          <div className="spinner"></div>
          <p className="loader-text">Finding best matches for you...</p>
        </div>
      ) : matches.length === 0 ? (
        <p className="loading-text">No matches found</p>
      ) : (
        <>
          <div className="matches-grid">
            {matches.map((match, index) => {
              const percent = getPercentage(match.similarity);
              const matchUserId = match.user?.id;
              
              const isBlocked = blockedUsers.includes(matchUserId);
              const contact = contacts.find((c) => c.user_id === matchUserId);
              const request = outgoingRequests.find((r) => r.receiver?.id === matchUserId);
              
              const absoluteIndex = (currentPage - 1) * matchesPerPage + index;
              const matchInfo = getMatchInfo(match.similarity);

              return (
                <div key={matchUserId || index} className={`match-card ${absoluteIndex === 0 ? "best-match" : ""} ${isBlocked ? "blocked" : ""}`}>
                  {absoluteIndex === 0 && (
                    <span className="badge" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <Star size={14} fill="currentColor" /> Best Match
                    </span>
                  )}

                  <h3>{match.user?.name || "Unknown Student"}</h3>
                  <p className="meta">{match.user?.hostel || "N/A"} • Block {match.user?.block || "N/A"}</p>
                  <p className="match-label" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {matchInfo.icon} {matchInfo.text}
                  </p>

                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${percent}%` }}></div>
                  </div>
                  
                  <div style={{ marginBottom: "20px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    <p className="percent" style={{ color: "#a39bb8", fontSize: "0.95rem", fontWeight: "600" }}>
                      {percent}% compatible
                    </p>
                    
                    {match.reasons && match.reasons.length > 0 && (
                      <div 
                        style={{ 
                          display: "flex", 
                          alignItems: "flex-start",
                          gap: "6px",
                          color: "#a78bfa", 
                          fontSize: "0.82rem", 
                          fontStyle: "italic", 
                          opacity: 0.9
                        }}
                      >
                        <Sparkles size={14} color="#c4b5fd" style={{ flexShrink: 0, marginTop: "2px" }} /> 
                        <span style={{ lineHeight: "1.4" }}>{match.reasons.join(" • ")}</span>
                      </div>
                    )}
                  </div>

                  {contact && (
                    <div className="contact-box">
                      <p><Mail size={16} color="#a39bb8" /> {contact.email}</p>
                      {contact.phone && <p><Phone size={16} color="#a39bb8" /> {contact.phone}</p>}
                    </div>
                  )}

                  <div className="action-buttons" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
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
                      onClick={() => setSelectedMatch(match)}
                    >
                      <Info size={16} /> Compatibility Breakdown
                    </button>

                    {isBlocked ? (
                      <>
                        <p className="blocked-text"><Ban size={18} color="#ef4444" /> Blocked</p>
                        <button className={`btn-outline ${actionLoading === `unblock-${matchUserId}` ? "btn-loading" : ""}`} onClick={() => unblockUser(matchUserId)} disabled={!!actionLoading}>Unblock</button>
                      </>
                    ) : (
                      <>
                        {contact ? (
                          <button disabled className="btn-success"><CheckCircle size={18} color="#10b981" /> Connected</button>
                        ) : request ? (
                          <>
                            <button disabled className="btn-warning"><Clock size={18} color="#eab308" /> Request Sent</button>
                            <button className={`btn-danger ${actionLoading === `cancel-${request.id}` ? "btn-loading" : ""}`} onClick={() => cancelRequest(request.id)} disabled={!!actionLoading}><X size={18} /> Cancel</button>
                          </>
                        ) : (
                          <button className={`primary-btn ${actionLoading === `connect-${matchUserId}` ? "btn-loading" : ""}`} onClick={() => sendRequest(matchUserId)} disabled={!!actionLoading}>Connect</button>
                        )}
                        <button className={`btn-danger ${actionLoading === `block-${matchUserId}` ? "btn-loading" : ""}`} onClick={() => blockUser(matchUserId)} disabled={!!actionLoading}>Block</button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="pagination-controls">
              <button onClick={handlePrevPage} disabled={currentPage === 1}><ChevronLeft size={18} /> Previous</button>
              <span>Page {currentPage} of {totalPages}</span>
              <button onClick={handleNextPage} disabled={currentPage === totalPages}>Next <ChevronRight size={18} /></button>
            </div>
          )}
        </>
      )}
      
      <div style={{ marginTop: "30px", display: "flex", justifyContent: "center" }}>
        <button className="back-btn" onClick={() => navigate("/dashboard")}><ArrowLeft size={20} /> Back</button>
      </div>

      {selectedMatch && (() => {
        const matchPrefsData = selectedMatch.preference || (selectedMatch.user && selectedMatch.user.preference) || {}; 
        const matchProfileData = selectedMatch.user || {}; 
        
        const breakdown = getCompatibilityBreakdown(currentUserPrefs, matchPrefsData, currentUserProfile, matchProfileData);
        
        return (
          <div className="modal-overlay" onClick={() => setSelectedMatch(null)}>
            <div className="modal-content match-modal" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={() => setSelectedMatch(null)}>&times;</button>
              
              <h3 style={{ marginBottom: "5px", textAlign: "center" }}>Compatibility Breakdown</h3>
              <p className="meta" style={{ textAlign: "center", marginBottom: "20px" }}>
                You & {selectedMatch.user?.name || "Match"}
              </p>

              <div className="breakdown-container">
                
                {/* 🟩 IN SYNC SECTION */}
                <div className="breakdown-section">
                  <h4 className="section-title success-title" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "0 0 15px 0" }}>
                    <CheckCircle size={18} color="#10b981" /> In Sync
                  </h4>
                  <div className="pref-list-modal" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {breakdown.matches.length > 0 ? (
                      breakdown.matches.map((item, idx) => (
                        <div key={idx} className="match-item" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(255, 255, 255, 0.02)", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.05)" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <span style={{ display: "flex", alignItems: "center", color: "#8b5cf6" }}>{item.icon}</span>
                            <span style={{ color: "#e2e8f0", fontSize: "0.9rem" }}>
                              <strong style={{ color: "#94a3b8", fontWeight: "500" }}>{item.label}:</strong> {item.value}
                            </span>
                          </div>
                          {item.isCritical && (
                            <span style={{ fontSize: "0.65rem", fontWeight: "600", padding: "3px 8px", borderRadius: "12px", backgroundColor: "rgba(16, 185, 129, 0.15)", color: "#10b981", border: "1px solid rgba(16, 185, 129, 0.3)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                              {item.criticalLabel}
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="empty-state" style={{ display: "flex", alignItems: "center", gap: "6px", color: "#94a3b8", fontSize: "0.85rem", fontStyle: "italic" }}>
                        <Smile size={16} /> No exact matches. Opposites attract?
                      </p>
                    )}
                  </div>
                </div>

                {/* 🟨 THINGS TO DISCUSS SECTION */}
                <div className="breakdown-section">
                  <h4 className="section-title warning-title" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "0 0 15px 0" }}>
                    <MessageSquare size={18} color="#f59e0b" /> Things to Discuss
                  </h4>
                  <div className="pref-list-modal" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {breakdown.mismatches.length > 0 ? (
                      breakdown.mismatches.map((item, idx) => (
                        <div key={idx} className="mismatch-item" style={{ background: "rgba(255, 255, 255, 0.02)", padding: "12px", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.05)" }}>
                           <div className="mismatch-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                             <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                               <span style={{ display: "flex", alignItems: "center", color: "#f59e0b" }}>{item.icon}</span>
                               <strong style={{ color: "#e2e8f0", fontSize: "0.9rem", fontWeight: "600" }}>{item.label}</strong>
                             </div>
                             {item.isCritical && (
                               <span style={{ fontSize: "0.65rem", fontWeight: "700", padding: "3px 8px", borderRadius: "12px", backgroundColor: "rgba(239, 68, 68, 0.15)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", letterSpacing: "0.5px" }}>
                                 ⚠️ CRITICAL MISMATCH
                               </span>
                             )}
                           </div>
                           
                           {/* ✨ Updated Alignment Fix Here ✨ */}
                           <div className="mismatch-details" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", background: "rgba(0,0,0,0.2)", padding: "8px 14px", borderRadius: "6px", fontSize: "0.82rem" }}>
                             <span className="user-pref" style={{ color: "#a78bfa", flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                               You: <strong>{item.userVal}</strong>
                             </span>
                             <span className="vs-text" style={{ color: "#64748b", fontWeight: "600", fontSize: "0.75rem", textTransform: "uppercase", flexShrink: 0 }}>vs</span>
                             <span className="match-pref" style={{ color: "#cbd5e1", flex: 1, textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                               Them: <strong>{item.matchVal}</strong>
                             </span>
                           </div>
                        </div>
                      ))
                    ) : (
                      <p className="empty-state" style={{ display: "flex", alignItems: "center", gap: "6px", color: "#10b981", fontSize: "0.85rem", fontStyle: "italic" }}>
                        <Sparkles size={16} /> Wow! You both agree on absolutely everything! 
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

export default Matches;