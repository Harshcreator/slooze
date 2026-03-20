"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { demoUsers } from "@/lib/data";
import type { CartItem, Order, PaymentMethod, Restaurant, SessionSnapshot } from "@/lib/types";

interface ApiLogEntry {
  id: string;
  title: string;
  endpoint: string;
  method: string;
  status: number;
  payload: unknown;
}

interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

const paymentTypes: PaymentMethod["type"][] = ["Visa", "Mastercard", "UPI"];

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat(currency === "USD" ? "en-US" : "en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function AssignmentDashboard() {
  const [actorId, setActorId] = useState("captain-marvel");
  const [session, setSession] = useState<SessionSnapshot | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [restaurantId, setRestaurantId] = useState("");
  const [menuItemId, setMenuItemId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("Switch personas to verify RBAC and country-limited access.");
  const [logs, setLogs] = useState<ApiLogEntry[]>([]);
  const [targetUserId, setTargetUserId] = useState("captain-marvel");
  const [paymentForm, setPaymentForm] = useState({
    label: "Updated Corporate Card",
    type: "Visa" as PaymentMethod["type"],
    holderName: "Captain Marvel",
    last4: "5555",
  });
  const [isPending, startTransition] = useTransition();

  const actor = useMemo(() => demoUsers.find((entry) => entry.id === actorId) ?? demoUsers[0], [actorId]);

  const activeRestaurantId = restaurantId || restaurants[0]?.id || "";

  const selectedRestaurant = useMemo(
    () => restaurants.find((entry) => entry.id === activeRestaurantId) ?? restaurants[0] ?? null,
    [activeRestaurantId, restaurants],
  );

  const activeMenuItemId =
    selectedRestaurant?.menu.some((entry) => entry.id === menuItemId) ? menuItemId : (selectedRestaurant?.menu[0]?.id ?? "");

  const selectedMenuItem = useMemo(
    () => selectedRestaurant?.menu.find((entry) => entry.id === activeMenuItemId) ?? selectedRestaurant?.menu[0] ?? null,
    [activeMenuItemId, selectedRestaurant],
  );

  const cartTotal = useMemo(
    () => session?.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) ?? 0,
    [session?.cart],
  );

  const showClientError = useCallback((error: unknown) => {
    setMessage(error instanceof Error ? error.message : "Unexpected request error.");
  }, []);

  const parseResponse = useCallback(async <T,>(response: Response, title: string, endpoint: string, method: string) => {
    const payload = (await response.json()) as ApiEnvelope<T>;

    setLogs((current) =>
      [
        {
          id: `${Date.now()}-${current.length}`,
          title,
          endpoint,
          method,
          status: response.status,
          payload,
        },
        ...current,
      ].slice(0, 12),
    );

    if (!response.ok || !payload.ok) {
      throw new Error(payload.error ?? "Request failed.");
    }

    return payload.data as T;
  }, []);

  const refreshAll = useCallback(async (nextActorId = actorId, announce = true) => {
    const [sessionData, restaurantData, orderData] = await Promise.all([
      fetch(`/api/session?actorId=${nextActorId}`, { cache: "no-store" }).then((response) =>
        parseResponse<SessionSnapshot>(response, "Load session", `/api/session?actorId=${nextActorId}`, "GET"),
      ),
      fetch(`/api/restaurants?actorId=${nextActorId}`, { cache: "no-store" }).then((response) =>
        parseResponse<Restaurant[]>(
          response,
          "Load restaurants",
          `/api/restaurants?actorId=${nextActorId}`,
          "GET",
        ),
      ),
      fetch(`/api/orders?actorId=${nextActorId}`, { cache: "no-store" }).then((response) =>
        parseResponse<Order[]>(response, "Load orders", `/api/orders?actorId=${nextActorId}`, "GET"),
      ),
    ]);

    setSession(sessionData);
    setRestaurants(restaurantData);
    setOrders(orderData);
    setRestaurantId(restaurantData[0]?.id ?? "");
    setMenuItemId(restaurantData[0]?.menu[0]?.id ?? "");

    if (announce) {
      setMessage(`Loaded ${sessionData.actor.name}'s country-scoped view successfully.`);
    }
  }, [actorId, parseResponse]);

  useEffect(() => {
    startTransition(() => {
      void refreshAll(actorId, false).catch(showClientError);
    });
  }, [actorId, refreshAll, showClientError]);

  async function addItemToCart() {
    if (!selectedRestaurant || !selectedMenuItem) {
      return;
    }

    try {
      setMessage("Adding the selected menu item to the cart.");

      await fetch("/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          actorId,
          restaurantId: selectedRestaurant.id,
          menuItemId: selectedMenuItem.id,
          quantity,
        }),
      }).then((response) => parseResponse<{ cart: CartItem[] }>(response, "Add cart item", "/api/cart/items", "POST"));

      await refreshAll();
      setMessage(`${selectedMenuItem.name} is now in ${actor.name}'s cart.`);
    } catch (error) {
      showClientError(error);
    }
  }

  async function placeOrder() {
    try {
      setMessage("Checking out the active cart.");

      await fetch("/api/orders/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ actorId }),
      }).then((response) =>
        parseResponse<{ order: Order }>(response, "Checkout cart", "/api/orders/checkout", "POST"),
      );

      await refreshAll();
      setMessage(`Order placed successfully for ${actor.name}.`);
    } catch (error) {
      showClientError(error);
    }
  }

  async function cancelExistingOrder(orderId: string) {
    try {
      setMessage(`Cancelling order ${orderId}.`);

      await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ actorId }),
      }).then((response) =>
        parseResponse<{ order: Order }>(response, "Cancel order", `/api/orders/${orderId}/cancel`, "POST"),
      );

      await refreshAll();
      setMessage(`Order ${orderId} has been cancelled.`);
    } catch (error) {
      showClientError(error);
    }
  }

  async function updatePayment() {
    try {
      setMessage(`Updating ${targetUserId}'s payment method.`);

      await fetch(`/api/users/${targetUserId}/payment-method`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          actorId,
          ...paymentForm,
        }),
      }).then((response) =>
        parseResponse<{ paymentMethod: PaymentMethod }>(
          response,
          "Update payment method",
          `/api/users/${targetUserId}/payment-method`,
          "PATCH",
        ),
      );

      await refreshAll();
      setMessage(`Payment method updated for ${demoUsers.find((entry) => entry.id === targetUserId)?.name}.`);
    } catch (error) {
      showClientError(error);
    }
  }

  const canCheckout = session?.permissions.includes("orders:checkout") ?? false;
  const canCancel = session?.permissions.includes("orders:cancel") ?? false;
  const canUpdatePayment = session?.permissions.includes("payment:update") ?? false;

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Slooze Assignment Delivery</p>
          <h1>Food ordering app with RBAC and country-based access control</h1>
          <p className="lede">
            Every action in this workspace is evaluated against the actor&apos;s role first and then restricted to
            India or America where the assignment requires relational access.
          </p>
        </div>
        <div className="hero-grid">
          <article className="metric-card">
            <span>Roles covered</span>
            <strong>Admin, Manager, Member</strong>
          </article>
          <article className="metric-card">
            <span>Countries covered</span>
            <strong>India and America</strong>
          </article>
          <article className="metric-card">
            <span>Reviewer mode</span>
            <strong>Persona switcher + API trace</strong>
          </article>
        </div>
      </section>

      <section className="persona-row">
        <div className="panel">
          <h2>Demo Personas</h2>
          <p className="muted">Switch between the six assignment users and the interface will reload their scope.</p>
          <div className="persona-list">
            {demoUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                className={user.id === actorId ? "persona-button active" : "persona-button"}
                onClick={() => setActorId(user.id)}
              >
                <span>{user.name}</span>
                <small>
                  {user.designation}
                  {user.country ? ` • ${user.country}` : ""}
                </small>
              </button>
            ))}
          </div>
        </div>
        <div className="panel">
          <h2>Current Access</h2>
          <p className="muted">{message}</p>
          <div className="badge-row">
            {(session?.permissions ?? []).map((permission) => (
              <span key={permission} className="badge">
                {permission}
              </span>
            ))}
          </div>
          <p className="muted">
            Country scope:{" "}
            <strong>{session?.countryScope === "ALL" ? "All countries" : session?.countryScope.join(", ")}</strong>
          </p>
          <p className="muted">Loading state: {isPending ? "Refreshing" : "Idle"}</p>
        </div>
      </section>

      <section className="workspace-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <h2>1. Browse restaurants</h2>
              <p className="muted">The list below is filtered on the server using the selected actor.</p>
            </div>
            <button type="button" className="ghost-button" onClick={() => void refreshAll()}>
              Reload data
            </button>
          </div>
          <div className="restaurant-grid">
            {restaurants.map((restaurant) => (
              <div
                key={restaurant.id}
                className={restaurant.id === selectedRestaurant?.id ? "restaurant-card selected" : "restaurant-card"}
              >
                <button type="button" className="restaurant-card-button" onClick={() => setRestaurantId(restaurant.id)}>
                  <strong>{restaurant.name}</strong>
                  <span>
                    {restaurant.country} • {restaurant.cuisine}
                  </span>
                </button>
                <ul className="menu-list">
                  {restaurant.menu.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setRestaurantId(restaurant.id);
                          setMenuItemId(item.id);
                        }}
                      >
                        <span>{item.name}</span>
                        <strong>{formatMoney(item.price, item.currency)}</strong>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <h2>2. Create order</h2>
          <p className="muted">Members can add food items but the backend blocks checkout and cancellation for them.</p>
          <label className="field">
            <span>Restaurant</span>
            <select
              value={activeRestaurantId}
              onChange={(event) => {
                const nextRestaurantId = event.target.value;
                const nextRestaurant = restaurants.find((entry) => entry.id === nextRestaurantId);
                setRestaurantId(nextRestaurantId);
                setMenuItemId(nextRestaurant?.menu[0]?.id ?? "");
              }}
            >
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Menu item</span>
            <select value={activeMenuItemId} onChange={(event) => setMenuItemId(event.target.value)}>
              {(selectedRestaurant?.menu ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Quantity</span>
            <input
              type="number"
              min={0}
              max={10}
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
            />
          </label>
          <button type="button" className="primary-button" onClick={() => void addItemToCart()}>
            Save item to cart
          </button>
          <div className="cart-summary">
            <h3>Cart snapshot</h3>
            {(session?.cart ?? []).length === 0 ? (
              <p className="muted">No items in the cart yet.</p>
            ) : (
              <ul className="compact-list">
                {session?.cart.map((item) => (
                  <li key={`${item.restaurantId}-${item.menuItemId}`}>
                    <span>
                      {item.name} x {item.quantity}
                    </span>
                    <strong>{formatMoney(item.unitPrice * item.quantity, item.currency)}</strong>
                  </li>
                ))}
              </ul>
            )}
            <div className="summary-footer">
              <span>Total</span>
              <strong>
                {session?.cart[0] ? formatMoney(cartTotal, session.cart[0].currency) : "No total yet"}
              </strong>
            </div>
            <div className="summary-footer">
              <span>Default payment method</span>
              <strong>
                {session?.paymentMethod.label} • {session?.paymentMethod.type} • {session?.paymentMethod.last4}
              </strong>
            </div>
            <button
              type="button"
              className="primary-button"
              disabled={!canCheckout || (session?.cart.length ?? 0) === 0}
              onClick={() => void placeOrder()}
            >
              Checkout and pay
            </button>
          </div>
        </article>

        <article className="panel">
          <h2>3. Orders</h2>
          <p className="muted">Managers see only their country. Admin sees everything.</p>
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-card-head">
                  <div>
                    <strong>{order.id}</strong>
                    <span>
                      {order.actorName} • {order.country}
                    </span>
                  </div>
                  <span className={order.status === "placed" ? "status-pill open" : "status-pill closed"}>
                    {order.status}
                  </span>
                </div>
                <ul className="compact-list">
                  {order.items.map((item) => (
                    <li key={`${order.id}-${item.menuItemId}`}>
                      <span>
                        {item.name} x {item.quantity}
                      </span>
                      <strong>{formatMoney(item.unitPrice * item.quantity, item.currency)}</strong>
                    </li>
                  ))}
                </ul>
                <div className="summary-footer">
                  <span>Payment</span>
                  <strong>
                    {order.paymentMethod.label} • {order.paymentMethod.last4}
                  </strong>
                </div>
                <div className="summary-footer">
                  <span>Total</span>
                  <strong>{formatMoney(order.total, order.currency)}</strong>
                </div>
                <button
                  type="button"
                  className="ghost-button"
                  disabled={!canCancel || order.status === "cancelled"}
                  onClick={() => void cancelExistingOrder(order.id)}
                >
                  Cancel order
                </button>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <h2>4. Admin payment controls</h2>
          <p className="muted">Only Nick Fury can modify payment methods as required by the assignment.</p>
          <label className="field">
            <span>Target user</span>
            <select
              value={targetUserId}
              onChange={(event) => {
                const nextTargetUserId = event.target.value;
                const user = demoUsers.find((entry) => entry.id === nextTargetUserId);
                setTargetUserId(nextTargetUserId);
                setPaymentForm((current) => ({
                  ...current,
                  holderName: user?.name ?? current.holderName,
                }));
              }}
            >
              {demoUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Label</span>
            <input
              type="text"
              value={paymentForm.label}
              onChange={(event) => setPaymentForm((current) => ({ ...current, label: event.target.value }))}
            />
          </label>
          <label className="field">
            <span>Type</span>
            <select
              value={paymentForm.type}
              onChange={(event) =>
                setPaymentForm((current) => ({
                  ...current,
                  type: event.target.value as PaymentMethod["type"],
                }))
              }
            >
              {paymentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Card holder</span>
            <input
              type="text"
              value={paymentForm.holderName}
              onChange={(event) => setPaymentForm((current) => ({ ...current, holderName: event.target.value }))}
            />
          </label>
          <label className="field">
            <span>Last 4 digits</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={paymentForm.last4}
              onChange={(event) => setPaymentForm((current) => ({ ...current, last4: event.target.value }))}
            />
          </label>
          <button
            type="button"
            className="primary-button"
            disabled={!canUpdatePayment}
            onClick={() => void updatePayment()}
          >
            Update payment method
          </button>
        </article>

        <article className="panel api-panel">
          <h2>5. API trace</h2>
          <p className="muted">Every UI action records the underlying endpoint for quick reviewer verification.</p>
          <div className="api-log">
            {logs.length === 0 ? (
              <p className="muted">Requests will appear here as you interact with the app.</p>
            ) : (
              logs.map((log) => (
                <article key={log.id} className="log-entry">
                  <div className="order-card-head">
                    <div>
                      <strong>{log.title}</strong>
                      <span>
                        {log.method} {log.endpoint}
                      </span>
                    </div>
                    <span className={log.status < 400 ? "status-pill open" : "status-pill closed"}>{log.status}</span>
                  </div>
                  <pre>{JSON.stringify(log.payload, null, 2)}</pre>
                </article>
              ))
            )}
          </div>
        </article>
      </section>
    </main>
  );
}
