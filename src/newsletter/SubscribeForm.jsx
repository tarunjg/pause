import { useId, useRef, useState } from "react";
import { isValidEmail } from "../../api/_lib/text";

const INVALID = "Please enter a valid email address.";

export default function SubscribeForm() {
  const id = useId();
  const emailRef = useRef(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [state, setState] = useState({ kind: "idle", message: "" });
  const loading = state.kind === "loading";

  const reject = (message) => {
    setState({ kind: "invalid", message });
    emailRef.current?.focus();
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    if (!isValidEmail(email.trim())) { reject(INVALID); return; }
    setState({ kind: "loading", message: "" });
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, firstName }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok) setState({ kind: "done", message: body.message });
      else if (body.field === "email") reject(body.message);
      else setState({ kind: "error", message: body.message || "Something went wrong. Please try again." });
    } catch {
      setState({ kind: "error", message: "We couldn’t reach the server. Please check your connection and try again." });
    }
  };

  const done = state.kind === "done";
  return (
    <form className="subscribe" onSubmit={onSubmit} noValidate>
      {!done && (
        <>
          <label className="subscribe__field" htmlFor={`${id}-email`}>Email
            <input
              ref={emailRef}
              id={`${id}-email`}
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              aria-invalid={state.kind === "invalid"}
              aria-describedby={`${id}-status`}
              onChange={(event) => { setEmail(event.target.value); setState({ kind: "idle", message: "" }); }}
            />
          </label>
          <label className="subscribe__field" htmlFor={`${id}-name`}><span>First name <span className="subscribe__optional">(optional)</span></span>
            <input
              id={`${id}-name`}
              name="firstName"
              autoComplete="given-name"
              maxLength={80}
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
            />
          </label>
          <button className="btn btn--fill" type="submit" disabled={loading}>{loading ? "Subscribing…" : "Subscribe"}</button>
        </>
      )}
      <p id={`${id}-status`} className={`subscribe__status${done ? " subscribe__status--done" : ""}`} role="status">{state.message}</p>
    </form>
  );
}
