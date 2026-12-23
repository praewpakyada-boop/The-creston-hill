import { discoveryHandler, type FlagRequest, type FlagResponse } from "./_flags/handlers.js";
export default function handler(req: FlagRequest, res: FlagResponse) {
  return discoveryHandler(req, res);
}
