import { useState, useEffect } from "react";
import { api } from "./services/api";
import AuthForm from "./components/AuthForm";
import ConnectionStatus from "./components/ConnectionStatus";
import AdminPanel from "./components/AdminPanel";
import CandidateForm from "./components/CandidateForm";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [healthData, setHealthData] = useState(null);
  const [apiMessage, setApiMessage] = useState("");
  const [viewMode, setViewMode] = useState(""); // 'dashboard', 'admin', or 'biodata'

  // 1. Fetch system status (health + greeting message)
  const fetchStatus = async () => {
    try {
      const health = await api.getHealth();
      setHealthData(health);

      const msg = await api.getMessage();
      setApiMessage(msg.message);
    } catch (err) {
      console.error("Error fetching system status:", err);
    }
  };

  // 2. Validate user login session
  const validateSession = async () => {
    try {
      const data = await api.getProfile();
      setUser(data.user);
      // Set default view based on role
      if (!viewMode) {
        setViewMode(data.user.role === "admin" ? "admin" : "biodata");
      }
    } catch (err) {
      console.error("Session expired or invalid:", err.message);
      handleLogout();
    }
  };

  useEffect(() => {
    fetchStatus();
    if (token) {
      validateSession();
    }
  }, [token]);

  // 3. Handle auth successful signup/login
  const handleAuthSuccess = (newToken, authUser) => {
    setToken(newToken);
    setUser(authUser);
    setViewMode(authUser.role === "admin" ? "admin" : "biodata");
  };

  // 4. Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setViewMode("");
  };

  // If user is NOT logged in, render Auth page
  if (!user) {
    return <AuthForm onAuthSuccess={handleAuthSuccess} apiService={api} />;
  }

  // If user is logged in, render Dashboard
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="brand">
          <h3>PT Edi</h3>
        </div>

        {/* View Mode Toggle for Admin / Candidate Users */}
        <div className="navigation-tabs">
          {user.role === "admin" ? (
            <>
              {/* <button 
                className={`tab-btn ${viewMode === 'dashboard' ? 'active' : ''}`}
                onClick={() => setViewMode('dashboard')}
              >
                Monitor Koneksi
              </button> */}
              <button
                className={`tab-btn ${viewMode === "admin" ? "active" : ""}`}
                onClick={() => setViewMode("admin")}
              >
                Panel Admin (CRUD)
              </button>
            </>
          ) : (
            <>
              <button
                className={`tab-btn ${viewMode === "biodata" ? "active" : ""}`}
                onClick={() => setViewMode("biodata")}
              >
                Isi Biodata
              </button>
              {/* <button
                className={`tab-btn ${viewMode === "dashboard" ? "active" : ""}`}
                onClick={() => setViewMode("dashboard")}
              >
                Status Server
              </button> */}
            </>
          )}
        </div>

        <div className="user-profile">
          <span className="user-email">
            {user.email} <span className="role-tag">({user.role})</span>
          </span>
          <button className="btn-secondary logout-btn" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {viewMode === "dashboard" && (
          <>
            <section className="welcome-banner">
              <h2>Selamat Datang Kembali!</h2>
              <p>
                Sesi login Anda aktif. Berikut adalah status koneksi teknis dari
                sistem.
              </p>
            </section>

            <ConnectionStatus healthData={healthData} apiMessage={apiMessage} />
          </>
        )}

        {viewMode === "admin" && user.role === "admin" && (
          <AdminPanel apiService={api} />
        )}

        {viewMode === "biodata" && <CandidateForm apiService={api} />}
      </main>

      <footer className="dashboard-footer">
        <p>
          &copy; {new Date().getFullYear()} EDI Tech Test. Status:
          Terautentikasi.
        </p>
      </footer>
    </div>
  );
}

export default App;
