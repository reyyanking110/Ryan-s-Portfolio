import { useEffect, useRef, useState, type FormEvent } from "react";
import { BRAND } from "../data";

const SERVICES = ["Website", "Graphic Design", "Automation", "AI Integration", "Other"] as const;

const NAME_MAX_LENGTH = 100;
const MESSAGE_MAX_LENGTH = 2000;
const COPIED_RESET_MS = 3000;

type ContactMethod = "whatsapp" | "email";
type InvalidField = "name" | "details" | null;

export default function Contact() {
  const [name, setName] = useState("");
  const [service, setService] = useState<string>("Website");
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [invalidField, setInvalidField] = useState<InvalidField>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const detailsRef = useRef<HTMLTextAreaElement>(null);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => clearTimeout(copiedTimeoutRef.current);
  }, []);

  const buildMessage = () =>
    `Assalam-u-Alaikum Reyyan!\n\nName: ${name.trim()}\nService: ${service}\n\n${msg.trim()}`;

  /**
   * Sends via an explicit method argument instead of sniffing
   * `SubmitEvent.submitter`, which is unreliable (null on Enter-key
   * submits, missing in older Safari). The WhatsApp button submits
   * the form; the email button is `type="button"` and calls this
   * directly. Native validation is disabled (`noValidate`) so this
   * one validation path — with an accessible live-region message and
   * focus moved to the offending field — is what users always get.
   */
  const send = (method: ContactMethod) => {
    if (!name.trim()) {
      setInvalidField("name");
      setFeedback("Please enter your name so I know who to reply to.");
      nameInputRef.current?.focus();
      return;
    }
    if (!msg.trim()) {
      setInvalidField("details");
      setFeedback("Please add a few details about your project.");
      detailsRef.current?.focus();
      return;
    }
    setInvalidField(null);

    const text = buildMessage();
    if (method === "email") {
      window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(
        `${service} inquiry from ${name.trim()}`,
      )}&body=${encodeURIComponent(text)}`;
      setFeedback("Your email app was requested. Review and send your message there.");
      return;
    }

    const opened = window.open(`${BRAND.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
    if (opened) opened.opener = null;
    setFeedback(
      opened
        ? "WhatsApp opened in a new tab. Review and send your message there."
        : "WhatsApp could not be opened. Allow pop-ups or use the WhatsApp contact link.",
    );
  };

  const submitWhatsApp = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    send("whatsapp");
  };

  const copyEmail = async () => {
    clearTimeout(copiedTimeoutRef.current);
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopied(true);
      setFeedback("Email address copied to clipboard.");
      copiedTimeoutRef.current = setTimeout(() => setCopied(false), COPIED_RESET_MS);
    } catch {
      setCopied(false);
      setFeedback(
        "Could not copy the email address. Select and copy it from the contact details above.",
      );
    }
  };

  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div>
          <p className="kicker">CONTACT</p>
          <h2 id="contact-title">
            Let&apos;s work
            <br />
            together<span className="accent">.</span>
          </h2>
          <p className="contact-intro">
            Have a website, design or automation in mind? Tell me a little about it.
          </p>
          <div className="contact-links">
            <a href={BRAND.whatsapp} target="_blank" rel="noreferrer">
              <span>WhatsApp</span>
              <strong>{BRAND.phone} ↗</strong>
            </a>
            <a href={`mailto:${BRAND.email}`}>
              <span>Email</span>
              <strong>{BRAND.email} ↗</strong>
            </a>
            <a href={BRAND.github} target="_blank" rel="noreferrer">
              <span>GitHub</span>
              <strong>@{BRAND.githubHandle} ↗</strong>
            </a>
            <a href={BRAND.instagram} target="_blank" rel="noreferrer">
              <span>Instagram</span>
              <strong>@{BRAND.instagramHandle} ↗</strong>
            </a>
          </div>
          <button className="copy-btn" type="button" onClick={copyEmail}>
            {copied ? "Email copied!" : "Copy email address"}
          </button>
        </div>

        <form onSubmit={submitWhatsApp} className="contact-form" noValidate>
          <h3>Tell me about your project</h3>

          <label htmlFor="contact-name">Your Name</label>
          <input
            ref={nameInputRef}
            id="contact-name"
            name="name"
            autoComplete="name"
            required
            maxLength={NAME_MAX_LENGTH}
            aria-invalid={invalidField === "name" ? true : undefined}
            aria-describedby={invalidField === "name" ? "contact-feedback" : undefined}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (invalidField === "name") setInvalidField(null);
            }}
            placeholder="Your name"
          />

          <fieldset>
            <legend>I need help with</legend>
            <div className="pills">
              {SERVICES.map((s) => (
                <button
                  type="button"
                  key={s}
                  aria-pressed={service === s}
                  onClick={() => setService(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <label htmlFor="contact-details">Project Details</label>
          <textarea
            ref={detailsRef}
            id="contact-details"
            name="details"
            required
            rows={5}
            maxLength={MESSAGE_MAX_LENGTH}
            aria-invalid={invalidField === "details" ? true : undefined}
            aria-describedby={
              invalidField === "details" ? "contact-feedback" : "contact-details-hint"
            }
            value={msg}
            onChange={(e) => {
              setMsg(e.target.value);
              if (invalidField === "details") setInvalidField(null);
            }}
            placeholder="What would you like to build?"
          />
          <p id="contact-details-hint" className="form-hint">
            {msg.length} / {MESSAGE_MAX_LENGTH} characters
          </p>

          <div className="form-actions">
            <button type="submit" className="button primary">
              Send on WhatsApp <span aria-hidden="true">↗</span>
            </button>
            <button className="button secondary" type="button" onClick={() => send("email")}>
              Send Email
            </button>
          </div>
          <p className="form-note">
            This opens WhatsApp or your email app with a draft. Nothing sends automatically.
          </p>
          <p id="contact-feedback" role="status" aria-live="polite" className="form-feedback">
            {feedback}
          </p>
        </form>
      </div>
    </section>
  );
}
