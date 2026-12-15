import { siteGateLockHandler } from "../_site-gate/handlers.js";

export default function handler(req: any, res: any) {
  return siteGateLockHandler(req, res);
}
