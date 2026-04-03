import { useNavigate } from "react-router-dom";
import "../styles/auth-error.css";

export default function AuthError() {
  const navigate = useNavigate();

  return (
    <div className="auth-error-page">
      <div className="auth-error-card">
        <div className="auth-error-icon">!</div>
        <h1>Access Required</h1>
        <p>Your session is invalid or expired. Please log in to continue uploading.</p>
        <div className="auth-error-actions">
          <button className="auth-error-primary" onClick={() => navigate("/login")}>
            Go to Login
          </button>
          <button className="auth-error-secondary" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
