import { NextRequest } from "next/server";
import { resolveActor } from "@/lib/access";
import { updatePaymentMethod } from "@/lib/actions";
import { readAppState, withState } from "@/lib/cookie-state";
import { handleError, ok } from "@/lib/http";

interface RouteContext {
  params: Promise<{
    userId: string;
  }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const body = await request.json();
    const actor = resolveActor(body.actorId);
    const { userId } = await context.params;
    const state = await readAppState();
    const result = updatePaymentMethod(state, actor, userId, {
      label: body.label,
      type: body.type,
      holderName: body.holderName,
      last4: body.last4,
    });

    return withState(
      ok({
        user: result.user,
        paymentMethod: result.paymentMethod,
      }),
      result.state,
    );
  } catch (error) {
    return handleError(error);
  }
}
