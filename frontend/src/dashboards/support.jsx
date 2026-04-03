import "../styles/support.css";

export default function Support() {
  return (
    <div className="support-page">
      <header className="support-hero">
        <div className="support-hero-content">
          <p className="support-eyebrow">Support</p>
          <h1 className="support-title">We are here to help your campaigns run smoothly.</h1>
          <p className="support-subtitle">
            Reach the ViljeTech team for setup, deliverability, or account issues.
            We typically respond within one business day.
          </p>
          <div className="support-cta-row">
            <a className="support-cta primary" href="mailto:viljetech@hmail.com">
              Email Support
            </a>
            <div className="support-email">
              <span className="support-email-label">Support email</span>
              <span className="support-email-value">viljetech@hmail.com</span>
            </div>
          </div>
        </div>
        <div className="support-hero-art">
          <div className="support-orbit"></div>
          <div className="support-orbit support-orbit-two"></div>
          <div className="support-card">
            <p className="support-card-title">Quick checks</p>
            <ul className="support-card-list">
              <li>SMTP settings saved correctly</li>
              <li>Recipient list validated</li>
              <li>Token not expired</li>
            </ul>
          </div>
        </div>
      </header>

      <section className="support-grid">
        <div className="support-panel">
          <h3>Before you write</h3>
          <p>
            Include the campaign subject, approximate send time, and any error message shown
            in the UI. This helps us troubleshoot quickly.
          </p>
        </div>
        <div className="support-panel">
          <h3>What we can assist with</h3>
          <p>
            Template issues, failed deliveries, authentication problems, and API integration
            guidance for new teams.
          </p>
        </div>
        <div className="support-panel">
          <h3>Escalations</h3>
          <p>
            For urgent delivery incidents, add the word URGENT to the subject line of your email.
          </p>
        </div>
      </section>
    </div>
  );
}
