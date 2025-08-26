import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const redirect = requestUrl.searchParams.get("redirect");

  if (code) {
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        console.error("Auth callback error:", error);
        const errorUrl = new URL("/", requestUrl.origin);
        errorUrl.searchParams.set(
          "error",
          "Authentication failed. Please try again."
        );
        return NextResponse.redirect(errorUrl);
      }

      if (!data.user) {
        const errorUrl = new URL("/", requestUrl.origin);
        errorUrl.searchParams.set(
          "error",
          "No user data found. Please try signing up again."
        );
        return NextResponse.redirect(errorUrl);
      }

      // Check if user email is confirmed
      if (!data.user.email_confirmed_at) {
        console.log("User email not confirmed:", data.user.email);
        const errorUrl = new URL("/", requestUrl.origin);
        errorUrl.searchParams.set(
          "error",
          "Please confirm your email address before signing in."
        );
        return NextResponse.redirect(errorUrl);
      }

      console.log("User email confirmed:", data.user.email);

      // Ensure profile exists after email confirmation
      const { data: existingProfile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Error checking profile:", profileError);
      }

      if (!existingProfile) {
        console.log("Creating profile for user:", data.user.id);
        // Create profile if it doesn't exist
        const { error: insertError } = await supabase.from("profiles").insert({
          id: data.user.id,
          email: data.user.email!,
          full_name: data.user.user_metadata?.full_name || null,
          is_host: data.user.user_metadata?.is_host || false,
        });

        if (insertError) {
          console.error("Error creating profile:", insertError);
        }
      }

      // Get user profile to determine redirect
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      // If there's a redirect parameter, use it
      if (redirect) {
        return NextResponse.redirect(new URL(redirect, requestUrl.origin));
      }

      // Otherwise, redirect based on user type
      if (profile?.is_host) {
        return NextResponse.redirect(new URL("/dashboard", requestUrl.origin));
      } else {
        return NextResponse.redirect(new URL("/search", requestUrl.origin));
      }
    } catch (error) {
      console.error("Unexpected error in auth callback:", error);
      const errorUrl = new URL("/", requestUrl.origin);
      errorUrl.searchParams.set(
        "error",
        "An unexpected error occurred. Please try again."
      );
      return NextResponse.redirect(errorUrl);
    }
  }

  // Default redirect to home
  return NextResponse.redirect(requestUrl.origin);
}
