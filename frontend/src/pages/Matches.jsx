import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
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
  ChevronRight,
  ArrowLeft 
} from "lucide-react";

function Matches() {
  const [matches, setMatches] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1); 
  const matchesPerPage = 6; 

  const navigate = useNavigate(); 
  const token = localStorage.getItem("token");

  // ✨ Safe Base URL construction to avoid // or trailing slashes
  const baseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      setLoading(true); 
      try {
        const headers = { Authorization: `Bearer ${token}` };

        // ✨ Independent fetches! Ek fail hone par matches data load hona nahi rukega.
        // ✨ Removed trailing slash from /block to prevent 307 redirect
        const [res1, res2, res3, res4] = await Promise.allSettled([
          fetch(`${baseUrl}/matches/me?page=${currentPage}&limit=${matchesPerPage}`, { headers }),
          fetch(`${baseUrl}/block`, { headers }), 
          fetch(`${baseUrl}/requests/matches`, { headers }),
          fetch(`${baseUrl}/requests/outgoing`, { headers })
        ]);

        // Main Matches Handle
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
        } else {
          console.error("Failed to load Matches API");
          setMatches([]);
        }

        // Handle Secondary Datas Safely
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
        setOutgoingRequests((prev) => [
          ...prev, 
          { id: data.id, receiver: { id: receiver_id }, status: "pending" }
        ]);
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.error || errorData.detail || "Something went wrong.");
      }
    } catch (err) { 
      console.error(err); 
      alert("Network error: Could not connect to the server.");
    } finally {
      setActionLoading(null); 
    }
  };

  const cancelRequest = async (request_id) => {
    setActionLoading(`cancel-${request_id}`); 
    try {
      const res = await fetch(`${baseUrl}/requests/${request_id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setOutgoingRequests((prev) => prev.filter((r) => r.id !== request_id));
    } catch (err) { console.error(err); } 
    finally { setActionLoading(null); }
  };

  const blockUser = async (user_id) => {
    setActionLoading(`block-${user_id}`); 
    try {
      const res = await fetch(`${baseUrl}/block/${user_id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setBlockedUsers((prev) => [...prev, user_id]);
    } catch (err) { console.error(err); }
    finally { setActionLoading(null); }
  };

  const unblockUser = async (user_id) => {
    setActionLoading(`unblock-${user_id}`); 
    try {
      const res = await fetch(`${baseUrl}/block/${user_id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setBlockedUsers((prev) => prev.filter((id) => id !== user_id));
    } catch (err) { console.error(err); }
    finally { setActionLoading(null); }
  };

  const getPercentage = (sim) => Math.round((sim || 0) * 100);
  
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
      <h2 className="page-title">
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
                <div
                  key={matchUserId || index}
                  className={`match-card ${absoluteIndex === 0 ? "best-match" : ""} ${isBlocked ? "blocked" : ""}`}
                >
                  {absoluteIndex === 0 && (
                    <span className="badge">
                      <Star size={14} fill="currentColor" /> Best Match
                    </span>
                  )}

                  <h3>{match.user?.name || "Unknown Student"}</h3>
                  <p className="meta">
                    {match.user?.hostel || "N/A"} • {match.user?.block || "N/A"}
                  </p>

                  <p className="match-label">
                    {matchInfo.icon} {matchInfo.text}
                  </p>

                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${percent}%` }}></div>
                  </div>

                  <p className="percent">{percent}% compatible</p>

                  <div className="tags">
                    {!match.reasons || match.reasons.length === 0 ? (
                      <span className="tag">Low compatibility</span>
                    ) : (
                      match.reasons.map((r, i) => <span key={i} className="tag">{r}</span>)
                    )}
                  </div>

                  {contact && (
                    <div className="contact-box">
                      <p>
                        <Mail size={16} color="#a39bb8" /> {contact.email}
                      </p>
                      {contact.phone && (
                        <p>
                          <Phone size={16} color="#a39bb8" /> {contact.phone}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="action-buttons">
                    {isBlocked ? (
                      <>
                        <p className="blocked-text">
                          <Ban size={18} color="#ef4444" /> Blocked
                        </p>
                        <button 
                          className={`btn-outline ${actionLoading === `unblock-${matchUserId}` ? "btn-loading" : ""}`} 
                          onClick={() => unblockUser(matchUserId)}
                          disabled={!!actionLoading}
                        >
                          Unblock
                        </button>
                      </>
                    ) : (
                      <>
                        {contact ? (
                          <button disabled className="btn-success">
                            <CheckCircle size={18} color="#10b981" /> Connected
                          </button>
                        ) : request ? (
                          <>
                            <button disabled className="btn-warning">
                              <Clock size={18} color="#eab308" /> Request Sent
                            </button>
                            <button 
                              className={`btn-danger ${actionLoading === `cancel-${request.id}` ? "btn-loading" : ""}`} 
                              onClick={() => cancelRequest(request.id)} 
                              disabled={!!actionLoading}
                            >
                              <X size={18} /> Cancel
                            </button>
                          </>
                        ) : (
                          <button 
                            className={`primary-btn ${actionLoading === `connect-${matchUserId}` ? "btn-loading" : ""}`}
                            onClick={() => sendRequest(matchUserId)}
                            disabled={!!actionLoading}
                          >
                            Connect
                          </button>
                        )}
                        <button 
                          className={`btn-danger ${actionLoading === `block-${matchUserId}` ? "btn-loading" : ""}`} 
                          onClick={() => blockUser(matchUserId)}
                          disabled={!!actionLoading}
                        >
                          Block
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="pagination-controls">
              <button onClick={handlePrevPage} disabled={currentPage === 1}>
                <ChevronLeft size={18} /> Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button onClick={handleNextPage} disabled={currentPage === totalPages}>
                Next <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
      
      <div style={{ marginTop: "30px", display: "flex", justifyContent: "center" }}>
        <button 
          className="back-btn" 
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={20} /> Back
        </button>
      </div>

    </div>
  );
}

export default Matches;