import type { PaymentMethod, Restaurant, User } from "@/lib/types";

export const demoUsers: User[] = [
  {
    id: "nick-fury",
    name: "Nick Fury",
    role: "admin",
    designation: "Admin",
  },
  {
    id: "captain-marvel",
    name: "Captain Marvel",
    role: "manager",
    designation: "Manager - India",
    country: "India",
  },
  {
    id: "captain-america",
    name: "Captain America",
    role: "manager",
    designation: "Manager - America",
    country: "America",
  },
  {
    id: "thanos",
    name: "Thanos",
    role: "member",
    designation: "Team Member - India",
    country: "India",
  },
  {
    id: "thor",
    name: "Thor",
    role: "member",
    designation: "Team Member - India",
    country: "India",
  },
  {
    id: "travis",
    name: "Travis",
    role: "member",
    designation: "Team Member - America",
    country: "America",
  },
];

export const restaurants: Restaurant[] = [
  {
    id: "india-spice-route",
    name: "Spice Route Kitchen",
    cuisine: "North Indian",
    country: "India",
    menu: [
      { id: "paneer-tikka-bowl", name: "Paneer Tikka Bowl", price: 280, currency: "INR" },
      { id: "dal-makhani-thali", name: "Dal Makhani Thali", price: 320, currency: "INR" },
      { id: "masala-chaas", name: "Masala Chaas", price: 80, currency: "INR" },
    ],
  },
  {
    id: "india-coastal-table",
    name: "Coastal Table",
    cuisine: "South Indian",
    country: "India",
    menu: [
      { id: "ghee-roast-dosa", name: "Ghee Roast Dosa", price: 210, currency: "INR" },
      { id: "veg-meals", name: "Vegetarian Meals", price: 260, currency: "INR" },
      { id: "filter-coffee", name: "Filter Coffee", price: 70, currency: "INR" },
    ],
  },
  {
    id: "america-smokehouse",
    name: "Liberty Smokehouse",
    cuisine: "American Grill",
    country: "America",
    menu: [
      { id: "bbq-burger", name: "BBQ Burger", price: 14, currency: "USD" },
      { id: "mac-cheese", name: "Baked Mac and Cheese", price: 11, currency: "USD" },
      { id: "house-lemonade", name: "House Lemonade", price: 4, currency: "USD" },
    ],
  },
  {
    id: "america-green-harbor",
    name: "Green Harbor Cafe",
    cuisine: "Fresh Plates",
    country: "America",
    menu: [
      { id: "grain-bowl", name: "Harvest Grain Bowl", price: 13, currency: "USD" },
      { id: "turkey-club", name: "Turkey Club Sandwich", price: 12, currency: "USD" },
      { id: "cold-brew", name: "Cold Brew", price: 5, currency: "USD" },
    ],
  },
];

export const defaultPaymentMethods: Record<string, PaymentMethod> = {
  "nick-fury": {
    label: "Operations Visa",
    type: "Visa",
    holderName: "Nick Fury",
    last4: "4401",
  },
  "captain-marvel": {
    label: "India Team Corporate",
    type: "Visa",
    holderName: "Captain Marvel",
    last4: "2145",
  },
  "captain-america": {
    label: "US Team Corporate",
    type: "Mastercard",
    holderName: "Captain America",
    last4: "7812",
  },
  thanos: {
    label: "Personal UPI",
    type: "UPI",
    holderName: "Thanos",
    last4: "9910",
  },
  thor: {
    label: "Personal Visa",
    type: "Visa",
    holderName: "Thor",
    last4: "4427",
  },
  travis: {
    label: "Travel Mastercard",
    type: "Mastercard",
    holderName: "Travis",
    last4: "1189",
  },
};

export function getUserById(userId: string) {
  return demoUsers.find((user) => user.id === userId);
}

export function getRestaurantById(restaurantId: string) {
  return restaurants.find((restaurant) => restaurant.id === restaurantId);
}
