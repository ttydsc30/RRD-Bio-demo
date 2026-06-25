"use client";

import { useState } from "react";

export function ImportForm() {
  const [message, setMessage] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/admin/import", {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Failed to submit feedback");
      }
      setStatus("done");
      setMessage(`Feedback submitted successfully. Reference ID: ${data.feedback_id}.`);
      event.currentTarget.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Failed to submit feedback");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel space-y-4 p-6">
      <div>
        <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Feedback form</div>
        <h2 className="mt-2 font-serif text-3xl">Submit your suggestions</h2>
        <p className="mt-3 text-sm text-slate-500">
          Share missing resources, usability issues, or ideas for improving the platform.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm text-slate-600">
          <span>Name</span>
          <input
            type="text"
            name="name"
            placeholder="Your name"
            className="block w-full rounded-2xl border border-black/10 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-600"
          />
        </label>
        <label className="space-y-2 text-sm text-slate-600">
          <span>Email</span>
          <input
            type="email"
            name="email"
            placeholder="name@example.com"
            className="block w-full rounded-2xl border border-black/10 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-600"
          />
        </label>
      </div>
      <label className="space-y-2 text-sm text-slate-600">
        <span>Topic</span>
        <select
          name="category"
          defaultValue="feature-request"
          className="block w-full rounded-2xl border border-black/10 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-600"
        >
          <option value="feature-request">Feature request</option>
          <option value="bug-report">Bug report</option>
          <option value="data-correction">Data correction</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label className="space-y-2 text-sm text-slate-600">
        <span>Feedback</span>
        <textarea
          name="message"
          required
          rows={6}
          placeholder="Describe the issue or suggestion here."
          className="block w-full rounded-2xl border border-black/10 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-600"
        />
      </label>
      <button className="rounded-2xl bg-ink px-5 py-3 text-white" disabled={status === "loading"}>
        {status === "loading" ? "Submitting..." : "Submit feedback"}
      </button>
      {message ? (
        <div className={`rounded-2xl px-4 py-3 text-sm ${status === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
          {message}
        </div>
      ) : null}
    </form>
  );
}
