"use client";

import { useAuth } from "@/hooks/use-auth";
import { BookingManagement } from "@/components/booking-management";
import { MyBookings } from "@/components/my-bookings";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function BookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/?redirect=/dashboard/bookings");
    }
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Bookings</h1>

      {/* Show different content based on user role */}
      {/* We'll determine the role by checking if user has properties */}
      <BookingManagement />
    </div>
  );
}
