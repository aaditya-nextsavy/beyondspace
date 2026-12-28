"use client";
/**
 * Enquiry drawer. Whichever link opens it sets the reason (and the title that goes with it).
 * Fields: reason, name*, email*, phone, city, message. Posts JSON to /api/enquiry with a reCAPTCHA v3 token.
 * The reason is a custom listbox (keyboard: ↑ ↓ Enter Space Esc).
 */
import { useEffect, useRef, useState } from "react";
import { type EnquiryReason, enquiryReasons } from "@/content/site";
import { getRecaptchaToken, loadRecaptcha } from "@/lib/recaptcha";
import { useUI } from "@/lib/ui";
import { Roll } from "../Roll";
import Drawer from "./Drawer";
import Link from "next/link";

const REASONS = Object.keys(enquiryReasons) as EnquiryReason[];

function ReasonSelect({ value, onChange }: { value: EnquiryReason; onChange: (v: EnquiryReason) => void }) {
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    setAct(REASONS.indexOf(value));
    list.current?.focus({ preventScroll: true });
    const onDoc = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [open, value]);

  const pick = (v: EnquiryReason) => {
    onChange(v);
    setOpen(false);
    btn.current?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      setAct((a) => Math.min(REASONS.length - 1, a + 1));
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      setAct((a) => Math.max(0, a - 1));
      e.preventDefault();
    } else if (e.key === "Enter" || e.key === " ") {
      if (act >= 0) pick(REASONS[act]);
      e.preventDefault();
    } else if (e.key === "Escape") {
      setOpen(false);
      btn.current?.focus();
      e.stopPropagation();
    }
  };

  return (
    <div className={`f full sel${open ? " open" : ""}`} ref={wrap}>
      <span className="tag" id="whyl">
        Reason for enquiry
      </span>
      <button
        ref={btn}
        type="button"
        className="selb"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="whyl"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="selv">{value}</span>
        <svg
          className="chev"
          width="12"
          height="7"
          viewBox="0 0 12 7"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path d="M1 1l5 5 5-5" />
        </svg>
      </button>
      <ul
        ref={list}
        className="opts"
        role="listbox"
        aria-labelledby="whyl"
        tabIndex={-1}
        aria-activedescendant={act >= 0 ? `reason-${act}` : undefined}
        onKeyDown={onKey}
      >
        {REASONS.map((r, i) => (
          <li
            key={r}
            id={`reason-${i}`}
            role="option"
            aria-selected={r === value}
            className={i === act ? "act" : undefined}
            onClick={() => pick(r)}
          >
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

type Fields = { name: string; email: string; phone: string; city: string; message: string };
const EMPTY: Fields = { name: "", email: "", phone: "", city: "", message: "" };

export default function EnquiryDrawer({ recaptchaSiteKey }: { recaptchaSiteKey: string }) {
  const { drawer, reason, setReason, enquiryKey, closeDrawer } = useUI();
  const [f, setF] = useState<Fields>(EMPTY);
  const [bad, setBad] = useState<{ name?: boolean; email?: boolean }>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sentName, setSentName] = useState("");
  const nameIn = useRef<HTMLInputElement>(null);
  const emailIn = useRef<HTMLInputElement>(null);

  const statusNow = useRef(status);
  statusNow.current = status;
  const reset = () => {
    setF(EMPTY);
    setBad({});
    setStatus("idle");
  };

  // a fresh enquiry after a sent one starts with a clean form
  useEffect(() => {
    if (statusNow.current === "sent") reset();
  }, [enquiryKey]);

  // closing the drawer discards the form: what was typed and any error marks.
  // Cleared once it has slid out (1.1s, drawers.css) so nothing visibly empties on the way;
  // an enquiry still sending is left alone so its result can land.
  const isOpen = drawer === "enquire";
  const wasOpen = useRef(false);
  useEffect(() => {
    if (isOpen) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    const t = setTimeout(() => {
      if (statusNow.current !== "sending") reset();
    }, 1100);
    return () => clearTimeout(t);
  }, [isOpen]);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // a name needs at least 3 letters: "a", "ab", "a b" or "..." are not accepted
    const b = { name: (f.name.match(/\p{L}/gu) ?? []).length < 3, email: !/^\S+@\S+\.\S+$/.test(f.email) };
    setBad(b);
    if (b.name || b.email) {
      // bring the first field that needs attention into view (its line and label turn red)
      const first = (b.name ? nameIn : emailIn).current;
      if (first) {
        first.closest(".f")?.scrollIntoView({ behavior: "smooth", block: "center" });
        first.focus({ preventScroll: true });
      }
      return;
    }
    setStatus("sending");
    try {
      const recaptchaToken = await getRecaptchaToken(recaptchaSiteKey, "enquiry");
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, ...f, recaptchaToken }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSentName(f.name.trim().split(" ")[0]);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <Drawer
      id="enquire"
      label="Enquire"
      className="enq"
      bodyClassName={`ef${status === "sent" ? " sent" : ""}`}
      withContact
    >
      <h2 className="dr">{enquiryReasons[reason]}</h2>
      <form noValidate className="dr" onSubmit={submit} onFocus={() => loadRecaptcha(recaptchaSiteKey).catch(() => {})}>
        <ReasonSelect value={reason} onChange={setReason} />
        <div className={`f${bad.name ? " bad" : ""}`}>
          <label className="tag" htmlFor="nm">
            Name
            <span className="req" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={nameIn}
            id="nm"
            autoComplete="name"
            required
            minLength={3}
            aria-invalid={bad.name || undefined}
            value={f.name}
            onChange={set("name")}
          />
        </div>
        <div className={`f${bad.email ? " bad" : ""}`}>
          <label className="tag" htmlFor="em">
            Email
            <span className="req" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={emailIn}
            id="em"
            type="email"
            autoComplete="email"
            required
            aria-invalid={bad.email || undefined}
            value={f.email}
            onChange={set("email")}
          />
        </div>
        <div className="f">
          <label className="tag" htmlFor="ph">
            Phone
          </label>
          <input id="ph" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} />
        </div>
        <div className="f">
          <label className="tag" htmlFor="ct">
            City
          </label>
          <input id="ct" autoComplete="address-level2" value={f.city} onChange={set("city")} />
        </div>
        <div className="f full last">
          <label className="tag" htmlFor="msg">
            Tell us more
          </label>
          <textarea id="msg" rows={3} value={f.message} onChange={set("message")} />
        </div>
        {/* the notice the DPDP Act asks for, readable on its own; the policy opens in a new tab so the form keeps what was typed */}
        <p className="enote">
          We use your name, email, phone, city and message only to reply to this enquiry and to discuss your project.
          You can withdraw your consent or ask us to delete your details at any time by writing to
          hello@beyondspaces.in.{" "}
          <Link href="/privacy" target="_blank">
            Privacy policy
          </Link>
        </p>
        <button className="send" type="submit" disabled={status === "sending"}>
          <Roll>{status === "sending" ? "Sending" : "Send enquiry"}</Roll>
        </button>
        {recaptchaSiteKey && (
          <p className="rc">
            This site is protected by reCAPTCHA and the Google{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
              Terms of Service
            </a>{" "}
            apply.
          </p>
        )}
        {status === "error" && (
          <p className="ferr tag" role="alert">
            That didn&apos;t go through. Please try again, or write to us directly.
          </p>
        )}
      </form>
      <div className="done" role="status">
        <p>Thank you{sentName ? `, ${sentName}` : ""}. The studio will be in touch shortly.</p>
        <button className="lk" type="button" onClick={closeDrawer}>
          Back to the site
        </button>
      </div>
    </Drawer>
  );
}
