"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  useForms,
  useCreateForm,
  useUpdateForm,
  useDeleteForm,
} from "@/hooks/use-forms";
import type { Form } from "@/types/form";

type IconName = "grid" | "file" | "plus" | "search" | "close" | "arrow";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    file: <><path d="M8 3h7l5 5v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3Z" /><path d="M14 3v6h6M8 13h8M8 17h6" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    close: <path d="M5 5l14 14M19 5 5 19" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  };

  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

export default function Home() {
  const { data: forms = [], isLoading, isError, error } = useForms();
  const createForm = useCreateForm();
  const updateForm = useUpdateForm();
  const deleteForm = useDeleteForm();
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState<Form | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setCurrentTime(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!modalOpen) return;
    titleInputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const filteredForms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return forms.filter((form) => `${form.title} ${form.description ?? ""}`.toLowerCase().includes(query));
  }, [forms, search]);
  const recentForms = useMemo(() => {
    if (currentTime === null) return 0;
    const cutoff = currentTime - 7 * 24 * 60 * 60 * 1000;
    return forms.filter((form) => new Date(form.createdAt).getTime() >= cutoff).length;
  }, [forms, currentTime]);

  function openCreateModal() {
    setSelectedForm(null); setTitle(""); setDescription(""); setModalOpen(true);
  }
  function openEditModal(form: Form) {
    setSelectedForm(form); setTitle(form.title); setDescription(form.description ?? ""); setModalOpen(true);
  }
  function closeModal() {
    setModalOpen(false); setSelectedForm(null); setTitle(""); setDescription("");
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = { title: title.trim(), description: description.trim() || undefined };
    try {
      if (selectedForm) await updateForm.mutateAsync({ id: selectedForm.id, payload });
      else await createForm.mutateAsync(payload);
      closeModal();
    } catch {
      // The mutation error is shown in the dialog.
    }
  }
  async function handleDelete(form: Form) {
    if (!window.confirm(`Delete "${form.title}"? This cannot be undone.`)) return;
    try { await deleteForm.mutateAsync(form.id); }
    catch { window.alert("Unable to delete this form. Please try again."); }
  }
  const isSaving = createForm.isPending || updateForm.isPending;

  return (
    <main className="workspace">
      <aside className="sidebar" aria-label="Workspace sidebar">
        <a className="brand" href="#overview" aria-label="FormFlow overview">
          <span className="brand-mark">F<span>.</span></span><span>formflow</span>
        </a>
        <div className="sidebar-section">
          <p className="sidebar-label">Workspace</p>
          <nav aria-label="Main navigation">
            <a className="nav-link active" href="#overview" aria-current="page"><Icon name="grid" /> Overview</a>
            <a className="nav-link" href="#forms"><Icon name="file" /> All forms</a>
          </nav>
        </div>
        <div className="sidebar-footer"><span className="sidebar-footer-mark">F</span><span><strong>FormFlow</strong><small>Your workspace</small></span></div>
      </aside>

      <div className="workspace-main" id="overview">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark">F<span>.</span></span><span>formflow</span></div>
          <div className="breadcrumbs"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>Overview</strong></div>
          <button className="button button-primary topbar-action" onClick={openCreateModal}><Icon name="plus" size={17} /><span>Create form</span></button>
        </header>

        <div className="content">
          <div className="page-heading">
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>Overview</h1>
            <p className="page-subtitle">A clear view of your forms, all in one place.</p>
          </div>
          <div className="stats-grid" aria-label="Form statistics">
            <section className="stat-card">
              <div className="stat-top"><span>Total forms</span><span className="stat-icon"><Icon name="file" size={19} /></span></div>
              <strong className="stat-value">{isLoading ? "—" : forms.length}</strong>
              <span className="stat-caption">Forms in your workspace</span>
            </section>
            <section className="stat-card">
              <div className="stat-top"><span>Created recently</span><span className="stat-icon"><Icon name="arrow" size={19} /></span></div>
              <strong className="stat-value">{isLoading || currentTime === null ? "—" : recentForms}</strong>
              <span className="stat-caption">In the last 7 days</span>
            </section>
          </div>

          <section className="forms-panel" id="forms" aria-labelledby="forms-heading">
            <div className="panel-header">
              <div><h2 id="forms-heading">All forms</h2><p>Manage and find your forms.</p></div>
              <label className="search-field"><Icon name="search" size={18} /><span className="sr-only">Search forms</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search forms" /></label>
            </div>
            {isLoading && <div className="loading-list" role="status" aria-label="Loading forms">{[1, 2, 3].map((item) => <div className="loading-row" key={item} />)}</div>}
            {isError && <div className="panel-state" role="alert"><span className="state-icon error-icon">!</span><h3>Couldn’t load your forms</h3><p>{error instanceof Error ? error.message : "Something went wrong."}</p><button className="button button-secondary" onClick={() => window.location.reload()}>Try again</button></div>}
            {!isLoading && !isError && forms.length === 0 && <div className="panel-state"><span className="state-icon"><Icon name="file" size={26} /></span><h3>Your first form starts here</h3><p>Create a form to get your workspace up and running.</p><button className="button button-primary" onClick={openCreateModal}><Icon name="plus" size={17} /> Create form</button></div>}
            {!isLoading && !isError && forms.length > 0 && filteredForms.length === 0 && <div className="panel-state"><span className="state-icon"><Icon name="search" size={26} /></span><h3>No matching forms</h3><p>Try a different search term.</p><button className="button button-secondary" onClick={() => setSearch("")}>Clear search</button></div>}
            {!isLoading && !isError && filteredForms.length > 0 && <div className="form-list">
              <div className="list-heading" aria-hidden="true"><span>FORM</span><span>CREATED</span><span>ACTIONS</span></div>
              {filteredForms.map((form) => <article className="form-row" key={form.id}>
                <div className="form-details"><span className="form-icon"><Icon name="file" size={20} /></span><div className="form-copy"><h3>{form.title}</h3><p>{form.description || "No description"}</p></div></div>
                <time className="form-date" dateTime={form.createdAt}>{dateFormatter.format(new Date(form.createdAt))}</time>
                <div className="row-actions"><button className="text-button" onClick={() => openEditModal(form)} aria-label={`Edit ${form.title}`}>Edit</button><button className="text-button danger" onClick={() => handleDelete(form)} disabled={deleteForm.isPending} aria-label={`Delete ${form.title}`}>Delete</button></div>
              </article>)}
            </div>}
          </section>
          <p className="content-footer">FormFlow · Your forms, organized.</p>
        </div>
      </div>

      {modalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-header"><div><p className="eyebrow">FORM DETAILS</p><h2 id="modal-title">{selectedForm ? "Edit form" : "Create a form"}</h2><p>Keep the details simple and clear.</p></div><button className="icon-button" onClick={closeModal} aria-label="Close dialog"><Icon name="close" size={19} /></button></div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <label className="field-label" htmlFor="form-title">Form title</label>
              <input ref={titleInputRef} className="field-input" id="form-title" type="text" required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Customer feedback" />
              <label className="field-label description-label" htmlFor="form-description">Description <span>Optional</span></label>
              <textarea className="field-input field-textarea" id="form-description" rows={4} maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is this form for?" />
              {(createForm.isError || updateForm.isError) && <p className="form-error" role="alert">Unable to save the form. Please try again.</p>}
            </div>
            <div className="modal-actions"><button className="button button-secondary" type="button" onClick={closeModal}>Cancel</button><button className="button button-primary" type="submit" disabled={isSaving || !title.trim()}>{isSaving ? "Saving..." : selectedForm ? "Save changes" : "Create form"}</button></div>
          </form>
        </div>
      </div>}
    </main>
  );
}
