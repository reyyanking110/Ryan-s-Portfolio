import { useState, type FormEvent } from "react";
import { BRAND } from "../data";

const SERVICES = ["Website", "Graphic Design", "Automation", "AI Integration", "Other"];

export default function Contact() {
  const [name, setName] = useState("");
  const [service, setService] = useState("Website");
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");
  const text = `Assalam-u-Alaikum Reyyan!\n\nName: ${name.trim()}\nService: ${service}\n\n${msg.trim()}`;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !msg.trim()) {
      setFeedback("Please enter your name and project details.");
      return;
    }
    const method = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("data-method");
    if (method === "email") {
      window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(`${service} inquiry from ${name.trim()}`)}&body=${encodeURIComponent(text)}`;
      setFeedback("Your email app was requested. Review and send your message there.");
      return;
    }
    const opened = window.open(`${BRAND.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
    if (opened) opened.opener = null;
    setFeedback(opened ? "WhatsApp opened in a new tab. Review and send your message there." : "WhatsApp could not be opened. Allow pop-ups or use the WhatsApp contact link.");
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopied(true);
      setFeedback("Email address copied to clipboard.");
    } catch {
      setCopied(false);
      setFeedback("Could not copy the email address. Select and copy it from the contact details above.");
    }
  };

  return <section id="contact" className="contact-section" aria-labelledby="contact-title">
    <div className="wrap contact-grid">
      <div>
        <p className="kicker">CONTACT</p>
        <h2 id="contact-title">Let's work<br />together<span className="accent">.</span></h2>
        <p className="contact-intro">Have a website, design or automation in mind? Tell me a little about it.</p>
        <div className="contact-links">
          <a href={BRAND.whatsapp} target="_blank" rel="noreferrer"><span>WhatsApp</span><strong>{BRAND.phone} ↗</strong></a>
          <a href={`mailto:${BRAND.email}`}><span>Email</span><strong>{BRAND.email} ↗</strong></a>
          <a href={BRAND.github} target="_blank" rel="noreferrer"><span>GitHub</span><strong>@{BRAND.githubHandle} ↗</strong></a>
          <a href={BRAND.instagram} target="_blank" rel="noreferrer"><span>Instagram</span><strong>@{BRAND.instagramHandle} ↗</strong></a>
        </div>
        <button className="copy-btn" type="button" onClick={copyEmail}>{copied ? "Email copied!" : "Copy email address"}</button>
      </div>
      <form onSubmit={submit} className="contact-form">
        <h3>Tell me about your project</h3>
        <label htmlFor="contact-name">Your Name</label>
        <input id="contact-name" name="name" autoComplete="name" required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" />
        <fieldset><legend>I need help with</legend><div className="pills">{SERVICES.map(s=><button type="button" key={s} aria-pressed={service===s} onClick={()=>setService(s)}>{s}</button>)}</div></fieldset>
        <label htmlFor="contact-details">Project Details</label>
        <textarea id="contact-details" name="details" required rows={5} value={msg} onChange={e=>setMsg(e.target.value)} placeholder="What would you like to build?" />
        <div className="form-actions"><button type="submit" className="button primary">Send on WhatsApp <span aria-hidden="true">↗</span></button><button className="button secondary" data-method="email" type="submit">Send Email</button></div>
        <p className="form-note">This opens WhatsApp or your email app with a draft. Nothing sends automatically.</p>
        <p role="status" aria-live="polite" className="form-feedback">{feedback}</p>
      </form>
    </div>
  </section>;
}
