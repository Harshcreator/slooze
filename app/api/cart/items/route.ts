import { resolveActor } from "@/lib/access";
import { addCartItem } from "@/lib/actions";
import { readAppState, withState } from "@/lib/cookie-state";
import { handleError, ok } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const actor = resolveActor(body.actorId);
    const state = await readAppState();
    const result = addCartItem(state, actor, {
      restaurantId: body.restaurantId,
      menuItemId: body.menuItemId,
      quantity: Number(body.quantity),
    });

    return withState(
      ok({
        cart: result.cart,
      }),
      result.state,
    );
  } catch (error) {
    return handleError(error);
  }
}
