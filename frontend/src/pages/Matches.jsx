import { useEffect, useState } from "react";
// ✨ Imported Lucide icons to replace emojis
import { 
  Sparkles, 
  Star, 
  Flame, 
  ThumbsUp, 
  AlertTriangle, 
  Mail, 
  Phone, 
  Ban, 
  CheckCircle, 
  Clock, 
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

function Matches() {
  const [matches, setMatches] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1); 
  const matchesPerPage = 6; 

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      setLoading(true); 
      try {
        const headers = { Authorization: `Bearer ${token}` };

        // ✨ Hardcoded IPs replaced with Environment Variable
        const res1 = await fetch(
          `${import.meta.env.VITE_API_URL}/matches/me?page=${currentPage}&limit=${matchesPerPage}`, 
          { headers }
        );
        const res2 = await fetch(`${import.meta.env.VITE_API_URL}/block/`, { headers });
        const res3 = await fetch(`${import.meta.env.VITE_API_URL}/requests/matches`, { headers });
        const res4 = await fetch(`${import.meta.env.VITE_API_URL}/requests/outgoing`, { headers });

        if (res1.status === 401) {
          alert("Session expired. Please login again.");
          localStorage.clear();
          window.location.href = "/";
          return;
        }

        const matchesResponse = await res1.json(); 
        const blockedData = await res2.json();
        const contactsData = await res3.json();
        const outgoingData = await res4.json();

        if (matchesResponse && matchesResponse.data) {
          setMatches(matchesResponse.data);
          setTotalPages(matchesResponse.total_pages);
        } else {
          setMatches([]);
        }

        setBlockedUsers(Array.isArray(blockedData) ? blockedData.map(u => u.user_id) : []);
        setContacts(Array.isArray(contactsData) ? contactsData : []);
        setOutgoingRequests(Array.isArray(outgoingData) ? outgoingData : []);

      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, currentPage]); 

  // 🔹 SEND REQUEST
  const sendRequest = async (receiver_id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/send?receiver_id=${receiver_id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.ok) {
        const data = await res.json(); 
        
        setOutgoingRequests((prev) => [
          ...prev, 
          { 
            id: data.id, 
            receiver: { id: receiver_id }, 
            status: "pending" 
          }
        ]);
        
        console.log("UI updated to Pending/Sent successfully!");
      } else {
        const errorData = await res.json();
        console.error("Backend Error:", errorData);
        alert(errorData.error || errorData.detail || "Something went wrong. Please try again.");
      }
    } catch (err) { 
      console.log(err); 
      alert("Network error: Could not connect to the server.");
    }
  };

  // 🔹 CANCEL REQUEST
  const cancelRequest = async (request_id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/${request_id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setOutgoingRequests((prev) => prev.filter((r) => r.id !== request_id));
      }
    } catch (err) { console.log(err); }
  };

  // 🔹 BLOCK
  const blockUser = async (user_id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/block/${user_id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setBlockedUsers((prev) => [...prev, user_id]);
      }
    } catch (err) { console.log(err); }
  };

  // 🔹 UNBLOCK
  const unblockUser = async (user_id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/block/${user_id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setBlockedUsers((prev) => prev.filter((id) => id !== user_id));
      }
    } catch (err) { console.log(err); }
  };

  const getPercentage = (sim) => Math.round(sim * 100);
  
  //  Helper function updated to return Lucide icons with colors instead of emojis
  const getMatchInfo = (sim) => {
    if (sim > 0.8) return { text: "Excellent match", icon: <Flame size={18} color="#fbbf24" /> };
    if (sim > 0.5) return { text: "Good match", icon: <ThumbsUp size={18} color="#34d399" /> };
    return { text: "Could be better", icon: <AlertTriangle size={18} color="#f87171" /> };
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  return (
    <div className="matches-container">
      {/* ✨ Replaced ✨ emoji */}
      <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
        <Sparkles color="#8b5cf6" size={28} /> Your Matches
      </h2>
      <p className="subtitle" style={{ textAlign: "center" }}>Based on your preferences</p>

      {loading ? (
        <p style={{ textAlign: "center", marginTop: "20px" }}>Finding best matches for you...</p>
      ) : matches.length === 0 ? (
        <p style={{ textAlign: "center", marginTop: "20px" }}>No matches found</p>
      ) : (
        <>
          <div className="matches-grid">
            {matches.map((match, index) => {
              const percent = getPercentage(match.similarity);
              const isBlocked = blockedUsers.includes(match.user.id);
              const contact = contacts.find((c) => c.user_id === match.user.id);
              const request = outgoingRequests.find((r) => r.receiver?.id === match.user.id);
              
              const absoluteIndex = (currentPage - 1) * matchesPerPage + index;
              const matchInfo = getMatchInfo(match.similarity);

              return (
                <div
                  key={match.user.id}
                  className={`match-card ${absoluteIndex === 0 ? "best-match" : ""} ${isBlocked ? "blocked" : ""}`}
                >
                  {/* ✨ Replaced ⭐ emoji */}
                  {absoluteIndex === 0 && (
                    <span className="badge" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <Star size={14} fill="currentColor" /> Best Match
                    </span>
                  )}

                  <h3>{match.user.name}</h3>
                  <p className="meta">
                    {match.user.hostel} • {match.user.block}
                  </p>

                  {/* ✨ Replaced match label emojis */}
                  <p className="match-label" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {matchInfo.icon} {matchInfo.text}
                  </p>

                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${percent}%` }}></div>
                  </div>

                  <p className="percent">{percent}% compatible</p>

                  <div className="tags">
                    {match.reasons?.length === 0 ? (
                      <span className="tag">Low compatibility</span>
                    ) : (
                      match.reasons?.map((r, i) => <span key={i} className="tag">{r}</span>)
                    )}
                  </div>

                  {contact && (
                    <div className="contact-box">
                      {/* ✨ Replaced 📧 and 📞 emojis */}
                      <p style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Mail size={16} color="#a39bb8" /> {contact.email}
                      </p>
                      {contact.phone && (
                        <p style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                          <Phone size={16} color="#a39bb8" /> {contact.phone}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="action-buttons">
                    {isBlocked ? (
                      <>
                        {/* ✨ Added Red color for Blocked */}
                        <p className="blocked-text" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                          <Ban size={18} color="#ef4444" /> Blocked
                        </p>
                        <button className="btn-outline" onClick={() => unblockUser(match.user.id)}>Unblock</button>
                      </>
                    ) : (
                      <>
                        {contact ? (
                          // ✨ Added Green color for Connected
                          <button 
                            disabled 
                            style={{ 
                              display: "flex", 
                              alignItems: "center", 
                              justifyContent: "center", 
                              gap: "6px", 
                              opacity: 1, /* Fixes the dullness */
                              color: "#10b981", 
                              border: "1px solid rgba(16, 185, 129, 0.3)", 
                              backgroundColor: "rgba(16, 185, 129, 0.05)" 
                            }}
                          >
                            <CheckCircle size={18} color="#10b981" /> Connected
                          </button>
                        ) : request ? (
                          <>
                            {/* ✨ Added Yellow color for Request Sent */}
                            <button 
                              disabled 
                              style={{ 
                                display: "flex", 
                                alignItems: "center", 
                                justifyContent: "center", 
                                gap: "6px", 
                                opacity: 1, /* Fixes the dullness */
                                color: "#eab308",
                                border: "1px solid rgba(234, 179, 8, 0.3)",
                                backgroundColor: "rgba(234, 179, 8, 0.05)"
                              }}
                            >
                              <Clock size={18} color="#eab308" /> Request Sent
                            </button>
                            <button className="btn-danger" onClick={() => cancelRequest(request.id)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                              <X size={18} /> Cancel
                            </button>
                          </>
                        ) : (
                          <button onClick={() => sendRequest(match.user.id)}>Connect</button>
                        )}
                        <button className="btn-danger" onClick={() => blockUser(match.user.id)}>Block</button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="pagination-controls">
              {/* ✨ Replaced arrows with Lucide Chevron icons */}
              <button onClick={handlePrevPage} disabled={currentPage === 1} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <ChevronLeft size={18} /> Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button onClick={handleNextPage} disabled={currentPage === totalPages} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                Next <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Matches;