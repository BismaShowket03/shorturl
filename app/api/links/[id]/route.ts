import { NextResponse } from "next/server";
import { deleteLink } from "@/lib/links";

type Params = {
  id: string;
};

export async function DELETE(
  _request: Request,
  ctx: { params: Promise<Params> } | { params: Params },
) {
  const resolved = "then" in ctx.params ? await ctx.params : ctx.params;
  const success = await deleteLink(resolved.id);
  if (!success) {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

