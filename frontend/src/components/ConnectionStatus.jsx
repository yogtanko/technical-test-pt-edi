function ConnectionStatus({ healthData, apiMessage }) {
  return (
    <div className="status-grid">
      {/* Client Status Card */}
      <div className="status-card">
        <h4>React Frontend</h4>
        <p>Aplikasi frontend berjalan normal menggunakan Vite server.</p>
        <div className="status-indicator">
          <span className="dot dot-success"></span>
          <span>Aktif</span>
        </div>
      </div>

      {/* Backend Status Card */}
      <div className="status-card">
        <h4>Node.js Backend</h4>
        <p>Backend API merespons dengan pesan:<br /><strong>"{apiMessage || 'Sedang memuat...'}"</strong></p>
        <div className="status-indicator">
          <span className="dot dot-success"></span>
          <span>Online (Port 5000)</span>
        </div>
      </div>

      {/* Database Status Card */}
      <div className="status-card">
        <h4>Supabase PostgreSQL</h4>
        <p>
          {healthData?.database === 'CONNECTED'
            ? 'Berhasil melakukan query ke Supabase Database secara live!'
            : 'Belum terhubung. Konfigurasikan DATABASE_URL Anda di backend/.env'}
        </p>
        <div className="status-indicator">
          <span className={`dot ${healthData?.database === 'CONNECTED' ? 'dot-success' : 'dot-danger'}`}></span>
          <span>{healthData?.database === 'CONNECTED' ? 'Terkoneksi' : 'Terputus'}</span>
        </div>
      </div>
    </div>
  );
}

export default ConnectionStatus;
