import { useState } from "react";

const INTERESTS = [
  { id: "org", label: "A training" },
  { id: "ambassador", label: "Ambassador" },
  { id: "whatsapp", label: "WhatsApp group" },
];

export default function InquireForm({ tone = "dark" }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    org: "",
    interests: [],
    notes: "",
  });
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const toggleInterest = (id) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(id)
        ? prev.interests.filter((item) => item !== id)
        : [...prev.interests, id],
    }));
  };

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || "Something went wrong");
      }

      setStatus("success");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error.message || "Failed to submit. Please try again.");
    }
  };

  if (status === "success") {
    return <p className="form-success">Thank you. We'll be in touch.</p>;
  }

  return (
    <form className={`inquire inquire--${tone}`} onSubmit={handleSubmit}>
      <div className="inquire__names">
        <label className="field">
          First name
          <input
            name="firstName"
            autoComplete="given-name"
            value={formData.firstName}
            onChange={handleChange}
            required
            disabled={status === "loading"}
          />
        </label>
        <label className="field">
          Last name
          <input
            name="lastName"
            autoComplete="family-name"
            value={formData.lastName}
            onChange={handleChange}
            required
            disabled={status === "loading"}
          />
        </label>
      </div>
      <label className="field">
        Email
        <input
          type="email"
          name="email"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
          disabled={status === "loading"}
        />
      </label>
      <label className="field">
        Organization
        <span className="sr-only">, optional</span>
        <input
          name="org"
          autoComplete="organization"
          value={formData.org}
          onChange={handleChange}
          disabled={status === "loading"}
        />
      </label>
      <fieldset className="pills">
        <legend>Also interested in, optional</legend>
        <div className="pills__row">
          {INTERESTS.map((item) => {
            const active = formData.interests.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className="pill"
                aria-pressed={active}
                onClick={() => toggleInterest(item.id)}
                disabled={status === "loading"}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <label className="field">
        Note
        <span className="sr-only">, optional</span>
        <textarea
          name="notes"
          rows={3}
          value={formData.notes}
          onChange={handleChange}
          disabled={status === "loading"}
        />
      </label>
      <button className={tone === "dark" ? "btn btn--cream" : "btn btn--sage"} type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Sending…" : "Inquire"}
      </button>
      {status === "error" && (
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
