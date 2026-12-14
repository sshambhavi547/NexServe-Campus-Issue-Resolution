import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useCreateTicket } from '@/hooks/useTickets';
import { required } from '@/utils/validators';

const CATEGORIES = ['IT / Hardware', 'IT / Network', 'Facilities', 'Hostel', 'Library', 'Other'];

export function CreateTicketForm() {
  const navigate = useNavigate();
  const createTicket = useCreateTicket();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [building, setBuilding] = useState('');
  const [room, setRoom] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!required(title) || !required(description)) {
      setError('Please fill in a title and description.');
      return;
    }
    setError(null);
    try {
      const ticket = await createTicket.mutateAsync({
        title,
        description,
        category,
        location: building ? { building, room: room || undefined } : undefined,
      });
      navigate(`/tickets/${ticket.id}`);
    } catch {
      setError('Something went wrong submitting your ticket. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex max-w-lg flex-col gap-4">
      {error && (
        <p role="alert" className="rounded bg-breach-50 dark:bg-breach-950 px-3 py-2 text-sm text-breach-600 dark:text-breach-400">
          {error}
        </p>
      )}

      <Input
        label="Title"
        placeholder="e.g. Projector not working"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-ink-900 dark:text-slate-50">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the issue in a bit more detail…"
          className="rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 p-3 text-sm text-ink-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-ink-600 focus:outline-none focus:ring-1 focus:ring-ink-600"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="category" className="text-sm font-medium text-ink-900 dark:text-slate-50">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Building"
          placeholder="e.g. Library"
          value={building}
          onChange={(e) => setBuilding(e.target.value)}
        />
        <Input
          label="Room (optional)"
          placeholder="e.g. 204"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
        />
      </div>

      <Button type="submit" isLoading={createTicket.isPending} className="mt-1 self-start">
        Submit ticket
      </Button>
    </form>
  );
}
