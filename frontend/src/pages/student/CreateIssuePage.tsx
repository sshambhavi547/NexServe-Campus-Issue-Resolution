import { CreateTicketForm } from '@/components/tickets/CreateTicketForm';

export function CreateIssuePage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Report an issue</h1>
        <p className="text-sm text-slate-400">
          Tell us what's wrong — we'll route it to the right department automatically.
        </p>
      </div>
      <CreateTicketForm />
    </div>
  );
}
