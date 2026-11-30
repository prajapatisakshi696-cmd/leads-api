import Link from "next/link";
import styles from "./page.module.css";

const endpoints = [
  {
    method: "POST",
    path: "/api/leads",
    title: "Create a lead",
    description: "Capture a new enquiry with a normalized Canadian phone number.",
  },
  {
    method: "GET",
    path: "/api/leads",
    title: "List leads",
    description: "Browse leads by status or source with cursor-based pagination.",
  },
  {
    method: "GET",
    path: "/api/leads/:id",
    title: "Get a lead",
    description: "View lead details and its notes, oldest first.",
  },
  {
    method: "PATCH",
    path: "/api/leads/:id",
    title: "Update a lead",
    description: "Move through valid statuses and append follow-up notes.",
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <Link className={styles.brand} href="/" aria-label="GTA Leads API home">
            <span className={styles.brandMark}>L</span>
            <span>
              <strong>leads</strong>
              <span className={styles.brandSuffix}> / GTA</span>
            </span>
          </Link>
          <a className={styles.headerLink} href="#endpoints">
            API reference
          </a>
        </header>

        <main>
          <section className={styles.hero} aria-labelledby="page-title">
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.eyebrowDot} />
                REAL ESTATE LEADS API
              </p>
              <h1 id="page-title">
                Every enquiry,
                <br />
                ready for follow-up.
              </h1>
              <p className={styles.intro}>
                A secure REST API for capturing and managing real estate leads across the Greater
                Toronto Area.
              </p>
              <div className={styles.tags} aria-label="API capabilities">
                <span>REST</span>
                <span>Supabase</span>
                <span>Cursor pagination</span>
              </div>
            </div>

            <aside className={styles.infoCard} aria-label="API authentication">
              <div className={styles.cardIcon} aria-hidden="true">
              </div>
              <p className={styles.cardLabel}>READY WHEN YOU ARE</p>
              <h2>Connect your workflow</h2>
              <p className={styles.cardCopy}>
                Every endpoint is protected. Include your API key with each request.
              </p>
              <div className={styles.headerExample}>
                <span className={styles.headerKey}>x-api-key</span>
                <span className={styles.headerValue}>your-api-key</span>
                <span className={styles.copyLabel}>HEADER</span>
              </div>
              <p className={styles.serverNote}>
                Database connectivity is checked when an authenticated API request runs.
              </p>
            </aside>
          </section>

          <section className={styles.endpointSection} id="endpoints" aria-labelledby="endpoint-title">
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.sectionKicker}>THE TOOLKIT</p>
                <h2 id="endpoint-title">Four routes. One place for every lead.</h2>
              </div>
              <p className={styles.basePath}>Base path <code>/api</code></p>
            </div>

            <div className={styles.endpointGrid}>
              {endpoints.map((endpoint) => (
                <article className={styles.endpointCard} key={`${endpoint.method}-${endpoint.path}`}>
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
                </article>
              ))}
            </div>
          </section>

          <footer className={styles.footer}>
            <span>Built for real estate teams in the GTA.</span>
            <span>Service-role credentials stay server-side.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
