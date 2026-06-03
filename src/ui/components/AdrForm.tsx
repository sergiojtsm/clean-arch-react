import { useState, type FormEvent } from 'react';
import { adrFormSchema } from '@ui/schemas/adrFormSchema';
import { useCreateAdr } from '@ui/hooks/useAdrMutations';

/** The accepted decision this new one is being created to replace (step 1 of two-step supersede). */
export interface SupersedeTarget {
  readonly id: string;
  readonly title: string;
}

interface AdrFormProps {
  /** When set, the created decision will reference this target via `supersedes`. */
  readonly supersedeTarget?: SupersedeTarget | null;
  /** Called to exit "supersede" mode (cancel or after a successful create). */
  readonly onClearSupersede?: () => void;
}

/** Form to create a new decision. UI state only; logic lives in the use case. */
export function AdrForm({ supersedeTarget = null, onClearSupersede }: AdrFormProps = {}) {
  const createAdr = useCreateAdr();
  const [title, setTitle] = useState('');
  const [scope, setScope] = useState('');
  const [context, setContext] = useState('');
  const [decision, setDecision] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    const parsed = adrFormSchema.safeParse({ title, scope, context, decision });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }
    setError(null);
    createAdr.mutate(
      { ...parsed.data, supersedes: supersedeTarget?.id ?? null },
      {
        onSuccess: () => {
          setTitle('');
          setScope('');
          setContext('');
          setDecision('');
          onClearSupersede?.();
        },
      },
    );
  }

  const fieldLabel = 'mb-1.5 block text-sm font-medium text-fg-dark';
  const fieldInput =
    'w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-fg ' +
    'placeholder:text-comment transition-colors hover:border-comment ' +
    'focus:border-blue focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {supersedeTarget !== null && (
        <div className="flex items-start justify-between gap-3 rounded-md border border-amber/40 bg-amber/10 px-3 py-2 text-sm text-amber">
          <span>
            Replacing <strong className="font-medium">{supersedeTarget.title}</strong>. Create this
            decision, then accept it to supersede the original.
          </span>
          <button
            type="button"
            onClick={onClearSupersede}
            className="shrink-0 text-comment underline transition-colors hover:text-fg"
          >
            Cancel
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="adr-title" className={fieldLabel}>
            Title
          </label>
          <input
            id="adr-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Use React Query for server state"
            className={fieldInput}
          />
        </div>
        <div>
          <label htmlFor="adr-scope" className={fieldLabel}>
            Scope / module
          </label>
          <input
            id="adr-scope"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            placeholder="ui/data-fetching"
            className={fieldInput}
          />
        </div>
      </div>

      <div>
        <label htmlFor="adr-context" className={fieldLabel}>
          Context
        </label>
        <textarea
          id="adr-context"
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="What forces are at play? What problem are we solving?"
          rows={3}
          className={`${fieldInput} min-h-24 resize-y`}
        />
      </div>

      <div>
        <label htmlFor="adr-decision" className={fieldLabel}>
          Decision
        </label>
        <textarea
          id="adr-decision"
          value={decision}
          onChange={(e) => setDecision(e.target.value)}
          placeholder="What did we decide, and why?"
          rows={3}
          className={`${fieldInput} min-h-24 resize-y`}
        />
      </div>

      {(error !== null || createAdr.isError) && (
        <p
          role="alert"
          className="rounded-md border border-red/40 bg-red/10 px-3 py-2 text-sm text-red"
        >
          {error ?? createAdr.error?.message ?? 'Something went wrong.'}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={createAdr.isPending}
          className="rounded-md border border-green/50 bg-green/15 px-4 py-2 text-sm font-medium text-green transition-colors hover:bg-green/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {createAdr.isPending
            ? 'Saving…'
            : supersedeTarget !== null
              ? 'Create replacement'
              : 'Create decision'}
        </button>
      </div>
    </form>
  );
}
