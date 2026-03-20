import { resolveActor } from "@/lib/access";
import { checkoutCart } from "@/lib/actions";
import { readAppState, withState } from "@/lib/cookie-state";
import { handleError, ok } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const actor = resolveActor(body.actorId);
    const state = await readAppState();
    const result = checkoutCart(state, actor);

    return withState(
      ok(
        {
          order: result.order,
        },
        201,
      ),
      result.state,
    );
  } catch (error) {
    return handleError(error);
  }
}
