import assert from "node:assert/strict";
import test from "node:test";
import { resolveActor } from "@/lib/access";
import { addCartItem, buildFreshState, cancelOrder, checkoutCart, listRestaurants, updatePaymentMethod } from "@/lib/actions";

test("members can add items but cannot checkout", () => {
  const actor = resolveActor("thanos");
  const state = buildFreshState();

  const updated = addCartItem(state, actor, {
    restaurantId: "india-spice-route",
    menuItemId: "paneer-tikka-bowl",
    quantity: 1,
  });

  assert.equal(updated.cart.length, 1);
  assert.throws(() => checkoutCart(updated.state, actor), /cannot perform orders:checkout/i);
});

test("managers are restricted to their own country restaurants", () => {
  const actor = resolveActor("captain-marvel");
  const visibleRestaurants = listRestaurants(actor);

  assert.equal(visibleRestaurants.every((restaurant) => restaurant.country === "India"), true);
  assert.throws(
    () =>
      addCartItem(buildFreshState(), actor, {
        restaurantId: "america-smokehouse",
        menuItemId: "bbq-burger",
        quantity: 1,
      }),
    /cannot access America data/i,
  );
});

test("admin can update any user's payment method", () => {
  const actor = resolveActor("nick-fury");
  const result = updatePaymentMethod(buildFreshState(), actor, "travis", {
    label: "Emergency Travel Card",
    type: "Visa",
    holderName: "Travis",
    last4: "1234",
  });

  assert.equal(result.paymentMethod.label, "Emergency Travel Card");
  assert.equal(result.paymentMethod.last4, "1234");
});

test("manager can cancel same-country orders only", () => {
  const actor = resolveActor("captain-america");
  const state = buildFreshState();

  const cancelled = cancelOrder(state, actor, "ord-seed-america");
  assert.equal(cancelled.order.status, "cancelled");

  assert.throws(() => cancelOrder(state, actor, "ord-seed-india"), /cannot access India data/i);
});

test("admin cannot mix countries in a single cart", () => {
  const actor = resolveActor("nick-fury");
  const firstPass = addCartItem(buildFreshState(), actor, {
    restaurantId: "india-spice-route",
    menuItemId: "paneer-tikka-bowl",
    quantity: 1,
  });

  assert.throws(
    () =>
      addCartItem(firstPass.state, actor, {
        restaurantId: "america-smokehouse",
        menuItemId: "bbq-burger",
        quantity: 1,
      }),
    /one country at a time/i,
  );
});
