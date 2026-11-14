import { indexNowKeyResponse } from "@/server/indexnow";

export function GET(): Response {
  return indexNowKeyResponse();
}
