import type { Adr } from '@domain/adr/Adr';
import { statusBadgeClass } from '@ui/components/statusStyles';

interface AdrDetailProps {
  readonly adr: Adr;
}

/** Presentational detail view of a single decision. */
export function AdrDetail({ adr }: AdrDetailProps) {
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
    </article>
  );
}
