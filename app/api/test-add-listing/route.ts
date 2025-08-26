import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    // Get the current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 }
      );
    }

    // Test data for creating a listing
    const testListing = {
      host_id: user.id,
      title: "Test Property",
      description: "This is a test property listing",
      price_per_month: 50000,
      address: "Test Address",
      city: "Kathmandu",
      state: "Bagmati",
      country: "Nepal",
      bedrooms: 2,
      bathrooms: 1,
      max_occupants: 4,
      property_type: "apartment",
      amenities: ["WiFi", "Kitchen"],
      images: [],
      is_furnished: true,
      is_pet_friendly: false,
      is_smoking_allowed: false,
      minimum_stay_months: 1,
      is_available: true,
    };

    // Try to insert the test listing
    const { data: property, error: insertError } = await supabase
      .from("properties")
      .insert(testListing)
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return NextResponse.json(
        {
          error: "Failed to create test listing",
          details: insertError,
        },
        { status: 500 }
      );
    }

    // Clean up - delete the test listing
    const { error: deleteError } = await supabase
      .from("properties")
      .delete()
      .eq("id", property.id);

    if (deleteError) {
      console.error("Delete error:", deleteError);
    }

    return NextResponse.json({
      success: true,
      message: "Add listing functionality is working correctly",
      testProperty: property,
    });
  } catch (error) {
    console.error("Test add listing error:", error);
    return NextResponse.json(
      {
        error: "Test failed",
        details: error,
      },
      { status: 500 }
    );
  }
}
