import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

import Signup from "./auth/Signup";
import Login from "./auth/Login";
import Home from "./dashboards/Home";
import ProtectedRoute from "./auth/components/ProtectedRoute";

import Sidebar from "./sidebar/sidebar";

import Dashboard from "./dashboards/dashboard";
import Upload from "./dashboards/upload";
import Generate from "./dashboards/Generate";
import Review from "./dashboards/result";
import Logs from "./dashboards/logs";
import Support from "./dashboards/support";
import SendingStatus from "./dashboards/sending-status";
import ToastContainer from "./components/ToastContainer";
import AuthError from "./pages/AuthError";

function App() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        {/* Public routes */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/auth-error" element={<AuthError />} />

        {/* Public landing page */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <Layout>
                <Upload />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/generate"
          element={
            <ProtectedRoute>
              <Layout>
                <Generate />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route path="/sending-status" element={<SendingStatus />} />

        <Route
          path="/logs"
          element={
            <ProtectedRoute>
              <Layout>
                <Logs />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/support"
          element={
            <ProtectedRoute>
              <Layout>
                <Support />
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

/* Shared layout for all dashboard pages */
function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event) => {
      setSidebarOpen(event.matches);
    };
    handleChange(media);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="app-content">
        <div className="mobile-toolbar">
          <button
            className="mobile-menu-button"
            type="button"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <span className="mobile-toolbar-title">ViljeTech Email Agent</span>
        </div>
        {children}
      </div>
    </div>
  );
}

export default App;
