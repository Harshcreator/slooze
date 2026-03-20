import { NextRequest } from "next/server";
import { resolveActor } from "@/lib/access";
import { listRestaurants } from "@/lib/actions";
import { readAppState, withState } from "@/lib/cookie-state";
import { handleError, ok } from "@/lib/http";

export async function GET(request: NextRequest) {
  try {
    const actor = resolveActor(request.nextUrl.searchParams.get("actorId"));
    const state = await readAppState();
    const response = ok(listRestaurants(actor));
    return withState(response, state);
  } catch (error) {
    return handleError(error);
  }
}
