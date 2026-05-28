import { useEffect, useState } from "react";
// ✨ Imported Lucide icons to replace emojis
import { Link, ChevronLeft, ChevronRight } from "lucide-react";

function Requests() {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);

  // ✨ NAYA: Pagination States for Incoming
  const [incomingPage, setIncomingPage] = useState(1);
  const [incomingTotalPages, setIncomingTotalPages] = useState(1);

  // ✨ NAYA: Pagination States for Outgoing
  const [outgoingPage, setOutgoingPage] = useState(1);
  const [outgoingTotalPages, setOutgoingTotalPages] = useState(1);

  // Pagination Limit (ek page pe kitni requests dikhani hain)
  const requestsPerPage = 5; 

  const token = localStorage.getItem("token");

  // ✨ NAYA: Incoming ke liye alag useEffect taaki sirf page change hone pe incoming fetch ho
  useEffect(() => {
    if (!token) return;
    fetchIncoming();
  }, [token, incomingPage]);

  // ✨ NAYA: Outgoing ke liye alag useEffect
  useEffect(() => {
    if (!token) return;
    fetchOutgoing();
  }, [token, outgoingPage]);

  const fetchIncoming = async () => {
    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/incoming?page=${incomingPage}&limit=${requestsPerPage}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();
      // ✨ NAYA: Naye backend format (data.data aur data.total_pages) ke hisaab se state update
      if (data && data.data) {
        setIncoming(data.data);
        setIncomingTotalPages(data.total_pages);
      } else {
        setIncoming(data || []);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const fetchOutgoing = async () => {
    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/outgoing?page=${outgoingPage}&limit=${requestsPerPage}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();
      // ✨ NAYA: Naye backend format ke hisaab se state update
      if (data && data.data) {
        setOutgoing(data.data);
        setOutgoingTotalPages(data.total_pages);
      } else {
        setOutgoing(data || []);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const acceptRequest = async (id) => {
    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/${id}/accept`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) fetchIncoming();
    } catch (err) {
      console.log(err);
    }
  };

  const rejectRequest = async (id) => {
    try {
      // ✨ Hardcoded IP replaced with Environment Variable
      const res = await fetch(`${import.meta.env.VITE_API_URL}/requests/${id}/reject`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) fetchIncoming();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="requests-container">
      {/* ✨ Replaced 🔗 emoji with Lucide Link icon */}
      <h2 style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
        <Link color="#8b5cf6" size={28} /> Connections
      </h2>
      <p className="subtitle" style={{ textAlign: "center" }}>Manage your roommate requests</p>

      <div className="requests-grid">
        
        {/* 🔹 INCOMING SECTION */}
        <div>
          <h3>Incoming</h3>
          
          {incoming.length === 0 ? (
            <p>No requests yet</p>
          ) : (
            incoming.map((req) => (
              <div key={req.id} className="request-card">
                <p className="name">{req.sender?.name || "Unknown User"}</p>
                {req.status === "pending" ? (
                  <div className="actions">
                    <button className="accept-btn" onClick={() => acceptRequest(req.id)}>Accept</button>
                    <button className="reject-btn" onClick={() => rejectRequest(req.id)}>Reject</button>
                  </div>
                ) : (
                  <span className={`status ${req.status}`}>{req.status}</span>
                )}
              </div>
            ))
          )}

          {/* ✨ FIXED: Buttons ab condition se bahar hain, hamesha dikhenge agar pages > 1 hain */}
          {incomingTotalPages > 1 && (
            <div className="mini-pagination" style={{ display: "flex", justifyContent: "space-between", marginTop: "15px", fontSize: "14px" }}>
              <button 
                style={{ display: "flex", alignItems: "center", gap: "4px", background: "transparent", color: "white", border: "none", cursor: incomingPage > 1 ? "pointer" : "not-allowed", opacity: incomingPage > 1 ? 1 : 0.5 }}
                onClick={() => setIncomingPage(prev => Math.max(prev - 1, 1))} 
                disabled={incomingPage === 1}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <span>{incomingPage} / {incomingTotalPages}</span>
              <button 
                style={{ display: "flex", alignItems: "center", gap: "4px", background: "transparent", color: "white", border: "none", cursor: incomingPage < incomingTotalPages ? "pointer" : "not-allowed", opacity: incomingPage < incomingTotalPages ? 1 : 0.5 }}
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
            <p>No sent requests</p>
          ) : (
            outgoing.map((req) => (
              <div key={req.id} className="request-card">
                <p className="name">{req.receiver?.name || "Unknown User"}</p>
                <span className={`status ${req.status}`}>{req.status}</span>
              </div>
            ))
          )}

          {/* ✨ FIXED: Sent ke buttons bhi bahar nikal diye */}
          {outgoingTotalPages > 1 && (
            <div className="mini-pagination" style={{ display: "flex", justifyContent: "space-between", marginTop: "15px", fontSize: "14px" }}>
              <button 
                style={{ display: "flex", alignItems: "center", gap: "4px", background: "transparent", color: "white", border: "none", cursor: outgoingPage > 1 ? "pointer" : "not-allowed", opacity: outgoingPage > 1 ? 1 : 0.5 }}
                onClick={() => setOutgoingPage(prev => Math.max(prev - 1, 1))} 
                disabled={outgoingPage === 1}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <span>{outgoingPage} / {outgoingTotalPages}</span>
              <button 
                style={{ display: "flex", alignItems: "center", gap: "4px", background: "transparent", color: "white", border: "none", cursor: outgoingPage < outgoingTotalPages ? "pointer" : "not-allowed", opacity: outgoingPage < outgoingTotalPages ? 1 : 0.5 }}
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