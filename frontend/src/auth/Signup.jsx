import { useState } from "react";
import { signup, setAccessToken } from "./api";
import { notify } from "../components/toast";
import { useNavigate, Link } from "react-router-dom";
import "./Signup.css";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!agreeTerms) {
      setError("You must agree to the Terms of Service");
      notify("You must agree to the Terms of Service", "warning");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      notify("Password must be at least 8 characters", "warning");
      return;
    }

    setIsLoading(true);

    try {
      const data = await signup({ name, email, password });
      if (data.access_token) {
        sessionStorage.setItem("token", data.access_token);
        setAccessToken(data.access_token);
        navigate("/dashboard");
      } else {
        const message = data.detail || "Signup failed. Please try after some time.";
        setError(message);
        notify(message, "error");
      }
    } catch (err) {
      const message = "Signup failed. Please try after some time.";
      setError(message);
      notify(message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-shell">
        <section className="signup-panel">
          <header className="signup-brand">
            <div className="brand-mark">
              <img className="brand-logo" src="/logo.png" alt="ViljeTech logo" />
            </div>
            <span className="brand-name">ViljeTech</span>
          </header>

          <div className="signup-headline">
            <h1>Create your account</h1>
            <p>Get started with ViljeTech Email Agent and manage your campaigns.</p>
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
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                placeholder="John Doe"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Work Email</label>
              <input
                className="form-input"
                placeholder="name@viljetech.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <div className="password-header">
                <label className="form-label">Password</label>
              </div>
              <div className="password-input-container">
                <input
                  className="form-input"
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength="8"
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
              <p className="password-hint">Must be at least 8 characters</p>
            </div>

            <div className="checkbox-group">
              <input
                className="checkbox-input"
                id="agreeTerms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                disabled={isLoading}
              />
              <label className="terms-checkbox-label" htmlFor="agreeTerms">
                I agree to the{" "}
                <a className="terms-link" href="#">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a className="terms-link" href="#">
                  Privacy Policy
                </a>
              </label>
            </div>

            <button className="submit-btn" type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Account"}
            </button>

            <div className="login-link-container">
              <p>
                Already have an account?{" "}
                <Link className="login-link" to="/login">
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </section>

        <aside className="signup-visual">
          <div className="visual-content">
            <p className="visual-label">ViljeTech Email Agent</p>
            <h2>Welcome to smarter email workflows</h2>
            <p className="visual-quote">
              "ViljeTech simplifies campaign creation, so teams can focus on results."
            </p>
            <div className="visual-person">
              <div className="visual-avatar">VT</div>
              <div>
                <div className="visual-name">ViljeTech Team</div>
                <div className="visual-role">Automation Studio</div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Signup;
