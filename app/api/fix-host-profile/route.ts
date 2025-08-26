import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { hostId } = await request.json();

    if (!hostId) {
      return NextResponse.json(
        { error: "Host ID is required" },
        { status: 400 }
      );
    }

    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    console.log("Checking for profile with ID:", hostId);

    // Check if profile exists
    const { data: existingProfile, error: checkError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", hostId)
      .single();

    console.log("Check result:", { existingProfile, checkError });

    // If profile exists, return it
    if (existingProfile) {
      console.log("Profile already exists:", existingProfile);
      return NextResponse.json({
        success: true,
        message: "Profile already exists",
        profile: existingProfile,
      });
    }

    // If error is not "not found", return error
    if (checkError && checkError.code !== "PGRST116") {
      console.error("Error checking profile:", checkError);
      return NextResponse.json(
        { error: "Failed to check profile", details: checkError },
        { status: 500 }
      );
    }

    // Profile doesn't exist, create it
    console.log("Profile not found, creating new profile...");

    const { data: newProfile, error: createError } = await supabase
      .from("profiles")
      .insert({
        id: hostId,
        email: `host-${hostId.slice(0, 8)}@example.com`,
        full_name: "Property Host",
        is_host: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (createError) {
      console.error("Error creating profile:", createError);
      return NextResponse.json(
        {
          error: "Failed to create profile",
          details: createError,
        },
        { status: 500 }
      );
    }

    console.log("Profile created successfully:", newProfile);

    return NextResponse.json({
      success: true,
      message: "Profile created successfully",
      profile: newProfile,
    });
  } catch (error) {
    console.error("Fix host profile error:", error);
    return NextResponse.json(
      {
        error: "Failed to fix host profile",
        details: error,
      },
      { status: 500 }
    );
  }
}
