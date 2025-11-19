"use client";

import { useEffect, useMemo, useState } from "react";
import type { ShortLink } from "@/types/link";

type Props = {
  initialLinks: ShortLink[];
};

export default function LinkDashboard({ initialLinks }: Props) {
  const [links, setLinks] = useState<ShortLink[]>(initialLinks);
  const [form, setForm] = useState({ targetUrl: "", customSlug: "" });
  const [origin, setOrigin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "UTC",
      }),
    [],
  );
  const formatTimestamp = (value?: string | null) => {
    if (!value) return "—";
    return dateFormatter.format(new Date(value));
  };

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const totalClicks = useMemo(
    () => links.reduce((sum, link) => sum + link.clicks, 0),
    [links],
  );

  const mostPopular = useMemo(() => {
    return [...links]
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 1)
      .at(0);
  }, [links]);

  async function refreshLinks() {
    const response = await fetch("/api/links");
    const data = await response.json();
    setLinks(data.links ?? []);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUrl: form.targetUrl,
          customSlug: form.customSlug || undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Unable to create short link.");
      }

      setForm({ targetUrl: "", customSlug: "" });
      setLinks((current) => [data.link, ...current]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmation = window.confirm(
      "Delete this short link? This cannot be undone.",
    );
    if (!confirmation) return;

    const response = await fetch(`/api/links/${id}`, { method: "DELETE" });
    if (response.ok) {
      setLinks((current) => current.filter((link) => link.id !== id));
    }
  }

  function shortUrl(slug: string) {
    return origin ? `${origin}/${slug}` : `/${slug}`;
  }

  return (
    <div className="flex w-full flex-col gap-10">
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <header className="mb-6 flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Create Short Link
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">
            Tiny URLs with rich insights
          </h1>
          <p className="text-base text-slate-500">
            Drop in a long URL, optionally choose a custom slug, then share the
            shortened link. We will keep track of every click for you.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-800">
              Destination URL
            </label>
            <input
              required
              value={form.targetUrl}
              onChange={(event) =>
                setForm({ ...form, targetUrl: event.target.value })
              }
              placeholder="https://example.com/landing-page"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none ring-blue-200 transition focus:ring-4"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-800">
              Custom slug (optional)
            </label>
            <div className="flex rounded-2xl border border-slate-200">
              <span className="hidden items-center rounded-l-2xl bg-slate-50 px-4 text-sm text-slate-500 sm:flex">
                {origin}/
              </span>
              <input
                value={form.customSlug}
                onChange={(event) =>
                  setForm({ ...form, customSlug: event.target.value })
                }
                placeholder="team-launch"
                className="w-full rounded-2xl px-4 py-3 text-base outline-none ring-blue-200 transition focus:ring-4"
              />
            </div>
            <p className="text-xs text-slate-500">
              Use letters, numbers, or dashes. Minimum 3 characters.
            </p>
          </div>

          {error && (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting ? "Generating..." : "Shorten URL"}
          </button>
        </form>
      </section>

      <section className="grid gap-6 md:grid-cols-[2fr,1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-slate-900">My links</h2>
            <button
              onClick={refreshLinks}
              className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-500"
            >
              Refresh
            </button>
          </div>
          {links.length === 0 ? (
            <p className="text-sm text-slate-500">
              No links yet. Shorten your first URL to see it here.
            </p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-100">
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Short link</th>
                    <th className="px-4 py-3">Destination</th>
                    <th className="px-4 py-3">Clicks</th>
                    <th className="px-4 py-3">Last access</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {links.map((link) => (
                    <tr key={link.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <a
                          href={shortUrl(link.slug)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {shortUrl(link.slug)}
                        </a>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        <a
                          href={link.targetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="break-all hover:underline"
                        >
                          {link.targetUrl}
                        </a>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {link.clicks}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatTimestamp(link.lastAccessedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-3 text-xs font-semibold uppercase tracking-wide">
                          <button
                            onClick={() =>
                              navigator.clipboard
                                .writeText(shortUrl(link.slug))
                                .catch(() => {})
                            }
                            className="cursor-pointer text-blue-600 hover:text-blue-500"
                          >
                            Copy
                          </button>
                          <button
                            onClick={() => handleDelete(link.id)}
                            className="cursor-pointer text-red-500 hover:text-red-400"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm">
          <div>
            <p className="text-sm uppercase tracking-wide text-slate-300">
              Totals
            </p>
            <p className="text-4xl font-bold">{totalClicks}</p>
            <p className="text-sm text-slate-300">aggregated clicks</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-300">
              Top performer
            </p>
            {mostPopular ? (
              <>
                <p className="text-lg font-semibold">{mostPopular.slug}</p>
                <p className="text-sm text-slate-300">
                  {mostPopular.clicks} clicks •{" "}
                  {mostPopular.lastAccessedAt
                    ? dateFormatter.format(
                        new Date(mostPopular.lastAccessedAt),
                      )
                    : "never"}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-300">
                Create a link to see stats here.
              </p>
            )}
          </div>
          <p className="text-sm text-slate-300">
            Share your short links confidently. Every redirect is tracked so you
            can learn which campaigns resonate the most.
          </p>
        </div>
      </section>
    </div>
  );
}

