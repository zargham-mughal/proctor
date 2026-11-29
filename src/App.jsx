import { useState } from 'react';
import ChatBot from './ChatBot.jsx';

const services = [
  {
    icon: '🤖',
    title: 'AI Chatbots & Assistants',
    text: 'Custom assistants trained on your docs that answer customers and staff around the clock.',
  },
  {
    icon: '⚙️',
    title: 'Workflow Automation',
    text: 'Connect your tools and remove repetitive manual steps, from data entry to approvals.',
  },
  {
    icon: '📊',
    title: 'Data & Insights',
    text: 'Turn scattered spreadsheets into clean pipelines, dashboards and AI-powered reports.',
  },
  {
    icon: '📄',
    title: 'Document Processing',
    text: 'Extract, classify and summarize invoices, contracts and forms automatically.',
  },
  {
    icon: '🔗',
    title: 'AI Integrations',
    text: 'Add language models to the apps you already use: CRM, helpdesk, email and more.',
  },
  {
    icon: '🎓',
    title: 'Strategy & Training',
    text: 'Find where AI pays off in your business and get your team confident using it.',
  },
];

const steps = [
  { n: '01', title: 'Discover', text: 'We map your processes and pick the highest-impact opportunities.' },
  { n: '02', title: 'Build', text: 'We design, build and test your automation in short, visible iterations.' },
  { n: '03', title: 'Launch & Support', text: 'We deploy, train your team and keep improving it after go-live.' },
];

const stats = [
  { value: '40%', label: 'average time saved' },
  { value: '24/7', label: 'automated operations' },
  { value: '2–6 wks', label: 'typical delivery' },
];

function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="form-success">
        <h3>Thanks! 🎉</h3>
        <p>We received your message and will get back to you within one business day.</p>
      </div>
    );
  }

  return (
    <form
      className="contact-form"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className="row">
        <input type="text" placeholder="Your name" required />
        <input type="email" placeholder="Work email" required />
      </div>
      <textarea rows="4" placeholder="What would you like to automate?" required />
      <button type="submit" className="btn btn-primary">Send message</button>
    </form>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <a href="#top" className="logo">
            <span className="logo-mark">P</span>Proctor
          </a>
          <button className="menu-toggle" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
          <nav className={menuOpen ? 'links open' : 'links'}>
            <a href="#services" onClick={close}>Services</a>
            <a href="#process" onClick={close}>Process</a>
            <a href="#contact" onClick={close}>Contact</a>
            <a href="#contact" className="btn btn-small" onClick={close}>Get started</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container">
            <span className="badge">AI & Automation Agency</span>
            <h1>
              Put your busywork on <span className="gradient">autopilot</span>.
            </h1>
            <p className="lead">
              Proctor builds AI assistants and automations that handle repetitive work, so your team can
              focus on what matters.
            </p>
            <div className="hero-cta">
              <a href="#contact" className="btn btn-primary">Book a free consultation</a>
              <a href="#services" className="btn btn-ghost">Explore services</a>
            </div>
            <div className="stats">
              {stats.map((s) => (
                <div key={s.label} className="stat">
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="section">
          <div className="container">
            <h2>What we do</h2>
            <p className="section-sub">End-to-end AI and automation, tailored to how your business works.</p>
            <div className="grid">
              {services.map((s) => (
                <article key={s.title} className="card">
                  <div className="card-icon">{s.icon}</div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="process" className="section alt">
          <div className="container">
            <h2>How it works</h2>
            <p className="section-sub">A simple, transparent process from idea to results.</p>
            <div className="steps">
              {steps.map((s) => (
                <div key={s.n} className="step">
                  <span className="step-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section">
          <div className="container contact">
            <div>
              <h2>Let's automate something</h2>
              <p className="section-sub left">
                Tell us about your workflow and we'll show you what AI can take off your plate.
              </p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} Proctor. All rights reserved.</span>
          <span>AI · Automation · Results</span>
        </div>
      </footer>

      <ChatBot />
    </>
  );
}
