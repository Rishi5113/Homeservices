import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { LanguageProvider } from "./lib/i18n.tsx";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("React Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "600px", margin: "40px auto", background: "#fff", borderRadius: "16px", border: "1px solid #e2e8f0", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)" }}>
          <h2 style={{ color: "#ef4444", fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>Something went wrong</h2>
          <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "16px" }}>The application encountered an unexpected error. Click below to reload.</p>
          <pre style={{ background: "#f8fafc", padding: "12px", borderRadius: "8px", fontSize: "12px", overflowX: "auto", border: "1px solid #cbd5e1", color: "#b91c1c" }}>
            {this.state.error?.message || "Unknown error"}
            {"\n"}
            {this.state.error?.stack}
          </pre>
          <div style={{ marginTop: "16px", display: "flex", gap: "10px" }}>
            <button
              onClick={() => { localStorage.clear(); window.location.href = "/"; }}
              style={{ background: "#ef4444", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}
            >
              Clear Storage & Reset
            </button>
            <button
              onClick={() => window.location.reload()}
              style={{ background: "#2563eb", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Register PWA Service Worker for Mobile App support
if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.log('SW registration note:', err);
    });
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
