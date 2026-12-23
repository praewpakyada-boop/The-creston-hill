import { ownerFlagsHandler, type FlagRequest, type FlagResponse } from "./_flags/handlers.js";
export default function handler(req: FlagRequest, res: FlagResponse) {
  return ownerFlagsHandler(req, res);
}
