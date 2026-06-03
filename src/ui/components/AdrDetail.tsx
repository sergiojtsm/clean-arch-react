import type { Adr } from '@domain/adr/Adr';

interface AdrDetailProps {
  readonly adr: Adr;
}

/** Presentational detail view of a single decision. */
export function AdrDetail({ adr }: AdrDetailProps) {
  return (
    <article>
      <h2>{adr.title}</h2>
      <p>
        <strong>Status:</strong> {adr.status}
      </p>
      <p>
        <strong>Scope:</strong> {adr.scope}
      </p>
      {adr.context !== '' && (
        <section>
          <h3>Context</h3>
          <p>{adr.context}</p>
        </section>
      )}
      {adr.decision !== '' && (
        <section>
          <h3>Decision</h3>
          <p>{adr.decision}</p>
        </section>
      )}
      {adr.supersedes !== null && (
        <p>
          <strong>Supersedes:</strong> {adr.supersedes}
        </p>
      )}
      {adr.status === 'superseded' && (
        <p>
          <strong>Superseded by:</strong> {adr.supersededBy}
        </p>
      )}
    </article>
  );
}
