import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { isValidEmail } from "../../api/_lib/text";
import { REPOSITORY_NAME } from "../repository";

const SubscribeContext = createContext(null);

export function SubscribeProvider({ children }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);

  const show = (trigger) => {
    triggerRef.current = trigger || document.activeElement;
    setOpen(true);
  };
  const hide = () => {
    setOpen(false);
    const trigger = triggerRef.current;
    if (trigger && typeof trigger.focus === "function") trigger.focus();
  };

  return (
    <SubscribeContext.Provider value={{ show }}>
      {children}
      {open ? <SubscribeDialog onClose={hide} /> : null}
    </SubscribeContext.Provider>
  );
}

export function SubscribeButton({ className = "btn btn--fill", children = "Subscribe" }) {
  const subscribe = useContext(SubscribeContext);
  return (
    <button
      type="button"
      className={className}
      onClick={(event) => subscribe?.show(event.currentTarget)}
    >
      {children}
    </button>
  );
}

function SubscribeDialog({ onClose }) {
  const id = useId();
  const dialogRef = useRef(null);
  const nameRef = useRef(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ kind: "idle", message: "" });
  const loading = state.kind === "loading";
  const done = state.kind === "done";

  useEffect(() => {
    nameRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll("button, input, a[href]")].filter((node) => !node.disabled);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    if (!name.trim()) {
      setState({ kind: "invalid", message: "Please enter your name." });
      nameRef.current?.focus();
      return;
    }
    if (!isValidEmail(email.trim())) {
      setState({ kind: "invalid", message: "Please enter a valid email address." });
      return;
    }
    setState({ kind: "loading", message: "" });
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, firstName: name.trim() }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok) setState({ kind: "done", message: body.message || "You're subscribed." });
      else setState({ kind: "error", message: body.message || "Something went wrong. Please try again." });
    } catch {
      setState({ kind: "error", message: "We couldn’t reach the server. Please check your connection and try again." });
    }
  };

  return (
    <div className="modal" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div
        ref={dialogRef}
        className="modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
      >
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">Close</button>
        <h2 id={`${id}-title`} className="modal__title">{REPOSITORY_NAME}</h2>
        {done ? (
          <p className="modal__thanks" role="status">{state.message}</p>
        ) : (
          <form className="modal__form" onSubmit={onSubmit} noValidate>
            <label htmlFor={`${id}-name`}>Name
              <input
                ref={nameRef}
                id={`${id}-name`}
                name="name"
                autoComplete="given-name"
                required
                maxLength={80}
                value={name}
                onChange={(event) => { setName(event.target.value); setState({ kind: "idle", message: "" }); }}
              />
            </label>
            <label htmlFor={`${id}-email`}>Email
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                aria-invalid={state.kind === "invalid" || state.kind === "error"}
                aria-describedby={`${id}-status`}
                onChange={(event) => { setEmail(event.target.value); setState({ kind: "idle", message: "" }); }}
              />
            </label>
            <button className="btn btn--fill" type="submit" disabled={loading}>{loading ? "Subscribing…" : "Subscribe"}</button>
            <p id={`${id}-status`} className="modal__status" role="status">{state.message}</p>
          </form>
        )}
      </div>
    </div>
  );
}
