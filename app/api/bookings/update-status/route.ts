import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookingId, status, message } = await request.json();

    if (!bookingId || !status) {
      return NextResponse.json(
        { error: "Missing bookingId or status" },
        { status: 400 }
      );
    }

    // Validate status
    if (!["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Get the booking to verify the user is the host
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", bookingId)
      .single();

    if (bookingError || !booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Verify the current user is the host of this booking
    if (booking.host_id !== user.id) {
      return NextResponse.json(
        { error: "Unauthorized - not the host" },
        { status: 403 }
      );
    }

    // Update the booking status
    const { data: updatedBooking, error: updateError } = await supabase
      .from("bookings")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating booking:", updateError);
      return NextResponse.json(
        { error: "Failed to update booking" },
        { status: 500 }
      );
    }

    // Send a message to the tenant about the status change
    if (booking.conversation_id) {
      const statusMessage =
        status === "approved"
          ? "Your booking request has been approved! 🎉"
          : status === "rejected"
          ? "Your booking request has been rejected."
          : "Your booking request is being reviewed.";

      const { error: messageError } = await supabase.from("messages").insert({
        conversation_id: booking.conversation_id,
        sender_id: user.id,
        content: message || statusMessage,
        metadata: {
          type: "booking_status_update",
          booking_id: bookingId,
          status: status,
          is_host: true,
        },
      });

      if (messageError) {
        console.error("Error sending status message:", messageError);
        // Don't fail the whole request if message sending fails
      }
    }

    return NextResponse.json({
      success: true,
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Error updating booking status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
