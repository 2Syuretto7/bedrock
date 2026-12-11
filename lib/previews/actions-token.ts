/**
 * Checks that a request comes from Bedrock's own preview-cleanup workflow.
 *
 * GitHub Actions gives a job an OpenID Connect token signed by GitHub, which
 * names the repository and the workflow that asked for it. The workflow
 * `.github/workflows/previews.yml` sends one with each sweep, so no shared
 * secret has to be kept in GitHub: only a run of that workflow in this
 * repository can make a token that passes.
 */
import { createPublicKey, type JsonWebKey, verify } from "node:crypto";

export const ACTIONS_ISSUER = "https://token.actions.githubusercontent.com";
export const ACTIONS_JWKS = `${ACTIONS_ISSUER}/.well-known/jwks`;

/** The audience the workflow asks for, so a token minted for anything else is refused. */
export const SWEEP_AUDIENCE = "bedrock-preview-sweep";

/** github.com/2Syuretto7/bedrock, by id, which survives a rename. */
export const REPOSITORY_ID = "1478770154";

export const WORKFLOW_PATH = ".github/workflows/previews.yml";

/** Clocks on either side may be a little out. */
const SKEW_SECONDS = 60;

export type Jwk = JsonWebKey & { kid?: string };
export type Jwks = { keys: Jwk[] };

export type Expected = {
  audience: string;
  repositoryId: string;
  workflowPath: string;
};

export const EXPECTED: Expected = {
  audience: SWEEP_AUDIENCE,
  repositoryId: REPOSITORY_ID,
  workflowPath: WORKFLOW_PATH,
};

export type TokenCheck = { ok: true; claims: Record<string, unknown> } | { ok: false; reason: string };

function decodePart(part: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Reads the token's claims once its signature and every claim it must carry check out. */
export function checkActionsToken(token: string, jwks: Jwks, expected: Expected, nowSeconds: number): TokenCheck {
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "not a token" };
  const [head, body, signature] = parts;
  const header = decodePart(head);
  const claims = decodePart(body);
  if (!header || !claims) return { ok: false, reason: "not a token" };
  if (header.alg !== "RS256") return { ok: false, reason: "wrong algorithm" };
  const jwk = jwks.keys.find((key) => key.kid === header.kid);
  if (!jwk) return { ok: false, reason: "unknown signing key" };

  let signed = false;
  try {
    const key = createPublicKey({ key: jwk, format: "jwk" });
    signed = verify("RSA-SHA256", Buffer.from(`${head}.${body}`), key, Buffer.from(signature, "base64url"));
  } catch {
    signed = false;
  }
  if (!signed) return { ok: false, reason: "bad signature" };

  if (claims.iss !== ACTIONS_ISSUER) return { ok: false, reason: "wrong issuer" };
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(expected.audience)) return { ok: false, reason: "wrong audience" };
  if (typeof claims.exp !== "number" || claims.exp + SKEW_SECONDS < nowSeconds) {
    return { ok: false, reason: "expired" };
  }
  if (typeof claims.nbf === "number" && claims.nbf - SKEW_SECONDS > nowSeconds) {
    return { ok: false, reason: "not yet valid" };
  }
  if (String(claims.repository_id) !== expected.repositoryId) return { ok: false, reason: "wrong repository" };
  const workflow = typeof claims.workflow_ref === "string" ? claims.workflow_ref.split("@")[0] : "";
  if (!workflow.endsWith(`/${expected.workflowPath}`)) return { ok: false, reason: "wrong workflow" };
  return { ok: true, claims };
}

/** GitHub's current signing keys. */
export async function fetchActionsKeys(run: typeof fetch = fetch): Promise<Jwks> {
  const response = await run(ACTIONS_JWKS, { cache: "no-store" });
  if (!response.ok) throw new Error(`GitHub's signing keys are unavailable (status ${response.status}).`);
  const body = (await response.json()) as Partial<Jwks>;
  return { keys: Array.isArray(body.keys) ? body.keys : [] };
}
