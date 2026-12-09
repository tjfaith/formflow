"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useForms } from "@/hooks/use-forms";
import { AnimatedLink } from "@/components/animated-cta";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

function Icon({ name, size = 18 }: { name: "grid" | "file" | "plus" | "arrow"; size?: number }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    file: <><path d="M8 3h7l5 5v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3Z" /><path d="M14 3v6h6M8 13h8M8 17h6" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function OverviewPage() {
  const { data: forms = [], isLoading, isError, error } = useForms();
  const [currentTime, setCurrentTime] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setCurrentTime(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const recentCount = useMemo(() => {
    if (currentTime === null) return 0;
    const cutoff = currentTime - 7 * 24 * 60 * 60 * 1000;
    return forms.filter((form) => new Date(form.createdAt).getTime() >= cutoff).length;
  }, [forms, currentTime]);
  const latestForms = useMemo(() =>
    [...forms].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3),
    [forms]
  );

  return (
    <main className="workspace">
      <aside className="sidebar" aria-label="Workspace sidebar">
        <Link className="brand" href="/" aria-label="FormFlow overview"><span className="brand-mark">F<span>.</span></span><span>formflow</span></Link>
        <div className="sidebar-section">
          <p className="sidebar-label">Workspace</p>
          <nav aria-label="Main navigation">
            <Link className="nav-link active" href="/" aria-current="page"><Icon name="grid" /> Overview</Link>
            <Link className="nav-link" href="/forms"><Icon name="file" /> All forms</Link>
          </nav>
        </div>
        <div className="sidebar-footer"><span className="sidebar-footer-mark">F</span><span><strong>FormFlow</strong><small>Your workspace</small></span></div>
      </aside>

      <div className="workspace-main">
        <header className="topbar">
          <Link className="mobile-brand" href="/" aria-label="FormFlow overview"><span className="brand-mark">F<span>.</span></span><span>formflow</span></Link>
          <div className="breadcrumbs"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>Overview</strong></div>
          <AnimatedLink className="button button-primary topbar-action" href="/forms"><Icon name="plus" size={17} /><span>Manage forms</span></AnimatedLink>
        </header>

        <div className="content">
          <div className="page-heading">
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>Overview</h1>
            <p className="page-subtitle">A quick look at your forms and recent activity.</p>
          </div>

          <div className="stats-grid" aria-label="Form statistics">
            <section className="stat-card">
              <div className="stat-top"><span>Total forms</span><span className="stat-icon"><Icon name="file" size={19} /></span></div>
              <strong className="stat-value">{isLoading || isError ? "—" : forms.length}</strong>
              <span className="stat-caption">Forms in your workspace</span>
            </section>
            <section className="stat-card">
              <div className="stat-top"><span>Created recently</span><span className="stat-icon"><Icon name="arrow" size={19} /></span></div>
              <strong className="stat-value">{isLoading || isError || currentTime === null ? "—" : recentCount}</strong>
              <span className="stat-caption">In the last 7 days</span>
            </section>
          </div>

          <section className="forms-panel" aria-labelledby="recent-forms-heading">
            <div className="panel-header">
              <div><h2 id="recent-forms-heading">Recent forms</h2><p>Your three latest forms.</p></div>
              <AnimatedLink className="overview-view-all" href="/forms">View all forms <Icon name="arrow" size={16} /></AnimatedLink>
            </div>
            {isLoading && <div className="loading-list" role="status" aria-label="Loading recent forms">{[1, 2, 3].map((item) => <div className="loading-row" key={item} />)}</div>}
            {isError && <div className="panel-state" role="alert"><span className="state-icon error-icon">!</span><h3>Couldn’t load your forms</h3><p>{error instanceof Error ? error.message : "Something went wrong."}</p><button className="button button-secondary" onClick={() => window.location.reload()}>Try again</button></div>}
            {!isLoading && !isError && forms.length === 0 && <div className="panel-state"><span className="state-icon"><Icon name="file" size={26} /></span><h3>No forms yet</h3><p>Create your first form to start filling your workspace.</p><AnimatedLink className="button button-primary" href="/forms">Go to all forms</AnimatedLink></div>}
            {!isLoading && !isError && latestForms.length > 0 && <div className="overview-recent-list">
              {latestForms.map((form) => <div className="overview-recent-row" key={form.id}>
                <span className="form-icon"><Icon name="file" size={20} /></span>
                <div className="form-copy"><h3>{form.title}</h3><p>{form.description || "No description"}</p></div>
                <time className="form-date" dateTime={form.createdAt}>{dateFormatter.format(new Date(form.createdAt))}</time>
              </div>)}
            </div>}
          </section>
          <p className="content-footer">FormFlow · Your forms, organized.</p>
        </div>
      </div>
    </main>
  );
}
