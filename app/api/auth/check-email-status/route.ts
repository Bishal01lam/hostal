import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    // Check if user exists and get their status
    const {
      data: { users },
      error: userError,
    } = await supabase.auth.admin.listUsers();

    if (userError) {
      return NextResponse.json(
        { error: "Failed to check user status" },
        { status: 500 }
      );
    }

    const user = users?.find((u) => u.email === email);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      emailConfirmed: !!user.email_confirmed_at,
      userId: user.id,
    });
  } catch (error) {
    console.error("Error checking email status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
