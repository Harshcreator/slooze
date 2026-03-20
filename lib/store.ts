import { defaultPaymentMethods, getRestaurantById, getUserById } from "@/lib/data";
import type { AppState, CartItem, Order, PaymentMethod } from "@/lib/types";

function seedOrder(
  id: string,
  actorId: string,
  restaurantId: string,
  menuItemId: string,
  quantity: number,
  createdAt: string,
): Order {
  const actor = getUserById(actorId);
  const restaurant = getRestaurantById(restaurantId);
  const item = restaurant?.menu.find((entry) => entry.id === menuItemId);
  const paymentMethod = defaultPaymentMethods[actorId];

  if (!actor || !restaurant || !item || !paymentMethod || !actor.country) {
    throw new Error(`Seed order ${id} could not be created.`);
  }

  const cartItem: CartItem = {
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    menuItemId: item.id,
    name: item.name,
    quantity,
    unitPrice: item.price,
    currency: item.currency,
    country: restaurant.country,
  };

  return {
    id,
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    country: actor.country,
    currency: item.currency,
    status: "placed",
    createdAt,
    items: [cartItem],
    total: cartItem.unitPrice * cartItem.quantity,
    paymentMethod,
  };
}

function createSeedOrders() {
  return [
    seedOrder(
      "ord-seed-india",
      "captain-marvel",
      "india-spice-route",
      "paneer-tikka-bowl",
      2,
      "2026-03-18T12:10:00.000Z",
    ),
    seedOrder(
      "ord-seed-america",
      "captain-america",
      "america-smokehouse",
      "bbq-burger",
      1,
      "2026-03-18T18:45:00.000Z",
    ),
  ];
}

export function createInitialAppState(): AppState {
  const paymentMethods: Record<string, PaymentMethod> = structuredClone(defaultPaymentMethods);

  return {
    carts: {},
    paymentMethods,
    orders: createSeedOrders(),
  };
}

export function encodeState(state: AppState) {
  return Buffer.from(JSON.stringify(state), "utf8").toString("base64url");
}

export function decodeState(raw: string | undefined) {
  if (!raw) {
    return createInitialAppState();
  }

  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as AppState;
    return {
      carts: parsed.carts ?? {},
      paymentMethods: parsed.paymentMethods ?? structuredClone(defaultPaymentMethods),
      orders: parsed.orders ?? createSeedOrders(),
    };
  } catch {
    return createInitialAppState();
  }
}
