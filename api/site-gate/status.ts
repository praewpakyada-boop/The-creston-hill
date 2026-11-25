export default function handler(
  req: { method?: string },
  res: {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => { json: (body: Record<string, unknown>) => void };
  },
) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const enabled = Boolean(process.env.SITE_PASSWORD && process.env.SITE_PASSWORD.trim().length > 0);
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    enabled,
    unlocked: !enabled,
  });
}
