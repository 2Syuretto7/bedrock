import "server-only";
import { connection } from "next/server";
import { z } from "zod";
import { checkActionsToken, EXPECTED, fetchActionsKeys } from "@/lib/previews/actions-token";
import { sweepPreviews } from "@/lib/previews/sweep";

/** Listing the branches and deleting a few takes seconds. */
export const maxDuration = 60;

const Heads = z.object({
  open: z.array(z.string().min(1).max(250)).max(1000),
  closed: z.array(z.string().min(1).max(250)).max(1000),
});

/**
 * Deletes the Neon branches of previews whose pull requests have closed
 * (lib/previews/sweep.ts). Only Bedrock's own workflow can call it
 * (.github/workflows/previews.yml), with a GitHub Actions token
 * (lib/previews/actions-token.ts). With ?dry=1 it reports what it would
 * delete and deletes nothing.
 */
export async function POST(request: Request) {
  await connection();
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (token.split(".").length !== 3) return new Response("Not allowed.", { status: 401 });

  let keys;
  try {
    keys = await fetchActionsKeys();
  } catch {
    return Response.json({ error: "GitHub's signing keys are unavailable. Try again shortly." }, { status: 503 });
  }
  const check = checkActionsToken(token, keys, EXPECTED, Math.floor(Date.now() / 1000));
  if (!check.ok) return new Response("Not allowed.", { status: 401 });

  const apiKey = (process.env.NEON_API_KEY ?? "").trim();
  const projectId = (process.env.NEON_PROJECT_ID ?? "").trim();
  if (!apiKey || !projectId) {
    const missing = [!apiKey && "NEON_API_KEY", !projectId && "NEON_PROJECT_ID"].filter(Boolean).join(" and ");
    return Response.json({ error: `Preview cleanup is not set up: ${missing} is not set.` }, { status: 503 });
  }

  const heads = Heads.safeParse(await request.json().catch(() => null));
  if (!heads.success)
    return Response.json({ error: "Send the open and closed pull requests' branches." }, { status: 400 });

  const dryRun = new URL(request.url).searchParams.get("dry") === "1";
  try {
    return Response.json(await sweepPreviews({ apiKey, projectId }, heads.data, { dryRun }));
  } catch (error) {
    // The message names a status only, never the key.
    return Response.json({ error: error instanceof Error ? error.message : "The sweep failed." }, { status: 502 });
  }
}
