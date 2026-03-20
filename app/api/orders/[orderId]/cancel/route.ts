import { NextRequest } from "next/server";
import { resolveActor } from "@/lib/access";
import { cancelOrder } from "@/lib/actions";
import { readAppState, withState } from "@/lib/cookie-state";
import { handleError, ok } from "@/lib/http";

interface RouteContext {
  params: Promise<{
    orderId: string;
  }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const body = await request.json();
    const actor = resolveActor(body.actorId);
    const { orderId } = await context.params;
    const state = await readAppState();
    const result = cancelOrder(state, actor, orderId);

    return withState(
      ok({
        order: result.order,
      }),
      result.state,
    );
  } catch (error) {
    return handleError(error);
  }
}
