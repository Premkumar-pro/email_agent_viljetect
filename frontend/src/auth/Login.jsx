import { useState } from "react";
import { login, setAccessToken } from "./api";
import { notify } from "../components/toast";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const data = await login({ email, password });
      if (data.access_token) {
        if (rememberMe) {
          localStorage.setItem("token", data.access_token);
          sessionStorage.removeItem("token");
        } else {
          sessionStorage.setItem("token", data.access_token);
          localStorage.removeItem("token");
        }
        setAccessToken(data.access_token);
        navigate("/dashboard");
      } else {
        const message = data.detail || "Invalid email or password. Please try again.";
        setError(message);
        notify(message, "error");
      }
    } catch (err) {
      const message = "Login failed. Please check your credentials and try again.";
      setError(message);
      notify(message, "error");
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <section className="login-panel">
          <header className="login-brand">
            <div className="brand-mark">
              <img className="brand-logo" src="/logo.png" alt="ViljeTech logo" />
            </div>
            <span className="brand-name">ViljeTech</span>
          </header>

          <div className="login-headline">
            <h1>Welcome Back!</h1>
            <p>Sign in to access your dashboard and continue managing campaigns.</p>
          </div>

          {error && (
            <div className="error-message">
              <div className="error-container">
                <span className="material-symbols-outlined error-icon">error</span>
                <p className="error-text">{error}</p>
              </div>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-with-icon">
                <span className="material-symbols-outlined">mail</span>
                <input
                  className="form-input"
                  placeholder="Enter your email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <div className="password-header">
                <label className="form-label">Password</label>
                <span className="forgot-link">Forgot password?</span>
              </div>
              <div className="password-input-container">
                <input
                  className="form-input"
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  <span className="material-symbols-outlined toggle-icon">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="checkbox-group">
              <input
                className="checkbox-input"
                id="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading}
              />
              <label className="checkbox-label" htmlFor="remember">
                Remember this device
              </label>
            </div>

            <button className="submit-btn" type="submit" disabled={isLoading}>
              {isLoading ? "Signing In..." : "Sign In"}
            </button>

            <div className="signup-link-container">
              <p>
                Don't have an account?{" "}
                <Link className="signup-link" to="/signup">
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </section>

        <aside className="login-visual">
          <div className="visual-content">
            <p className="visual-label">ViljeTech Email Agent</p>
            <h2>Automate outreach with smarter AI drafts</h2>
            <p className="visual-quote">
              "ViljeTech has transformed how we launch campaigns. The team ships faster and stays on-brand every time."
            </p>
            <div className="visual-person">
              <div className="visual-avatar">VA</div>
              <div>
                <div className="visual-name">Ayesha Verma</div>
                <div className="visual-role">Growth Lead at ViljeTech</div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
