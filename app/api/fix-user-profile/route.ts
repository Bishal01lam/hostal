import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    // Get the current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    console.log("Fixing profile for user:", user.id, user.email);

    // Check if profile exists
    const { data: existingProfile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError && profileError.code !== "PGRST116") {
      console.error("Error checking profile:", profileError);
      return NextResponse.json(
        { error: profileError.message },
        { status: 500 }
      );
    }

    let profileData;

    if (existingProfile) {
      // Update existing profile
      const { data, error } = await supabase
        .from("profiles")
        .update({
          email: user.email,
          full_name:
            user.user_metadata?.full_name ||
            user.email?.split("@")[0] ||
            "User",
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)
        .select()
        .single();

      if (error) {
        console.error("Error updating profile:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      profileData = data;
      console.log("Profile updated:", profileData);
    } else {
      // Create new profile
      const { data, error } = await supabase
        .from("profiles")
        .insert({
          id: user.id,
          email: user.email,
          full_name:
            user.user_metadata?.full_name ||
            user.email?.split("@")[0] ||
            "User",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error("Error creating profile:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      profileData = data;
      console.log("Profile created:", profileData);
    }

    // Also check and fix any conversations where this user is a participant
    const { data: conversations, error: convError } = await supabase
      .from("conversations")
      .select(
        `
        *,
        participant1:profiles!conversations_participant1_id_fkey (id, email, full_name),
        participant2:profiles!conversations_participant2_id_fkey (id, email, full_name)
      `
      )
      .or(`participant1_id.eq.${user.id},participant2_id.eq.${user.id}`);

    if (convError) {
      console.error("Error fetching conversations:", convError);
    } else {
      console.log("User conversations:", conversations);
    }

    return NextResponse.json({
      success: true,
      profile: profileData,
      conversations: conversations || [],
    });
  } catch (error) {
    console.error("Error in fix user profile API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
