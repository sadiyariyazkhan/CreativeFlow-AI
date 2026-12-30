
import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const { loginId, password } = await request.json();

    const expectedId = process.env.DEMO_LOGIN_ID;
    const expectedPassword = process.env.DEMO_PASSWORD;
    const secret = process.env.DEMO_SESSION_SECRET;

    if (!expectedId || !expectedPassword || !secret) {
      return NextResponse.json(
        { error: "Login is not configured." },
        { status: 500 }
      );
    }

    if (loginId !== expectedId || password !== expectedPassword) {
      return NextResponse.json(
        { error: "Incorrect login ID or password." },
        { status: 401 }
      );
    }

    const expires = Date.now() + 24 * 60 * 60 * 1000;
    const value = `demo:${expires}`;
    const signature = createHmac("sha256", secret)
      .update(value)
      .digest("hex");

    const response = NextResponse.json({ success: true });

    response.cookies.set(
      "creativeflow_demo",
      `${value}:${signature}`,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      }
    );

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login." },
      { status: 400 }
    );
  }
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get("creativeflow_demo")?.value;
  const secret = process.env.DEMO_SESSION_SECRET;

  if (!token || !secret) {
    return NextResponse.json({ authenticated: false });
  }

  const parts = token.split(":");

  if (parts.length !== 3 || parts[0] !== "demo") {
    return NextResponse.json({ authenticated: false });
  }

  const expires = Number(parts[1]);

  if (!Number.isFinite(expires) || expires < Date.now()) {
    return NextResponse.json({ authenticated: false });
  }

  const expectedSignature = createHmac("sha256", secret)
    .update(`demo:${expires}`)
    .digest("hex");

  if (parts[2] !== expectedSignature) {
    return NextResponse.json({ authenticated: false });
  }

  return NextResponse.json({ authenticated: true });
}
