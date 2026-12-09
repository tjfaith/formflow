"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  useForms,
  useCreateForm,
  useUpdateForm,
  useDeleteForm,
} from "@/hooks/use-forms";
import type { Form } from "@/types/form";
import ConfirmDialog from "@/components/confirm-dialog";
import { AnimatedButton } from "@/components/animated-cta";

type IconName = "grid" | "file" | "plus" | "search" | "close";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    file: <><path d="M8 3h7l5 5v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3Z" /><path d="M14 3v6h6M8 13h8M8 17h6" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    close: <path d="M5 5l14 14M19 5 5 19" />,
  };

  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

export default function AllFormsPage() {
  const reduceMotion = useReducedMotion();
  const { data: forms = [], isLoading, isError, error } = useForms();
  const createForm = useCreateForm();
  const updateForm = useUpdateForm();
  const deleteForm = useDeleteForm();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState<Form | null>(null);
  const [formToDelete, setFormToDelete] = useState<Form | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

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
  function requestDelete(form: Form) {
    setDeleteError(null);
    setFormToDelete(form);
  }
  function cancelDelete() {
    if (deleteForm.isPending) return;
    setFormToDelete(null);
    setDeleteError(null);
  }
  async function confirmDelete() {
    if (!formToDelete || deleteForm.isPending) return;
    try {
      await deleteForm.mutateAsync(formToDelete.id);
      setFormToDelete(null);
      setDeleteError(null);
    } catch {
      setDeleteError("Unable to delete this form. Please try again.");
    }
  }
  const isSaving = createForm.isPending || updateForm.isPending;

  return (
    <main className="workspace">
      <aside className="sidebar" aria-label="Workspace sidebar">
        <Link className="brand" href="/" aria-label="FormFlow overview">
          <span className="brand-mark">F<span>.</span></span><span>formflow</span>
        </Link>
        <div className="sidebar-section">
          <p className="sidebar-label">Workspace</p>
          <nav aria-label="Main navigation">
            <Link className="nav-link" href="/"><Icon name="grid" /> Overview</Link>
            <Link className="nav-link active" href="/forms" aria-current="page"><Icon name="file" /> All forms</Link>
          </nav>
        </div>
        <div className="sidebar-footer"><span className="sidebar-footer-mark">F</span><span><strong>FormFlow</strong><small>Your workspace</small></span></div>
      </aside>

      <div className="workspace-main">
        <header className="topbar">
          <Link className="mobile-brand" href="/" aria-label="FormFlow overview"><span className="brand-mark">F<span>.</span></span><span>formflow</span></Link>
          <div className="breadcrumbs"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>All forms</strong></div>
          <AnimatedButton className="button button-primary topbar-action" onClick={openCreateModal}><Icon name="plus" size={17} /><span>Create form</span></AnimatedButton>
        </header>

        <div className="content">
          <div className="page-heading">
            <p className="eyebrow">YOUR FORMS</p>
            <h1>All forms</h1>
            <p className="page-subtitle">Find, create, and manage every form in your workspace.</p>
          </div>

          <section className="forms-panel" id="forms" aria-labelledby="forms-heading">
            <div className="panel-header">
              <div><h2 id="forms-heading">All forms</h2><p>Manage and find your forms.</p></div>
              <label className="search-field"><Icon name="search" size={18} /><span className="sr-only">Search forms</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search forms" /></label>
            </div>
            {isLoading && <div className="loading-list" role="status" aria-label="Loading forms">{[1, 2, 3].map((item) => <div className="loading-row" key={item} />)}</div>}
            {isError && <div className="panel-state" role="alert"><span className="state-icon error-icon">!</span><h3>Couldn’t load your forms</h3><p>{error instanceof Error ? error.message : "Something went wrong."}</p><button className="button button-secondary" onClick={() => window.location.reload()}>Try again</button></div>}
            {!isLoading && !isError && forms.length === 0 && <div className="panel-state"><span className="state-icon"><Icon name="file" size={26} /></span><h3>Your first form starts here</h3><p>Create a form to get your workspace up and running.</p><AnimatedButton className="button button-primary" onClick={openCreateModal}><Icon name="plus" size={17} /> Create form</AnimatedButton></div>}
            {!isLoading && !isError && forms.length > 0 && filteredForms.length === 0 && <div className="panel-state"><span className="state-icon"><Icon name="search" size={26} /></span><h3>No matching forms</h3><p>Try a different search term.</p><button className="button button-secondary" onClick={() => setSearch("")}>Clear search</button></div>}
            {!isLoading && !isError && filteredForms.length > 0 && <div className="form-list">
              <div className="list-heading" aria-hidden="true"><span>FORM</span><span>CREATED</span><span>ACTIONS</span></div>
              {filteredForms.map((form) => <article className="form-row" key={form.id}>
                <div className="form-details"><span className="form-icon"><Icon name="file" size={20} /></span><div className="form-copy"><h3>{form.title}</h3><p>{form.description || "No description"}</p></div></div>
                <time className="form-date" dateTime={form.createdAt}>{dateFormatter.format(new Date(form.createdAt))}</time>
                <div className="row-actions"><button className="text-button" onClick={() => openEditModal(form)} aria-label={`Edit ${form.title}`}>Edit</button><button className="text-button danger" onClick={() => requestDelete(form)} disabled={deleteForm.isPending} aria-label={`Delete ${form.title}`}>Delete</button></div>
              </article>)}
            </div>}
          </section>
          <p className="content-footer">FormFlow · Your forms, organized.</p>
        </div>
      </div>

      <AnimatePresence>
      {modalOpen && <motion.div
        className="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0.1 : 0.2 }}
        onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}
      >
        <motion.div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 16, scale: reduceMotion ? 1 : 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : 8, scale: reduceMotion ? 1 : 0.98 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.24, ease: "easeOut" }}
        >
          <div className="modal-header"><div><p className="eyebrow">FORM DETAILS</p><h2 id="modal-title">{selectedForm ? "Edit form" : "Create a form"}</h2><p>Keep the details simple and clear.</p></div><button className="icon-button" onClick={closeModal} aria-label="Close dialog"><Icon name="close" size={19} /></button></div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <label className="field-label" htmlFor="form-title">Form title</label>
              <input ref={titleInputRef} className="field-input" id="form-title" type="text" required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Customer feedback" />
              <label className="field-label description-label" htmlFor="form-description">Description <span>Optional</span></label>
              <textarea className="field-input field-textarea" id="form-description" rows={4} maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is this form for?" />
              {(createForm.isError || updateForm.isError) && <p className="form-error" role="alert">Unable to save the form. Please try again.</p>}
            </div>
            <div className="modal-actions"><button className="button button-secondary" type="button" onClick={closeModal}>Cancel</button><AnimatedButton className="button button-primary" type="submit" disabled={isSaving || !title.trim()}>{isSaving ? "Saving..." : selectedForm ? "Save changes" : "Create form"}</AnimatedButton></div>
          </form>
        </motion.div>
      </motion.div>}
      </AnimatePresence>
      <ConfirmDialog
        open={formToDelete !== null}
        title="Delete form?"
        description={`Delete “${formToDelete?.title ?? ""}”? This cannot be undone.`}
        confirmLabel="Delete form"
        destructive
        pending={deleteForm.isPending}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </main>
  );
}
