import { useState } from "react";

const INTERESTS = [
  { id: "org", label: "Bring Pause to my organization" },
  { id: "ambassador", label: "Become an ambassador" },
  { id: "whatsapp", label: "WhatsApp group" },
];

export default function InquireForm({ tone = "dark" }) {
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", org: "", interests: [], notes: "",
  });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const toggle = (id) => setForm((prev) => ({
    ...prev,
    interests: prev.interests.includes(id)
      ? prev.interests.filter((item) => item !== id)
      : [...prev.interests, id],
  }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const response = await fetch("/api/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || "Something went wrong");
      }
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err.message || "Please try again.");
    }
  };

  if (status === "success") return <p className="form-success">Thank you. We'll be in touch.</p>;

  return (
    <form className={`form${tone === "light" ? " page-form" : ""}`} onSubmit={onSubmit}>
      <div className="form__row">
        <label className="field">First name
          <input name="firstName" autoComplete="given-name" required value={form.firstName} onChange={onChange} disabled={status === "loading"} />
        </label>
        <label className="field">Last name
          <input name="lastName" autoComplete="family-name" required value={form.lastName} onChange={onChange} disabled={status === "loading"} />
        </label>
      </div>
      <label className="field">Email
        <input type="email" name="email" autoComplete="email" required value={form.email} onChange={onChange} disabled={status === "loading"} />
      </label>
      <label className="field">Organization <span className="sr-only">optional</span>
        <input name="org" autoComplete="organization" value={form.org} onChange={onChange} disabled={status === "loading"} />
      </label>
      <fieldset className="pills">
        <legend>Also interested in, optional</legend>
        <div className="pills__row">
          {INTERESTS.map((item) => (
            <button key={item.id} type="button" className="pill" aria-pressed={form.interests.includes(item.id)} onClick={() => toggle(item.id)} disabled={status === "loading"}>
              {item.label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="field">Note <span className="sr-only">optional</span>
        <textarea name="notes" rows={3} value={form.notes} onChange={onChange} disabled={status === "loading"} />
      </label>
      <button className="btn" type="submit" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Get in touch"}</button>
      {status === "error" && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}
