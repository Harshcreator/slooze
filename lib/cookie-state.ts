import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { decodeState, encodeState } from "@/lib/store";
import type { AppState } from "@/lib/types";

const COOKIE_NAME = "slooze-state";

export async function readAppState() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  return decodeState(raw);
}

export function withState(response: NextResponse, state: AppState) {
  response.cookies.set(COOKIE_NAME, encodeState(state), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
