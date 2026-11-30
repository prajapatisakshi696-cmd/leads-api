"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

const endpoints = [
  {
    action: "create",
    method: "POST",
    path: "/api/leads",
    title: "Create a lead",
    description: "Capture a new enquiry with a normalized Canadian phone number.",
  },
  {
    action: "list",
    method: "GET",
    path: "/api/leads",
    title: "List leads",
    description: "Browse leads by status or source with cursor-based pagination.",
  },
  {
    action: "get",
    method: "GET",
    path: "/api/leads/:id",
    title: "Get a lead",
    description: "View lead details and its notes, oldest first.",
  },
  {
    action: "update",
    method: "PATCH",
    path: "/api/leads/:id",
    title: "Update a lead",
    description: "Move through valid statuses and append follow-up notes.",
  },
] as const;

const statuses = ["new", "contacted", "qualified", "closed_won", "closed_lost"] as const;
const sources = ["website", "instagram", "facebook", "phone", "referral"] as const;

type Action = (typeof endpoints)[number]["action"];
type RequestResult = { status: number | null; body: unknown };

export default function ApiPlayground() {
  const [activeAction, setActiveAction] = useState<Action | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RequestResult | null>(null);
  const [lead, setLead] = useState({
    name: "",
    phone: "",
    email: "",
    source: "website",
    budget: "",
    lookingFor: "",
    notes: "",
  });
  const [filters, setFilters] = useState({ status: "", source: "", limit: "20", cursor: "" });
  const [leadId, setLeadId] = useState("");
  const [update, setUpdate] = useState({ status: "", note: "" });
  const playgroundRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (activeAction) {
      playgroundRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeAction]);

  async function sendRequest(
    path: string,
    method: "GET" | "POST" | "PATCH",
    payload?: Record<string, string | number>,
  ) {
    setBusy(true);
    setResult(null);

    try {
      const response = await fetch(path, {
        method,
        headers: {
          "x-api-key": apiKey,
          ...(payload ? { "content-type": "application/json" } : {}),
        },
        ...(payload ? { body: JSON.stringify(payload) } : {}),
      });
      const text = await response.text();
      let body: unknown = text;

      if (text) {
        try {
          body = JSON.parse(text);
        } catch {
          body = text;
        }
      } else {
        body = null;
      }

      setResult({ status: response.status, body });
    } catch (error) {
      setResult({
        status: null,
        body: {
          error: {
            code: "NETWORK_ERROR",
            message: error instanceof Error ? error.message : "The request could not be completed.",
          },
        },
      });
    } finally {
      setBusy(false);
    }
  }

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: Record<string, string | number> = {
      name: lead.name,
      phone: lead.phone,
      source: lead.source,
    };

    if (lead.email.trim()) payload.email = lead.email;
    if (lead.budget.trim()) payload.budget = Number(lead.budget);
    if (lead.lookingFor.trim()) payload.looking_for = lead.lookingFor;
    if (lead.notes.trim()) payload.notes = lead.notes;

    void sendRequest("/api/leads", "POST", payload);
  }

  function submitList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.source) params.set("source", filters.source);
    if (filters.limit) params.set("limit", filters.limit);
    if (filters.cursor.trim()) params.set("cursor", filters.cursor.trim());
    const query = params.toString();

    void sendRequest(`/api/leads${query ? `?${query}` : ""}`, "GET");
  }

  function submitGet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendRequest(`/api/leads/${encodeURIComponent(leadId.trim())}`, "GET");
  }

  function submitUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: Record<string, string> = {};
    if (update.status) payload.status = update.status;
    if (update.note.trim()) payload.note = update.note;
    void sendRequest(`/api/leads/${encodeURIComponent(leadId.trim())}`, "PATCH", payload);
  }

  return (
    <>
      <div className={styles.endpointGrid}>
        {endpoints.map((endpoint) => (
          <button
            className={`${styles.endpointCard} ${styles.endpointButton}`}
            key={`${endpoint.method}-${endpoint.path}`}
            type="button"
            onClick={() => {
              setActiveAction(endpoint.action);
              setResult(null);
            }}
            aria-label={`Try ${endpoint.method} ${endpoint.path}`}
          >
            <div className={styles.endpointTop}>
              <span
                className={`${styles.method} ${
                  endpoint.method === "GET" ? styles.getMethod : styles.writeMethod
                }`}
              >
                {endpoint.method}
              </span>
              <code className={styles.path}>{endpoint.path}</code>
            </div>
            <h3>{endpoint.title}</h3>
            <p>{endpoint.description}</p>
            <span className={styles.authTag}>
              <span aria-hidden="true" /> API key required
            </span>
            <span className={styles.tryLabel}>Click to try this endpoint</span>
          </button>
        ))}
      </div>

      {activeAction && (
        <section className={styles.playground} ref={playgroundRef} aria-labelledby="playground-title">
          <div className={styles.playgroundHeading}>
            <div>
              <p className={styles.sectionKicker}>API PLAYGROUND</p>
              <h3 id="playground-title">
                Try {endpoints.find((endpoint) => endpoint.action === activeAction)?.title}
              </h3>
            </div>
            <button
              className={styles.closeButton}
              type="button"
              onClick={() => {
                setActiveAction(null);
                setResult(null);
              }}
            >
              Close
            </button>
          </div>

          <label className={styles.field}>
            <span>API key</span>
            <input
              autoComplete="off"
              onChange={(event) => setApiKey(event.target.value)}
              placeholder="Enter your API key"
              type="password"
              value={apiKey}
            />
            <small>Kept in this page&apos;s memory and sent only with your request to this API.</small>
          </label>

          {activeAction === "create" && (
            <form className={styles.playgroundForm} onSubmit={submitCreate}>
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span>Name *</span>
                  <input
                    onChange={(event) => setLead({ ...lead, name: event.target.value })}
                    required
                    value={lead.name}
                  />
                </label>
                <label className={styles.field}>
                  <span>Canadian phone *</span>
                  <input
                    autoComplete="tel"
                    onChange={(event) => setLead({ ...lead, phone: event.target.value })}
                    placeholder="416-555-1234"
                    required
                    type="tel"
                    value={lead.phone}
                  />
                  <small>Enter a full Canadian number, for example 416-555-1234 or +1 416 555 1234.</small>
                </label>
                <label className={styles.field}>
                  <span>Email</span>
                  <input
                    onChange={(event) => setLead({ ...lead, email: event.target.value })}
                    type="email"
                    value={lead.email}
                  />
                </label>
                <label className={styles.field}>
                  <span>Source *</span>
                  <select
                    onChange={(event) => setLead({ ...lead, source: event.target.value })}
                    value={lead.source}
                  >
                    {sources.map((source) => (
                      <option key={source} value={source}>
                        {source}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  <span>Budget (CAD)</span>
                  <input
                    onChange={(event) => setLead({ ...lead, budget: event.target.value })}
                    type="number"
                    value={lead.budget}
                  />
                </label>
                <label className={styles.field}>
                  <span>Looking for</span>
                  <input
                    onChange={(event) => setLead({ ...lead, lookingFor: event.target.value })}
                    value={lead.lookingFor}
                  />
                </label>
              </div>
              <label className={styles.field}>
                <span>First note</span>
                <textarea
                  onChange={(event) => setLead({ ...lead, notes: event.target.value })}
                  rows={3}
                  value={lead.notes}
                />
              </label>
              <button className={styles.sendButton} disabled={busy} type="submit">
                {busy ? "Sending…" : "Send POST request"}
              </button>
            </form>
          )}

          {activeAction === "list" && (
            <form className={styles.playgroundForm} onSubmit={submitList}>
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span>Status filter</span>
                  <select
                    onChange={(event) => setFilters({ ...filters, status: event.target.value })}
                    value={filters.status}
                  >
                    <option value="">All statuses</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  <span>Source filter</span>
                  <select
                    onChange={(event) => setFilters({ ...filters, source: event.target.value })}
                    value={filters.source}
                  >
                    <option value="">All sources</option>
                    {sources.map((source) => (
                      <option key={source} value={source}>
                        {source}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  <span>Limit (1–100)</span>
                  <input
                    onChange={(event) => setFilters({ ...filters, limit: event.target.value })}
                    type="number"
                    value={filters.limit}
                  />
                </label>
                <label className={styles.field}>
                  <span>Cursor (optional)</span>
                  <input
                    onChange={(event) => setFilters({ ...filters, cursor: event.target.value })}
                    value={filters.cursor}
                  />
                </label>
              </div>
              <button className={styles.sendButton} disabled={busy} type="submit">
                {busy ? "Sending…" : "Send GET request"}
              </button>
            </form>
          )}

          {activeAction === "get" && (
            <form className={styles.playgroundForm} onSubmit={submitGet}>
              <label className={styles.field}>
                <span>Lead ID</span>
                <input
                  onChange={(event) => setLeadId(event.target.value)}
                  placeholder="Paste a lead UUID"
                  required
                  value={leadId}
                />
              </label>
              <button className={styles.sendButton} disabled={busy} type="submit">
                {busy ? "Sending…" : "Send GET request"}
              </button>
            </form>
          )}

          {activeAction === "update" && (
            <form className={styles.playgroundForm} onSubmit={submitUpdate}>
              <label className={styles.field}>
                <span>Lead ID</span>
                <input
                  onChange={(event) => setLeadId(event.target.value)}
                  placeholder="Paste a lead UUID"
                  required
                  value={leadId}
                />
              </label>
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span>New status (optional)</span>
                  <select
                    onChange={(event) => setUpdate({ ...update, status: event.target.value })}
                    value={update.status}
                  >
                    <option value="">Do not change status</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  <span>Append a note (optional)</span>
                  <textarea
                    onChange={(event) => setUpdate({ ...update, note: event.target.value })}
                    rows={3}
                    value={update.note}
                  />
                </label>
              </div>
              <button className={styles.sendButton} disabled={busy} type="submit">
                {busy ? "Sending…" : "Send PATCH request"}
              </button>
            </form>
          )}

          {result && (
            <div className={styles.responsePanel} aria-live="polite">
              <div className={styles.responseHeading}>
                <h4>Response</h4>
                <span className={result.status !== null && result.status < 400 ? styles.successStatus : styles.errorStatus}>
                  {result.status === null ? "Network error" : `HTTP ${result.status}`}
                </span>
              </div>
              <pre>{JSON.stringify(result.body, null, 2)}</pre>
            </div>
          )}
        </section>
      )}
    </>
  );
}
