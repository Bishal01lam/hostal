import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const hostId = searchParams.get("hostId");

    if (!hostId) {
      return NextResponse.json(
        { error: "Host ID is required" },
        { status: 400 }
      );
    }

    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    console.log("Testing profile fetch for ID:", hostId);

    // Test direct profile fetch
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", hostId)
      .single();

    console.log("Direct profile fetch result:", { profile, profileError });

    // Test property with profile fetch
    const { data: property, error: propertyError } = await supabase
      .from("properties")
      .select(
        `
        *,
        profiles (*)
      `
      )
      .eq("id", "828b536f-d056-427d-9892-aa04c9175fed")
      .single();

    console.log("Property with profile fetch result:", {
      property,
      propertyError,
    });

    return NextResponse.json({
      success: true,
      directProfile: { profile, profileError },
      propertyWithProfile: { property, propertyError },
    });
  } catch (error) {
    console.error("Test profile error:", error);
    return NextResponse.json(
      { error: "Test failed", details: error },
      { status: 500 }
    );
  }
}
