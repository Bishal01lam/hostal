import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    // Get the request body
    const body = await request.json();
    const { conversation_id, sender_id, tour_id } = body;

    console.log("Testing call message insertion:", {
      conversation_id,
      sender_id,
      tour_id,
    });

    // First, check if the metadata column exists
    const { data: tableInfo, error: tableError } = await supabase
      .from("messages")
      .select("metadata")
      .limit(1);

    if (tableError) {
      console.error("Error checking table structure:", tableError);
      return NextResponse.json(
        {
          error: "Table structure error",
          details: tableError,
        },
        { status: 500 }
      );
    }

    console.log("Table structure check passed");

    // Insert a test call message
    const { data, error } = await supabase
      .from("messages")
      .insert({
        conversation_id,
        sender_id,
        content: "Test call message",
        metadata: {
          tour_id,
          type: "call_initiated",
          message_type: "call_initiated",
          is_host: true,
          timestamp: new Date().toISOString(),
        },
      })
      .select();

    if (error) {
      console.error("Error inserting test call message:", error);
      return NextResponse.json(
        {
          error: error.message,
          details: error,
          code: error.code,
        },
        { status: 500 }
      );
    }

    console.log("Test call message inserted successfully:", data);

    // Also check if we can read the message back
    const { data: readData, error: readError } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversation_id)
      .order("created_at", { ascending: false })
      .limit(5);

    if (readError) {
      console.error("Error reading messages:", readError);
    } else {
      console.log("Recent messages in conversation:", readData);
    }

    // Test real-time subscription by checking if the message appears
    const { data: realtimeData, error: realtimeError } = await supabase
      .from("messages")
      .select("*")
      .eq("id", data[0].id)
      .single();

    if (realtimeError) {
      console.error("Error reading message via real-time:", realtimeError);
    } else {
      console.log("Message readable via real-time:", realtimeData);
    }

    return NextResponse.json({
      success: true,
      inserted: data,
      recent_messages: readData,
      realtime_message: realtimeData,
    });
  } catch (error) {
    console.error("Error in test call message API:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error },
      { status: 500 }
    );
  }
}
