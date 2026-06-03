import { useState, type FormEvent } from 'react';
import { adrFormSchema } from '@ui/schemas/adrFormSchema';
import { useCreateAdr } from '@ui/hooks/useAdrMutations';

/** Form to create a new decision. UI state only; logic lives in the use case. */
export function AdrForm() {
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
    createAdr.mutate(parsed.data, {
      onSuccess: () => {
        setTitle('');
        setScope('');
        setContext('');
        setDecision('');
      },
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        Scope / module
        <input value={scope} onChange={(e) => setScope(e.target.value)} />
      </label>
      <label>
        Context
        <textarea value={context} onChange={(e) => setContext(e.target.value)} />
      </label>
      <label>
        Decision
        <textarea value={decision} onChange={(e) => setDecision(e.target.value)} />
      </label>
      {error !== null && <p role="alert">{error}</p>}
      <button type="submit" disabled={createAdr.isPending}>
        {createAdr.isPending ? 'Saving…' : 'Create decision'}
      </button>
    </form>
  );
}
