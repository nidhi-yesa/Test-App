import { useEffect, useState } from "react";

type StatusData = {
  status: string;
  message: string;
  environment: string;
  timestamp: string;
  uptime: number;
};

type InfoData = {
  appName: string;
  version: string;
  nodeVersion: string;
  platform: string;
};

function StatusBadge({ status }: { status: string }) {
  const isOk = status === "ok";
  return (
    <span className={`badge ${isOk ? "badge-ok" : "badge-error"}`}>
      <span className={`dot ${isOk ? "dot-ok" : "dot-error"}`} />
      {isOk ? "Online" : "Error"}
    </span>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <div className="card-title">{title}</div>
      {children}
    </div>
  );
}

export default function App() {
  const [status, setStatus] = useState<StatusData | null>(null);
  const [info, setInfo] = useState<InfoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/status").then((r) => r.json()),
      fetch("/api/info").then((r) => r.json()),
    ])
      .then(([s, i]) => {
        setStatus(s);
        setInfo(i);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const formatUptime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="navbar-brand">
            <div className="brand-dot" />
            Test Deploy App
          </div>
          <div className="navbar-right">
            {status ? <StatusBadge status={status.status} /> : <span className="badge-loading">Connecting...</span>}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="hero">
        <div className="hero-inner">
          <div className="hero-label">GitHub → Render Pipeline</div>
          <h1 className="hero-title">Deployment is Live</h1>
          <p className="hero-sub">
            This app auto-deploys on every push to <code>main</code> via GitHub Actions + Render.
          </p>
        </div>
      </header>

      {/* Cards */}
      <main className="main">
        {loading && (
          <div className="loading-row">
            <div className="spinner" />
            <span>Fetching server data...</span>
          </div>
        )}

        {error && (
          <div className="error-box">
            Failed to reach the server: <strong>{error}</strong>
          </div>
        )}

        {!loading && !error && status && info && (
          <>
            <div className="grid">
              <Card title="Server Status">
                <div className="stat-value">
                  <StatusBadge status={status.status} />
                </div>
                <div className="stat-meta">{status.message}</div>
              </Card>

              <Card title="Environment">
                <div className="stat-value env-tag">{status.environment}</div>
                <div className="stat-meta">Node {info.nodeVersion}</div>
              </Card>

              <Card title="Uptime">
                <div className="stat-value">{formatUptime(status.uptime)}</div>
                <div className="stat-meta">Since last restart</div>
              </Card>

              <Card title="Platform">
                <div className="stat-value platform-tag">{info.platform}</div>
                <div className="stat-meta">{info.appName} v{info.version}</div>
              </Card>
            </div>

            <Card title="Live Server Response — GET /api/status">
              <pre className="code-block">
                {JSON.stringify(status, null, 2)}
              </pre>
            </Card>

            <div className="pipeline-strip">
              <div className="pipeline-step done">
                <span className="step-icon">✓</span>
                <span>Code pushed to GitHub</span>
              </div>
              <div className="pipeline-arrow">→</div>
              <div className="pipeline-step done">
                <span className="step-icon">✓</span>
                <span>GitHub Actions CI</span>
              </div>
              <div className="pipeline-arrow">→</div>
              <div className="pipeline-step done">
                <span className="step-icon">✓</span>
                <span>Render Build</span>
              </div>
              <div className="pipeline-arrow">→</div>
              <div className="pipeline-step done">
                <span className="step-icon">✓</span>
                <span>Live on Render</span>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="footer">
        <span>Test Deploy App — React + Express + Render</span>
        {status && (
          <span className="footer-ts">
            Last checked: {new Date(status.timestamp).toLocaleTimeString()}
          </span>
        )}
      </footer>
    </div>
  );
}
