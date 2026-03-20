import { assertCountryAccess, assertPermission, getCountryScope, getPermissions, ValidationError } from "@/lib/access";
import { getRestaurantById, getUserById, restaurants } from "@/lib/data";
import { createInitialAppState } from "@/lib/store";
import type { AppState, Order, PaymentMethod, SessionSnapshot, User } from "@/lib/types";

interface AddCartItemInput {
  restaurantId: string;
  menuItemId: string;
  quantity: number;
}

interface PaymentUpdateInput {
  label: string;
  type: PaymentMethod["type"];
  holderName: string;
  last4: string;
}

function ensureQuantity(quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 10) {
    throw new ValidationError("quantity must be an integer between 0 and 10.");
  }
}

function getActorPaymentMethod(state: AppState, actor: User) {
  const paymentMethod = state.paymentMethods[actor.id];
  if (!paymentMethod) {
    throw new ValidationError(`No payment method configured for ${actor.name}.`, 404);
  }

  return paymentMethod;
}

export function listRestaurants(actor: User) {
  assertPermission(actor, "restaurants:read");
  return restaurants.filter((restaurant) => actor.role === "admin" || restaurant.country === actor.country);
}

export function listOrders(state: AppState, actor: User) {
  assertPermission(actor, "orders:read");
  return state.orders
    .filter((order) => actor.role === "admin" || order.country === actor.country)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function getSessionSnapshot(state: AppState, actor: User): SessionSnapshot {
  return {
    actor,
    permissions: getPermissions(actor.role),
    countryScope: getCountryScope(actor),
    cart: state.carts[actor.id] ?? [],
    paymentMethod: getActorPaymentMethod(state, actor),
  };
}

export function addCartItem(state: AppState, actor: User, input: AddCartItemInput) {
  assertPermission(actor, "cart:write");
  ensureQuantity(input.quantity);

  const restaurant = getRestaurantById(input.restaurantId);
  if (!restaurant) {
    throw new ValidationError(`Unknown restaurant: ${input.restaurantId}.`, 404);
  }

  assertCountryAccess(actor, restaurant.country);

  const menuItem = restaurant.menu.find((entry) => entry.id === input.menuItemId);
  if (!menuItem) {
    throw new ValidationError(`Unknown menu item: ${input.menuItemId}.`, 404);
  }

  const currentCart = state.carts[actor.id] ?? [];
  const existingCountry = currentCart[0]?.country;

  if (existingCountry && existingCountry !== restaurant.country) {
    throw new ValidationError("A cart can only contain items from one country at a time.");
  }

  const filteredCart = currentCart.filter((item) => item.menuItemId !== menuItem.id);

  if (input.quantity > 0) {
    filteredCart.push({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      menuItemId: menuItem.id,
      name: menuItem.name,
      quantity: input.quantity,
      unitPrice: menuItem.price,
      currency: menuItem.currency,
      country: restaurant.country,
    });
  }

  const nextState: AppState = {
    ...state,
    carts: {
      ...state.carts,
      [actor.id]: filteredCart.sort((left, right) => left.name.localeCompare(right.name)),
    },
  };

  return {
    state: nextState,
    cart: nextState.carts[actor.id],
  };
}

export function checkoutCart(state: AppState, actor: User) {
  assertPermission(actor, "orders:checkout");

  const cart = state.carts[actor.id] ?? [];
  if (cart.length === 0) {
    throw new ValidationError("Cart is empty.");
  }

  const country = cart[0]?.country;
  const currency = cart[0]?.currency;
  if (!country || !currency) {
    throw new ValidationError("Cart is missing required order details.");
  }

  assertCountryAccess(actor, country);

  const order: Order = {
    id: `ord-${Date.now()}`,
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    country,
    currency,
    status: "placed",
    createdAt: new Date().toISOString(),
    items: cart,
    total: cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    paymentMethod: getActorPaymentMethod(state, actor),
  };

  const nextState: AppState = {
    ...state,
    carts: {
      ...state.carts,
      [actor.id]: [],
    },
    orders: [order, ...state.orders],
  };

  return {
    state: nextState,
    order,
  };
}

export function cancelOrder(state: AppState, actor: User, orderId: string) {
  assertPermission(actor, "orders:cancel");

  const order = state.orders.find((entry) => entry.id === orderId);
  if (!order) {
    throw new ValidationError(`Order ${orderId} was not found.`, 404);
  }

  assertCountryAccess(actor, order.country);

  if (order.status === "cancelled") {
    throw new ValidationError(`Order ${orderId} is already cancelled.`);
  }

  const nextState: AppState = {
    ...state,
    orders: state.orders.map((entry) =>
      entry.id === orderId
        ? {
            ...entry,
            status: "cancelled",
            cancelledAt: new Date().toISOString(),
          }
        : entry,
    ),
  };

  return {
    state: nextState,
    order: nextState.orders.find((entry) => entry.id === orderId)!,
  };
}

export function updatePaymentMethod(
  state: AppState,
  actor: User,
  targetUserId: string,
  input: PaymentUpdateInput,
) {
  assertPermission(actor, "payment:update");

  const targetUser = getUserById(targetUserId);
  if (!targetUser) {
    throw new ValidationError(`Unknown user: ${targetUserId}.`, 404);
  }

  if (!input.label.trim() || !input.holderName.trim()) {
    throw new ValidationError("label and holderName are required.");
  }

  if (!/^\d{4}$/.test(input.last4)) {
    throw new ValidationError("last4 must contain exactly 4 digits.");
  }

  const nextState: AppState = {
    ...state,
    paymentMethods: {
      ...state.paymentMethods,
      [targetUserId]: {
        label: input.label.trim(),
        type: input.type,
        holderName: input.holderName.trim(),
        last4: input.last4,
      },
    },
  };

  return {
    state: nextState,
    user: targetUser,
    paymentMethod: nextState.paymentMethods[targetUserId],
  };
}

export function buildFreshState() {
  return createInitialAppState();
}
