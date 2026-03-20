import { NextResponse } from "next/server";
import { AccessError, ValidationError } from "@/lib/access";

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof AccessError || error instanceof ValidationError) {
    return NextResponse.json(
      {
        ok: false,
        error: error.message,
      },
      { status: error.statusCode },
    );
  }

  console.error(error);

  return NextResponse.json(
    {
      ok: false,
      error: "Something went wrong while processing the request.",
    },
    { status: 500 },
  );
}
