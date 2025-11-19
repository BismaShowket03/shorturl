import LinkDashboard from "@/components/link-dashboard";
import { listLinks } from "@/lib/links";

export default async function Home() {
  const links = await listLinks();

  return (
    <div className="min-h-screen bg-slate-50 py-16 text-slate-900">
      <main className="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-0">
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-white to-slate-100 p-10 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Atlas Shortener
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-slate-900 sm:text-5xl">
            Shorten. Share. Track every click.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Build branded short links, monitor performance in real-time, and
            manage campaigns from a single dashboard—no external services
            required.
          </p>
        </div>

        <LinkDashboard initialLinks={links} />
      </main>
    </div>
  );
}
