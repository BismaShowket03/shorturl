import { NextResponse } from "next/server";
import { incrementClick } from "@/lib/links";

type Params = {
  slug: string;
};

export async function GET(
  _request: Request,
  ctx: { params: Promise<Params> } | { params: Params },
) {
  const resolved = "then" in ctx.params ? await ctx.params : ctx.params;
  const record = await incrementClick(resolved.slug);
  if (!record) {
    return NextResponse.json(
      { error: "Short link not found." },
      { status: 404 },
    );
  }

  const location = record.targetUrl;
  const response = NextResponse.redirect(location, { status: 302 });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

