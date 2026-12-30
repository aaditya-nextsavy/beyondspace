"use client";
/**
 * Enquiry drawer. Whichever link opens it sets the reason (and the title that goes with it).
 * Fields: reason, name*, email*, phone, city, message. Posts JSON to /api/enquiry with a reCAPTCHA v3 token.
 * The reason is a custom listbox (keyboard: ↑ ↓ Enter Space Esc).
 */
import { useEffect, useRef, useState } from "react";
import { contact, type EnquiryReason, enquiryReasons } from "@/content/site";
import { CHECKED_FIELDS, type CheckedField, cleaners, fieldError } from "@/lib/enquiryFields";
import { DIAL_CODE, fullPhone, readPhone } from "@/lib/phone";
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
  const [bad, setBad] = useState<Partial<Record<CheckedField, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sentName, setSentName] = useState("");
  const form = useRef<HTMLFormElement>(null);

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

  const errorFor = (k: CheckedField, value: string) => fieldError(k, k === "phone" ? fullPhone(value) : value);

  const change = (k: keyof Fields, value: string) => {
    setF((v) => ({ ...v, [k]: value }));
    // the red mark goes as soon as the value is right; a new one waits until the field is left
    if (k !== "message" && bad[k] && !errorFor(k, value)) setBad((b) => ({ ...b, [k]: false }));
  };

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const el = e.target;
    const clean = cleaners[k];
    // an accent being composed (´ then e) is left until it becomes a letter; onCompositionEnd tidies up
    const composing = (e.nativeEvent as InputEvent).isComposing && /[\p{Sk}~]/u.test(el.value);
    if (clean && !composing && clean(el.value) !== el.value) {
      // drop what isn't allowed, keeping the caret where it was
      const caret = clean(el.value.slice(0, el.selectionStart ?? el.value.length)).length;
      el.value = clean(el.value);
      el.setSelectionRange(caret, caret);
    }
    change(k, el.value);
  };

  // the phone field: 10 digits after the +91 shown before it
  const setPhone = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target;
    const raw = el.value;
    let next = readPhone(raw);
    if (next !== raw) {
      let caret = Math.min(el.selectionStart ?? raw.length, next.length);
      // an 11th digit typed into a full number: refuse that digit rather than drop the last one
      if (raw.length === f.phone.length + 1 && next && raw.startsWith(next)) {
        next = f.phone;
        caret = Math.max(0, (el.selectionStart ?? raw.length) - 1);
      }
      el.value = next;
      el.setSelectionRange(caret, caret);
    }
    change("phone", next);
  };

  /** Everything a checked field's input needs; its message is error(k). */
  const field = (k: CheckedField) => ({
    value: f[k],
    onChange: set(k),
    onCompositionEnd: (e: React.CompositionEvent<HTMLInputElement>) => {
      const v = e.currentTarget.value;
      change(k, cleaners[k]?.(v) ?? v);
    },
    // checked on leaving the field; an empty one is only marked on sending
    onBlur: () => {
      if (f[k].trim()) setBad((b) => ({ ...b, [k]: !!errorFor(k, f[k]) }));
    },
    "aria-invalid": bad[k] || undefined,
    "aria-describedby": bad[k] ? `${k}-error` : undefined,
  });
  const error = (k: CheckedField) =>
    bad[k] && (
      <p className="fmsg" id={`${k}-error`} role="alert">
        {errorFor(k, f[k])}
      </p>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const b = Object.fromEntries(CHECKED_FIELDS.map((k) => [k, !!errorFor(k, f[k])]));
    setBad(b);
    const firstBad = CHECKED_FIELDS.find((k) => b[k]);
    if (firstBad) {
      // bring the first field that needs attention into view (its line and label turn red)
      const first = form.current?.querySelector<HTMLInputElement>(`[data-field="${firstBad}"]`);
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
        body: JSON.stringify({ reason, ...f, phone: fullPhone(f.phone), recaptchaToken }),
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
      <form
        ref={form}
        noValidate
        className="dr"
        onSubmit={submit}
        onFocus={() => loadRecaptcha(recaptchaSiteKey).catch(() => {})}
      >
        <ReasonSelect value={reason} onChange={setReason} />
        <div className={`f${bad.name ? " bad" : ""}`}>
          <label className="tag" htmlFor="nm">
            Name
            <span className="req" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="nm"
            data-field="name"
            autoComplete="name"
            required
            minLength={2}
            {...field("name")}
          />
          {error("name")}
        </div>
        <div className={`f${bad.email ? " bad" : ""}`}>
          <label className="tag" htmlFor="em">
            Email
            <span className="req" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="em"
            data-field="email"
            type="email"
            autoComplete="email"
            required
            {...field("email")}
          />
          {error("email")}
        </div>
        <div className={`f${bad.phone ? " bad" : ""}`}>
          <label className="tag" htmlFor="ph">
            Phone
          </label>
          <div className="telr">
            <span>{DIAL_CODE}</span>
            <input
              id="ph"
              data-field="phone"
              type="tel"
              autoComplete="tel"
              {...field("phone")}
              onChange={setPhone}
            />
          </div>
          {error("phone")}
        </div>
        <div className={`f${bad.city ? " bad" : ""}`}>
          <label className="tag" htmlFor="ct">
            City
          </label>
          <input id="ct" data-field="city" autoComplete="address-level2" {...field("city")} />
          {error("city")}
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
          You can withdraw your consent or ask us to delete your details at any time by writing to{" "}
          {contact.email}.{" "}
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
        <p>Thank you{sentName ? `, ${sentName}` : ""}. We will be in touch shortly.</p>
        <button className="lk" type="button" onClick={closeDrawer}>
          Back to the site
        </button>
      </div>
    </Drawer>
  );
}
