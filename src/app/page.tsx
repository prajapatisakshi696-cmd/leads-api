import Link from "next/link";
import ApiPlayground from "./ApiPlayground";
import styles from "./page.module.css";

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

            <ApiPlayground />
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
