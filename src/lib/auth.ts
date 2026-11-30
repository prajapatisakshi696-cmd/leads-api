import { createHash, timingSafeEqual } from "node:crypto";
import { ApiError, errorResponse } from "@/lib/errors";

function hasValidApiKey(request: Request): boolean {
  const configuredKey = process.env.API_KEY;
  const suppliedKey = request.headers.get("x-api-key");

  if (!configuredKey || !suppliedKey) {
    return false;
  }

  const configuredDigest = createHash("sha256").update(configuredKey).digest();
  const suppliedDigest = createHash("sha256").update(suppliedKey).digest();
  return timingSafeEqual(configuredDigest, suppliedDigest);
}

export async function withApiKey(
  request: Request,
  handler: () => Promise<Response>,
): Promise<Response> {
  if (!hasValidApiKey(request)) {
    return errorResponse(new ApiError(401, "UNAUTHORIZED", "A valid API key is required."));
  }

  try {
    return await handler();
  } catch (error) {
    return errorResponse(error);
  }
}
