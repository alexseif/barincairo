import React, { useState } from "react";
import { MessageCircle, Mail, ArrowUpRight, CheckCircle2, AlertCircle, Loader2, Send } from "lucide-react";
import { CONTACT_CONFIG } from "@/lib/config";
import { subscribeUser } from "@/lib/api";

export interface PersonalCrawlCardProps {
  whatsappNumber: string;
  contactEmail: string;
  className?: string;
}

export default function PersonalCrawlCard({
  whatsappNumber,
  contactEmail,
  className = "",
}: PersonalCrawlCardProps) {
  const [mode, setMode] = useState<"bar-hop" | "updates">("bar-hop");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [preferredArea, setPreferredArea] = useState("downtown");
  const [groupSize, setGroupSize] = useState("2-4 people");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, "");
  const buildWaUrl = (customText: string) =>
    cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(customText)}`
      : `https://wa.me/?text=${encodeURIComponent(customText)}`;

  const waUrl = buildWaUrl(CONTACT_CONFIG.DEFAULT_WA_MESSAGE);
  const mailtoUrl = `mailto:${encodeURIComponent(contactEmail)}?subject=${encodeURIComponent("Cairo Bar Hop")}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanWa = whatsapp.trim();
    const cleanEmail = email.trim();
    const cleanName = name.trim();
    const cleanMsg = message.trim();

    if (!cleanWa && !cleanEmail) {
      setErrorMsg("Add your WhatsApp number or email so I can reply to you.");
      return;
    }

    if (cleanWa && cleanWa.replace(/\D/g, "").length < 8) {
      setErrorMsg("Please enter a valid WhatsApp number (at least 8 digits).");
      return;
    }

    if (cleanEmail && (!cleanEmail.includes("@") || !cleanEmail.includes("."))) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const ok = await subscribeUser({
        name: cleanName || undefined,
        whatsapp_number: cleanWa || undefined,
        email: cleanEmail || undefined,
        bar_hop_interest: mode === "bar-hop",
        preferred_area: mode === "bar-hop" ? preferredArea : undefined,
        group_size: mode === "bar-hop" ? groupSize : undefined,
        message: cleanMsg || undefined,
        source: mode === "bar-hop" ? "bar_hop_form" : "newsletter_form",
      });

      if (ok) {
        setSubmitted(true);
      } else {
        setErrorMsg("Could not save right now. You can also message me directly on WhatsApp below.");
      }
    } catch {
      setErrorMsg("Could not connect right now. Try messaging me directly on WhatsApp below.");
    } finally {
      setLoading(false);
    }
  };

  const summaryWaText =
    mode === "bar-hop"
      ? `Hey! I just signed up on barincairo.com for a bar hop${name ? ` (${name})` : ""}. Area: ${preferredArea}, Group: ${groupSize}.${message ? ` Note: ${message}` : ""}`
      : CONTACT_CONFIG.DEFAULT_WA_MESSAGE;

  return (
    <div className={`flex flex-col gap-16 ${className}`}>
      {/* Section 1: Subscribe or Request a Bar Hop */}
      <section
        id="subscribe"
        className="grid gap-10 border-t border-primary/25 pt-12 lg:grid-cols-[0.75fr_1.25fr]"
      >
        <div className="flex flex-col justify-between gap-6">
          <div>
            <p className="mb-4 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-accent">
              Bar Hops &amp; Updates
            </p>
            <h2 className="font-serif text-4xl leading-[0.92] tracking-[-0.05em] text-primary sm:text-5xl lg:text-6xl">
              Know where
              <br />
              <em className="font-normal">to go next.</em>
            </h2>
            <p className="mt-5 max-w-md font-serif text-xl leading-relaxed text-primary/85">
              Want to join a fun Cairo bar hop, plan a private night out with friends, or
              get updates when new spots are added? Drop your info or message me straight on
              WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp to plan a Cairo bar hop"
              className="flex h-12 min-h-[44px] min-w-[44px] items-center justify-center gap-2 bg-[#24332d] px-5 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-[#ede7d8] transition-colors hover:bg-accent hover:text-primary-foreground"
            >
              <MessageCircle className="size-4" />
              <span>Chat on WhatsApp</span>
              <ArrowUpRight className="size-4" />
            </a>

            <a
              href={mailtoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Send an email to plan a Cairo bar hop"
              className="flex h-12 min-h-[44px] min-w-[44px] items-center justify-center gap-2 border border-primary px-5 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Mail className="size-4" />
              <span>Send an email</span>
            </a>
          </div>
        </div>

        {/* Inline Subscribe + Bar Hop Form */}
        <div className="border border-primary/30 bg-card p-6 sm:p-8">
          {submitted ? (
            <div className="flex flex-col items-start gap-4 py-4">
              <div className="inline-flex size-12 items-center justify-center border border-accent bg-accent/15 text-accent">
                <CheckCircle2 className="size-6" />
              </div>
              <h3 className="font-serif text-3xl font-semibold text-primary">
                Got it! You&apos;re on the list.
              </h3>
              <p className="font-sans text-sm leading-relaxed text-primary/85">
                {mode === "bar-hop"
                  ? "I got your bar hop request and will reach out soon to pick the best route and timing."
                  : "Thanks for signing up. I will send you new Cairo bar finds and upcoming bar hop nights."}
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <a
                  href={buildWaUrl(summaryWaText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-primary-foreground hover:bg-accent"
                >
                  <MessageCircle className="size-4" /> Send directly on WhatsApp <ArrowUpRight className="size-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage("");
                  }}
                  className="inline-flex min-h-[44px] items-center border border-primary/40 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  Send another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Choose signup type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "bar-hop"}
                  onClick={() => setMode("bar-hop")}
                  className={`min-h-[44px] border px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] transition-colors ${
                    mode === "bar-hop"
                      ? "border-primary bg-primary text-primary-foreground font-semibold"
                      : "border-primary/30 bg-background text-primary hover:border-primary"
                  }`}
                >
                  Request a Bar Hop
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "updates"}
                  onClick={() => setMode("updates")}
                  className={`min-h-[44px] border px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] transition-colors ${
                    mode === "updates"
                      ? "border-primary bg-primary text-primary-foreground font-semibold"
                      : "border-primary/30 bg-background text-primary hover:border-primary"
                  }`}
                >
                  Just Subscribe
                </button>
              </div>

              {errorMsg && (
                <div role="alert" className="flex items-start gap-2 border border-red-700/40 bg-red-50 p-3 text-xs text-red-900">
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="sub-name" className="mb-1 block font-mono text-[0.6875rem] uppercase tracking-wider text-primary">
                    Your Name
                  </label>
                  <input
                    id="sub-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="First name (optional)"
                    className="min-h-[44px] w-full border border-primary/30 bg-background px-3 py-2 text-sm text-primary placeholder:text-muted-foreground/70"
                  />
                </div>

                <div>
                  <label htmlFor="sub-whatsapp" className="mb-1 block font-mono text-[0.6875rem] uppercase tracking-wider text-primary">
                    WhatsApp Number
                  </label>
                  <input
                    id="sub-whatsapp"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+20 100 000 0000"
                    className="min-h-[44px] w-full border border-primary/30 bg-background px-3 py-2 text-sm text-primary placeholder:text-muted-foreground/70"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sub-email" className="mb-1 block font-mono text-[0.6875rem] uppercase tracking-wider text-primary">
                  Email (or use WhatsApp above)
                </label>
                <input
                  id="sub-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[44px] w-full border border-primary/30 bg-background px-3 py-2 text-sm text-primary placeholder:text-muted-foreground/70"
                />
              </div>

              {mode === "bar-hop" && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sub-area" className="mb-1 block font-mono text-[0.6875rem] uppercase tracking-wider text-primary">
                        Which Neighborhood?
                      </label>
                      <select
                        id="sub-area"
                        value={preferredArea}
                        onChange={(e) => setPreferredArea(e.target.value)}
                        className="min-h-[44px] w-full border border-primary/30 bg-background px-3 py-2 text-sm text-primary"
                      >
                        <option value="downtown">Downtown Cairo (Wust El Balad)</option>
                        <option value="zamalek">Zamalek</option>
                        <option value="dokki">Dokki</option>
                        <option value="mix">Mix of areas (surprise me)</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="sub-group" className="mb-1 block font-mono text-[0.6875rem] uppercase tracking-wider text-primary">
                        Group Size
                      </label>
                      <select
                        id="sub-group"
                        value={groupSize}
                        onChange={(e) => setGroupSize(e.target.value)}
                        className="min-h-[44px] w-full border border-primary/30 bg-background px-3 py-2 text-sm text-primary"
                      >
                        <option value="Solo (join a group)">Just me (join a group)</option>
                        <option value="2-4 people">2 to 4 people</option>
                        <option value="5-8 people">5 to 8 people</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sub-note" className="mb-1 block font-mono text-[0.6875rem] uppercase tracking-wider text-primary">
                      What kind of night do you want?
                    </label>
                    <textarea
                      id="sub-note"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="e.g. Thursday night, old-school pubs + one rooftop"
                      className="w-full border border-primary/30 bg-background px-3 py-2 text-sm text-primary placeholder:text-muted-foreground/70"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-accent disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    <span>{mode === "bar-hop" ? "Send Bar Hop Request" : "Subscribe for Updates"}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Section 2: Ground Rules Grid */}
      <section className="grid gap-10 border-t border-primary/25 pt-12 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
          <p className="mb-4 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-accent">
            Bar Hop Rules
          </p>
          <h2 className="font-serif text-4xl leading-[0.92] tracking-[-0.05em] text-primary sm:text-5xl lg:text-6xl">
            Ground rules
            <br />
            <em className="font-normal">for the night.</em>
          </h2>
        </div>

        <div className="lg:justify-self-end">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 font-serif leading-relaxed text-primary/90">
            <li className="flex items-start gap-4 p-2 sm:p-4">
              <span className="flex size-8 shrink-0 items-center justify-center border border-accent/40 bg-accent/10 font-mono text-[0.75rem] font-bold text-accent">
                01
              </span>
              <div>
                <strong className="font-semibold text-primary">
                  Small Groups (Max 6 to 8 people):
                </strong>
                <p className="mt-1 text-primary/85 leading-snug">
                  Old Cairo bars and hidden spots do not have huge tables. Keeping groups
                  small means everyone gets a good seat.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-4 p-2 sm:p-4">
              <span className="flex size-8 shrink-0 items-center justify-center border border-accent/40 bg-accent/10 font-mono text-[0.75rem] font-bold text-accent">
                02
              </span>
              <div>
                <strong className="font-semibold text-primary">
                  Good Hangouts Over Heavy Drinking:
                </strong>
                <p className="mt-1 text-primary/85 leading-snug">
                  You never have to rush a drink. It is about cool old rooms, street stories,
                  good music, and fun company.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-4 p-2 sm:p-4">
              <span className="flex size-8 shrink-0 items-center justify-center border border-accent/40 bg-accent/10 font-mono text-[0.75rem] font-bold text-accent">
                03
              </span>
              <div>
                <strong className="font-semibold text-primary">Respect the Neighborhood:</strong>
                <p className="mt-1 text-primary/85 leading-snug">
                  Be kind to staff, regulars, and neighbors. Many of these bars have been
                  around for decades.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-4 p-2 sm:p-4">
              <span className="flex size-8 shrink-0 items-center justify-center border border-accent/40 bg-accent/10 font-mono text-[0.75rem] font-bold text-accent">
                04
              </span>
              <div>
                <strong className="font-semibold text-primary">Tip Generously:</strong>
                <p className="mt-1 text-primary/85 leading-snug">
                  Leave a generous tip for waiters and bartenders. Small gestures go a long
                  way in Cairo.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
