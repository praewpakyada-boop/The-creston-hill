import { evaluateSiteGateRequest } from "./api/site-gate/_gate.js";

export const config = {
  runtime: "nodejs",
};

export default function middleware(request: Request): Response {
  const url = new URL(request.url);
  const decision = evaluateSiteGateRequest({
    pathname: url.pathname,
    method: request.method,
    cookieHeader: request.headers.get("cookie") || undefined,
    acceptHeader: request.headers.get("accept") || "",
    hasVercelSignature: Boolean(request.headers.get("x-vercel-signature")),
    env: process.env,
  });

  if (decision.allowed) {
    const headers: Record<string, string> = {
      "x-middleware-next": "1",
    };
    if (decision.gated) {
      headers["Cache-Control"] = "private, no-store";
    }
    return new Response(null, { headers });
  }

  return new Response(request.method.toUpperCase() === "HEAD" ? null : decision.body, {
    status: decision.status,
    headers: decision.headers,
  });
}
