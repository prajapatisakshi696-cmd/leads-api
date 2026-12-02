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
                LEAD MANAGEMENT FOR GTA TEAMS
              </p>
              <h1 id="page-title">
                Every enquiry.
                <br />
                One next step.
              </h1>
              <p className={styles.intro}>
                Bring website forms, social campaigns, calls, and referrals into one secure workflow
                your team can act on.
              </p>
              <div className={styles.heroActions}>
                <a className={styles.primaryAction} href="#endpoints">
                  Explore the API <span aria-hidden="true">→</span>
                </a>
                <a className={styles.secondaryAction} href="#workflow">
                  See how it works
                </a>
              </div>
            </div>

            <aside className={styles.infoCard} aria-label="Lead management workflow">
              <div className={styles.previewHeader}>
                <div>
                  <p className={styles.cardLabel}>A SIMPLE, SECURE FLOW</p>
                  <h2>From enquiry to follow-up.</h2>
                </div>
                <span className={styles.secureBadge}>
                  <span aria-hidden="true" />
                  API KEY
                </span>
              </div>
              <div className={styles.flowList}>
                <div className={styles.flowItem}>
                  <span className={styles.flowNumber}>01</span>
                  <div>
                    <span className={styles.flowLabel}>CAPTURE</span>
                    <code>POST /api/leads</code>
                  </div>
                  <span className={styles.flowArrow} aria-hidden="true">↗</span>
                </div>
                <div className={styles.flowItem}>
                  <span className={styles.flowNumber}>02</span>
                  <div>
                    <span className={styles.flowLabel}>FIND &amp; FILTER</span>
                    <code>GET /api/leads</code>
                  </div>
                  <span className={styles.flowArrow} aria-hidden="true">↗</span>
                </div>
                <div className={styles.flowItem}>
                  <span className={styles.flowNumber}>03</span>
                  <div>
                    <span className={styles.flowLabel}>FOLLOW UP</span>
                    <code>PATCH /api/leads/:id</code>
                  </div>
                  <span className={styles.flowArrow} aria-hidden="true">↗</span>
                </div>
              </div>
              <p className={styles.cardFootnote}>
                One API key protects every request. Supabase credentials stay server-side.
              </p>
            </aside>
          </section>

          <section className={styles.sourceSection} aria-labelledby="source-title">
            <div className={styles.sourceIntro}>
              <p className={styles.sectionKicker}>BUILT FOR THE WAY LEADS ARRIVE</p>
              <h2 id="source-title">Different channels. One reliable pipeline.</h2>
            </div>
            <div className={styles.sourceList} aria-label="Supported lead sources">
              <span><i className={styles.sourceMark} aria-hidden="true">W</i>Website</span>
              <span><i className={styles.sourceMark} aria-hidden="true">IG</i>Instagram</span>
              <span><i className={styles.sourceMark} aria-hidden="true">F</i>Facebook</span>
              <span><i className={styles.sourceMark} aria-hidden="true">PH</i>Phone</span>
              <span><i className={styles.sourceMark} aria-hidden="true">R</i>Referral</span>
            </div>
          </section>

          <section className={styles.workflowSection} id="workflow" aria-labelledby="workflow-title">
            <div className={styles.workflowHeading}>
              <p className={styles.sectionKicker}>HOW IT WORKS</p>
              <h2 id="workflow-title">A clear path from first contact to follow-up.</h2>
            </div>
            <div className={styles.workflowGrid}>
              <article className={styles.workflowStep}>
                <span className={styles.workflowNumber}>01</span>
                <h3>Capture every enquiry</h3>
                <p>
                  Accept leads from any supported source, validate the details, and normalize
                  Canadian phone numbers.
                </p>
                <code>POST /api/leads</code>
              </article>
              <article className={styles.workflowStep}>
                <span className={styles.workflowNumber}>02</span>
                <h3>Find the right lead</h3>
                <p>
                  Filter by source or status, then browse matching leads with stable cursor
                  pagination.
                </p>
                <code>GET /api/leads</code>
              </article>
              <article className={styles.workflowStep}>
                <span className={styles.workflowNumber}>03</span>
                <h3>Keep follow-up moving</h3>
                <p>
                  Update a lead through valid status changes and add notes to keep its follow-up
                  history together.
                </p>
                <code>PATCH /api/leads/:id</code>
              </article>
            </div>
          </section>

          <section className={styles.endpointSection} id="endpoints" aria-labelledby="endpoint-title">
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.sectionKicker}>THE API TOOLKIT</p>
                <h2 id="endpoint-title">Everything your team needs to stay on top.</h2>
                <p className={styles.sectionDescription}>
                  Four focused endpoints take a lead from first contact to final status.
                </p>
              </div>
              <p className={styles.basePath}>BASE PATH <code>/api</code></p>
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
