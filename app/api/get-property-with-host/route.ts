import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("propertyId");

    if (!propertyId) {
      return NextResponse.json(
        { error: "Property ID is required" },
        { status: 400 }
      );
    }

    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    console.log("Fetching property with host:", propertyId);

    // Try different query approaches
    const queries = [
      // Query 1: Using foreign key relationship
      supabase
        .from("properties")
        .select(
          `
          *,
          profiles!properties_host_id_fkey (*)
        `
        )
        .eq("id", propertyId)
        .single(),

      // Query 2: Using simple join
      supabase
        .from("properties")
        .select(
          `
          *,
          profiles (*)
        `
        )
        .eq("id", propertyId)
        .single(),

      // Query 3: Manual join
      supabase.from("properties").select("*").eq("id", propertyId).single(),
    ];

    const results = await Promise.all(
      queries.map(async (query, index) => {
        try {
          const result = await query;
          return {
            query: index + 1,
            success: true,
            data: result.data,
            error: result.error,
          };
        } catch (error) {
          return { query: index + 1, success: false, error };
        }
      })
    );

    console.log("Query results:", results);

    // If any query succeeded, return the first successful result
    const successfulResult = results.find((r) => r.success && r.data);

    if (successfulResult) {
      return NextResponse.json({
        success: true,
        data: successfulResult.data,
        method: `Query ${successfulResult.query}`,
      });
    }

    return NextResponse.json({
      success: false,
      error: "All queries failed",
      results,
    });
  } catch (error) {
    console.error("Get property with host error:", error);
    return NextResponse.json(
      { error: "Failed to get property", details: error },
      { status: 500 }
    );
  }
}
