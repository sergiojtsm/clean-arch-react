import type { Adr } from '@domain/adr/Adr';
import { statusBadgeClass } from '@ui/components/statusStyles';
import { useAcceptAdr, useRejectAdr } from '@ui/hooks/useAdrMutations';
import type { SupersedeTarget } from '@ui/components/AdrForm';

interface AdrDetailProps {
  readonly adr: Adr;
  /** Start the two-step supersede flow for this (accepted) decision. */
  readonly onSupersede?: (target: SupersedeTarget) => void;
}

/** Detail view of a single decision, with lifecycle actions (US2). */
export function AdrDetail({ adr, onSupersede }: AdrDetailProps) {
  const acceptAdr = useAcceptAdr();
  const rejectAdr = useRejectAdr();
  const pending = acceptAdr.isPending || rejectAdr.isPending;
  const actionError = acceptAdr.error?.message ?? rejectAdr.error?.message ?? null;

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

      {(adr.supersedes !== null || adr.status === 'superseded') && (
        <footer className="mt-5 border-t border-border pt-4 text-sm text-comment">
          {adr.supersedes !== null && (
            <p>
              <strong className="font-medium text-fg-dark">Supersedes:</strong> {adr.supersedes}
            </p>
          )}
          {adr.status === 'superseded' && (
            <p>
              <strong className="font-medium text-fg-dark">Superseded by:</strong>{' '}
              {adr.supersededBy}
            </p>
          )}
        </footer>
      )}

      {(adr.status === 'proposed' || adr.status === 'accepted') && (
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
          {adr.status === 'proposed' && (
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
          {adr.status === 'accepted' && onSupersede !== undefined && (
            <button
              type="button"
              onClick={() => onSupersede({ id: adr.id, title: adr.title })}
              className="rounded-md border border-amber/50 bg-amber/15 px-3 py-1.5 text-sm font-medium text-amber transition-colors hover:bg-amber/25"
            >
              Supersede with a new decision
            </button>
          )}
        </div>
      )}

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
