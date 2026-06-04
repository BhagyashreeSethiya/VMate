import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import { Link, ChevronLeft, ChevronRight, Check, X, ArrowLeft } from "lucide-react";

function Requests() {
  const navigate = useNavigate();
  
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);

  // Pagination States
  const [incomingPage, setIncomingPage] = useState(1);
  const [incomingTotalPages, setIncomingTotalPages] = useState(1);

  const [outgoingPage, setOutgoingPage] = useState(1);
  const [outgoingTotalPages, setOutgoingTotalPages] = useState(1);

  // ✨ UI States
  const [isFetching, setIsFetching] = useState(true); // Skeleton Loader State
  const [processingId, setProcessingId] = useState(null); // Button Lock State

  const requestsPerPage = 5; 
  const token = localStorage.getItem("token");

  // 🔹 INITIAL LOAD: Fetch both concurrently for smooth skeleton transition
  useEffect(() => {
    if (!token) {
      setIsFetching(false);
      return;
    }
    const loadInitialData = async () => {
      await Promise.all([fetchIncoming(1), fetchOutgoing(1)]);
      setIsFetching(false); // ✨ Skeleton hatao
    };
    loadInitialData();
  }, [token]);

  // 🔹 PAGINATION LOADS: Fetch individually without showing full-page skeleton
  useEffect(() => {
    if (!isFetching) fetchIncoming(incomingPage);
  }, [incomingPage]);

  useEffect(() => {
    if (!isFetching) fetchOutgoing(outgoingPage);
  }, [outgoingPage]);

  const fetchIncoming = async (page = incomingPage) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/incoming?page=${page}&limit=${requestsPerPage}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return;
      const data = await res.json();
      
      if (data && data.data) {
        setIncoming(data.data);
        setIncomingTotalPages(data.total_pages);
      } else {
        setIncoming(data || []);
      }
    } catch (err) {
      console.error("Error fetching incoming requests:", err);
    }
  };

  const fetchOutgoing = async (page = outgoingPage) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/outgoing?page=${page}&limit=${requestsPerPage}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return;
      const data = await res.json();
      
      if (data && data.data) {
        setOutgoing(data.data);
        setOutgoingTotalPages(data.total_pages);
      } else {
        setOutgoing(data || []);
      }
    } catch (err) {
      console.error("Error fetching outgoing requests:", err);
    }
  };

  const acceptRequest = async (id) => {
    setProcessingId(id);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/${id}/accept`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) fetchIncoming();
    } catch (err) {
      console.error("Error accepting request:", err);
    } finally {
      setProcessingId(null);
    }
  };

  const rejectRequest = async (id) => {
    setProcessingId(id);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/${id}/reject`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) fetchIncoming();
    } catch (err) {
      console.error("Error rejecting request:", err);
    } finally {
      setProcessingId(null);
    }
  };


  // ==========================================================================
  // ✨ SKELETON UI: Lists ke liye Skeleton Loading Card Design
  // ==========================================================================
  if (isFetching) {
    return (
      <div className="requests-container">
        {/* Skeleton Back Button */}
        <div className="skeleton-box" style={{ height: "35px", width: "160px", borderRadius: "8px", marginBottom: "25px" }}></div>

        {/* Skeleton Headers */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "35px" }}>
          <div className="skeleton-box" style={{ height: "32px", width: "220px", marginBottom: "10px", borderRadius: "6px" }} ></div>
          <div className="skeleton-box" style={{ height: "18px", width: "280px", borderRadius: "4px" }} ></div>
        </div>

        <div className="requests-grid">
          
          {/* Skeleton Incoming Column */}
          <div>
            <h3>Incoming</h3>
            {[1, 2, 3].map(i => (
              <div key={i} className="request-card" style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <div className="skeleton-box" style={{ height: "20px", width: "60%", borderRadius: "4px" }}></div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <div className="skeleton-box" style={{ height: "34px", width: "85px", borderRadius: "6px" }}></div>
                  <div className="skeleton-box" style={{ height: "34px", width: "85px", borderRadius: "6px" }}></div>
                </div>
              </div>
            ))}
          </div>

          {/* Skeleton Outgoing Column */}
          <div>
            <h3>Sent</h3>
            {[1, 2, 3].map(i => (
              <div key={i} className="request-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div className="skeleton-box" style={{ height: "20px", width: "50%", borderRadius: "4px" }}></div>
                <div className="skeleton-box" style={{ height: "26px", width: "70px", borderRadius: "12px" }}></div>
              </div>
            ))}
          </div>

        </div>
      </div>
    );
  }

  // ==========================================================================
  // ✨ ORIGINAL UI: Data load hone ke baad actual cards dikhenge
  // ==========================================================================
  return (
    <div className="requests-container">
      
      {/* Sleek Back to Dashboard Navigation Button */}
      <button 
        onClick={() => navigate("/dashboard")}
        style={{
          display: "flex", alignItems: "center", gap: "6px",
          background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)",
          color: "#94a3b8", padding: "8px 14px", borderRadius: "8px", cursor: "pointer",
          fontSize: "0.85rem", fontWeight: "500", marginBottom: "25px", transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = "#8b5cf6"; e.currentTarget.style.borderColor = "rgba(139, 92, 246, 0.3)"; e.currentTarget.style.background = "rgba(139, 92, 246, 0.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"; e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
        }}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      <h2 className="flex-center">
        <Link color="#8b5cf6" size={28} /> Connections
      </h2>
      <p className="subtitle text-center">Manage your roommate requests</p>

      <div className="requests-grid">
        
        {/* 🔹 INCOMING SECTION */}
        <div>
          <h3>Incoming</h3>
          
          {incoming.length === 0 ? (
            <p className="subtitle">No requests yet</p>
          ) : (
            incoming.map((req) => (
              <div key={req.id} className="request-card">
                <p className="name">{req.sender?.name || "Unknown User"}</p>
                {req.status === "pending" ? (
                  <div className="actions">
                    <button 
                      className="accept-btn" 
                      onClick={() => acceptRequest(req.id)}
                      disabled={processingId === req.id}
                      style={{ display: "flex", alignItems: "center", gap: "4px" }}
                    >
                      <Check size={16} /> {processingId === req.id ? "..." : "Accept"}
                    </button>
                    <button 
                      className="reject-btn" 
                      onClick={() => rejectRequest(req.id)}
                      disabled={processingId === req.id}
                      style={{ display: "flex", alignItems: "center", gap: "4px" }}
                    >
                      <X size={16} /> {processingId === req.id ? "..." : "Reject"}
                    </button>
                  </div>
                ) : (
                  <span className={`status ${req.status}`}>{req.status}</span>
                )}
              </div>
            ))
          )}

          {incomingTotalPages > 1 && (
            <div className="mini-pagination">
              <button 
                className="page-btn"
                onClick={() => setIncomingPage(prev => Math.max(prev - 1, 1))} 
                disabled={incomingPage === 1}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <span>{incomingPage} / {incomingTotalPages}</span>
              <button 
                className="page-btn"
                onClick={() => setIncomingPage(prev => Math.min(prev + 1, incomingTotalPages))} 
                disabled={incomingPage === incomingTotalPages}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>

        {/* 🔹 OUTGOING (SENT) SECTION */}
        <div>
          <h3>Sent</h3>

          {outgoing.length === 0 ? (
            <p className="subtitle">No sent requests</p>
          ) : (
            outgoing.map((req) => (
              <div key={req.id} className="request-card">
                <p className="name">{req.receiver?.name || "Unknown User"}</p>
                <span className={`status ${req.status}`}>{req.status}</span>
              </div>
            ))
          )}

          {outgoingTotalPages > 1 && (
            <div className="mini-pagination">
              <button 
                className="page-btn"
                onClick={() => setOutgoingPage(prev => Math.max(prev - 1, 1))} 
                disabled={outgoingPage === 1}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <span>{outgoingPage} / {outgoingTotalPages}</span>
              <button 
                className="page-btn"
                onClick={() => setOutgoingPage(prev => Math.min(prev + 1, outgoingTotalPages))} 
                disabled={outgoingPage === outgoingTotalPages}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Requests;