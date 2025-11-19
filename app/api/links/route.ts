import { NextResponse } from "next/server";
import { createLink, listLinks } from "@/lib/links";

export async function GET() {
  const links = await listLinks();
  return NextResponse.json({ links });
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const link = await createLink({
      targetUrl: payload?.targetUrl ?? "",
      customSlug: payload?.customSlug ?? null,
    });

    return NextResponse.json({ link }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create link.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

