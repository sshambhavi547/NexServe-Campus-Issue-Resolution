export function AuthIllustration() {
  return (
    <div className="relative hidden h-full flex-col justify-between overflow-hidden bg-ink-900 p-10 text-white lg:flex">
      <div className="mb-6 flex items-center gap-3 px-2 text-[15px] font-medium text-white">
        <img
          src="/Favicon.png"
          alt="NexServe"
          className="h-9 w-9 rounded-lg object-cover"
        />
        <span>NexServe</span>
      </div>

      <div className="max-w-sm">
        <h2 className="font-display text-2xl font-semibold leading-tight">
          Every campus issue, tracked from report to resolution.
        </h2>
        <p className="mt-3 text-sm text-[#C7CFE0]">
          Report an issue, watch it get routed to the right department, and get notified the
          moment it's resolved — all in real time.
        </p>
      </div>

      <div className="flex gap-6 text-xs text-[#8B96B3]">
        <span>Real-time updates</span>
        <span>SLA tracking</span>
        <span>Role-based access</span>
      </div>

      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-ink-800"
        aria-hidden="true"
      />
    </div>
  );
}
