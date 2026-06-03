import { useState } from 'react';
import type { Adr } from '@domain/adr/Adr';
import { AdrStatusValue } from '@domain/adr/AdrStatus';
import { statusBadgeClass } from '@ui/components/statusStyles';
import { useAcceptAdr, useRejectAdr, useEditAdr, useDeleteAdr } from '@ui/hooks/useAdrMutations';
import type { SupersedeTarget } from '@ui/components/AdrForm';

interface AdrDetailProps {
  readonly adr: Adr;
  /** Start the two-step supersede flow for this (accepted) decision. */
  readonly onSupersede?: (target: SupersedeTarget) => void;
  /** Called after the decision is deleted so the parent can clear the selection. */
  readonly onDeleted?: () => void;
}

const fieldLabel = 'mb-1.5 block text-sm font-medium text-fg-dark';
const fieldInput =
  'w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-fg ' +
  'placeholder:text-comment transition-colors hover:border-comment focus:border-blue focus:outline-none';

/** Detail view of a single decision, with lifecycle + edit/delete actions (US2 + US3). */
export function AdrDetail({ adr, onSupersede, onDeleted }: AdrDetailProps) {
  const acceptAdr = useAcceptAdr();
  const rejectAdr = useRejectAdr();
  const editAdr = useEditAdr();
  const deleteAdr = useDeleteAdr();

  const [editing, setEditing] = useState(false);

  const pending =
    acceptAdr.isPending || rejectAdr.isPending || editAdr.isPending || deleteAdr.isPending;
  const actionError =
    acceptAdr.error?.message ??
    rejectAdr.error?.message ??
    editAdr.error?.message ??
    deleteAdr.error?.message ??
    null;

  const canEdit = adr.status === AdrStatusValue.PROPOSED;
  const canDelete = adr.status === AdrStatusValue.PROPOSED || adr.status === AdrStatusValue.REJECTED;

  if (editing) {
    return <EditPanel adr={adr} onDone={() => setEditing(false)} />;
  }

  return (
    <article className="rounded-lg border border-border bg-bg-dark p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-bold text-fg">{adr.title}</h2>
        <span className={statusBadgeClass(adr.status)}>{adr.status}</span>
      </div>

      <p className="mt-1 text-sm text-comment">
        <strong className="font-medium text-fg-dark">Scope:</strong> {adr.scope}
      </p>

      {adr.context !== '' && (
        <section className="mt-5">
          <h3 className="mb-1 text-xs font-medium uppercase tracking-widest text-magenta">
            Context
          </h3>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg-dark">{adr.context}</p>
        </section>
      )}
      {adr.decision !== '' && (
        <section className="mt-5">
          <h3 className="mb-1 text-xs font-medium uppercase tracking-widest text-magenta">
            Decision
          </h3>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg-dark">{adr.decision}</p>
        </section>
      )}

      {(adr.supersedes !== null || adr.status === AdrStatusValue.SUPERSEDED) && (
        <footer className="mt-5 border-t border-border pt-4 text-sm text-comment">
          {adr.supersedes !== null && (
            <p>
              <strong className="font-medium text-fg-dark">Supersedes:</strong> {adr.supersedes}
            </p>
          )}
          {adr.status === AdrStatusValue.SUPERSEDED && (
            <p>
              <strong className="font-medium text-fg-dark">Superseded by:</strong>{' '}
              {adr.supersededBy}
            </p>
          )}
        </footer>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
        {adr.status === AdrStatusValue.PROPOSED && (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => acceptAdr.mutate(adr.id)}
              className="rounded-md border border-green/50 bg-green/15 px-3 py-1.5 text-sm font-medium text-green transition-colors hover:bg-green/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {acceptAdr.isPending ? 'Accepting…' : 'Accept'}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => rejectAdr.mutate(adr.id)}
              className="rounded-md border border-red/50 bg-red/15 px-3 py-1.5 text-sm font-medium text-red transition-colors hover:bg-red/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {rejectAdr.isPending ? 'Rejecting…' : 'Reject'}
            </button>
          </>
        )}
        {adr.status === AdrStatusValue.ACCEPTED && onSupersede !== undefined && (
          <button
            type="button"
            onClick={() => onSupersede({ id: adr.id, title: adr.title })}
            className="rounded-md border border-amber/50 bg-amber/15 px-3 py-1.5 text-sm font-medium text-amber transition-colors hover:bg-amber/25"
          >
            Supersede with a new decision
          </button>
        )}
        {canEdit && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setEditing(true)}
            className="rounded-md border border-blue/50 bg-blue/15 px-3 py-1.5 text-sm font-medium text-blue transition-colors hover:bg-blue/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Edit
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            disabled={pending}
            onClick={() => deleteAdr.mutate(adr.id, { onSuccess: () => onDeleted?.() })}
            className="ml-auto rounded-md border border-border px-3 py-1.5 text-sm font-medium text-comment transition-colors hover:border-red/50 hover:text-red disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleteAdr.isPending ? 'Deleting…' : 'Delete'}
          </button>
        )}
      </div>

      {actionError !== null && (
        <p
          role="alert"
          className="mt-3 rounded-md border border-red/40 bg-red/10 px-3 py-2 text-sm text-red"
        >
          {actionError}
        </p>
      )}
    </article>
  );
}

/** Inline editor for a proposed decision's content. */
function EditPanel({ adr, onDone }: { readonly adr: Adr; readonly onDone: () => void }) {
  const editAdr = useEditAdr();
  const [title, setTitle] = useState(adr.title);
  const [scope, setScope] = useState(adr.scope);
  const [context, setContext] = useState(adr.context);
  const [decision, setDecision] = useState(adr.decision);

  function handleSave(): void {
    editAdr.mutate(
      { id: adr.id, patch: { title, scope, context, decision } },
      { onSuccess: onDone },
    );
  }

  return (
    <article className="rounded-lg border border-blue/40 bg-bg-dark p-5 sm:p-6">
      <h2 className="mb-4 text-sm font-medium uppercase tracking-widest text-blue">
        Edit decision
      </h2>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="edit-title" className={fieldLabel}>
              Title
            </label>
            <input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={fieldInput}
            />
          </div>
          <div>
            <label htmlFor="edit-scope" className={fieldLabel}>
              Scope / module
            </label>
            <input
              id="edit-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className={fieldInput}
            />
          </div>
        </div>
        <div>
          <label htmlFor="edit-context" className={fieldLabel}>
            Context
          </label>
          <textarea
            id="edit-context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={3}
            className={`${fieldInput} min-h-24 resize-y`}
          />
        </div>
        <div>
          <label htmlFor="edit-decision" className={fieldLabel}>
            Decision
          </label>
          <textarea
            id="edit-decision"
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
            rows={3}
            className={`${fieldInput} min-h-24 resize-y`}
          />
        </div>

        {editAdr.isError && (
          <p
            role="alert"
            className="rounded-md border border-red/40 bg-red/10 px-3 py-2 text-sm text-red"
          >
            {editAdr.error?.message ?? 'Something went wrong.'}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={editAdr.isPending}
            onClick={handleSave}
            className="rounded-md border border-blue/50 bg-blue/15 px-4 py-2 text-sm font-medium text-blue transition-colors hover:bg-blue/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {editAdr.isPending ? 'Saving…' : 'Save changes'}
          </button>
          <button
            type="button"
            onClick={onDone}
            className="text-sm text-comment underline transition-colors hover:text-fg"
          >
            Cancel
          </button>
        </div>
      </div>
    </article>
  );
}
