"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { formatPrice } from "@/lib/utils";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";
import { ErrorBoundary } from "@/components/error-boundary";
import { BookingManagement } from "@/components/booking-management";
import { MyBookings } from "@/components/my-bookings";

interface Listing {
  id: string;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  price_per_month: number;
  bedrooms: number;
  bathrooms: number;
  max_occupants: number;
  images: string[];
  created_at: string;
  host_id: string;
  status: "available" | "sold" | "pending";
}

interface Inquiry {
  id: string;
  property: Listing;
  user: {
    id: string;
    full_name: string;
    email: string;
  };
  message: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isHost, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [listings, setListings] = useState<Listing[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        setLoading(false); // Ensure loading is reset
        router.push("/?redirect=/dashboard");
        return;
      }
      setListings([]); // Reset listings on user change
      setInquiries([]); // Reset inquiries on user change
      fetchData();
    }
  }, [user?.id, authLoading, router]);

  const fetchData = async () => {
    if (!user?.id) {
      setLoading(false); // Ensure loading is reset
      return;
    }

    // Add timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.warn("Dashboard data fetch timeout - forcing loading to false");
      setLoading(false);
    }, 10000); // 10 second timeout

    try {
      setLoading(true);
      console.log(
        "Fetching dashboard data for user:",
        user.id,
        "isHost:",
        isHost
      );

      if (isHost) {
        // Fetch listings
        const { data: listingsData, error: listingsError } = await supabase
          .from("properties")
          .select("*")
          .eq("host_id", user.id)
          .order("created_at", { ascending: false });

        if (listingsError) {
          console.error("Error fetching listings:", listingsError);
          throw listingsError;
        }
        console.log("Fetched listings:", listingsData?.length || 0);
        setListings(listingsData || []);

        // Fetch inquiries for host
        const { data: inquiriesData, error: inquiriesError } = await supabase
          .from("inquiries")
          .select(
            `
            *,
            property:properties (*),
            user:profiles!inquiries_sender_id_fkey (id, full_name, email)
          `
          )
          .eq("recipient_id", user.id)
          .order("created_at", { ascending: false });

        if (inquiriesError) {
          console.error("Error fetching inquiries:", inquiriesError);
          throw inquiriesError;
        }
        console.log("Fetched inquiries:", inquiriesData?.length || 0);
        setInquiries(inquiriesData || []);
      } else {
        // Fetch user's inquiries
        const { data: inquiriesData, error: inquiriesError } = await supabase
          .from("inquiries")
          .select(
            `
            *,
            property:properties (*),
            user:profiles!inquiries_sender_id_fkey (id, full_name, email)
          `
          )
          .eq("sender_id", user.id)
          .order("created_at", { ascending: false });

        if (inquiriesError) {
          console.error("Error fetching inquiries:", inquiriesError);
          throw inquiriesError;
        }
        console.log("Fetched inquiries:", inquiriesData?.length || 0);
        setInquiries(inquiriesData || []);
      }
    } catch (error: any) {
      console.error("Error in fetchData:", error);
      setListings([]); // Reset listings on error
      setInquiries([]); // Reset inquiries on error
      toast({
        title: "Error",
        description: "Failed to load dashboard data.",
        variant: "destructive",
      });
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
      console.log("Dashboard data fetch completed");
    }
  };

  const fetchListings = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("host_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching listings:", error);
        setListings([]);
        return;
      }

      // Transform data to ensure all required fields exist
      const transformedListings = (data || []).map((listing: any) => ({
        ...listing,
        status: listing.status || "available", // Provide default status
        title: listing.title || "Untitled Property",
        address: listing.address || "No address provided",
        price_per_month: listing.price_per_month || 0,
        bedrooms: listing.bedrooms || 1,
        bathrooms: listing.bathrooms || 1,
        max_occupants: listing.max_occupants || 1,
      }));

      setListings(transformedListings);
    } catch (error) {
      console.error("Error fetching listings:", error);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

        {isHost ? (
          <>
            <AnalyticsDashboard />

            <div className="mt-8">
              <h2 className="text-2xl font-bold mb-4">Recent Inquiries</h2>
              {inquiries.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    No inquiries yet. They will appear here when users contact
                    you about your properties.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.slice(0, 3).map((inquiry) => (
                    <Card key={inquiry.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>{inquiry.property.title}</span>
                          <Badge
                            variant={
                              inquiry.status === "pending"
                                ? "secondary"
                                : inquiry.status === "accepted"
                                ? "default"
                                : "destructive"
                            }
                          >
                            {inquiry.status}
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <p className="text-sm font-medium">From:</p>
                            <p className="text-sm text-muted-foreground">
                              {inquiry.user.full_name} ({inquiry.user.email})
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Message:</p>
                            <p className="text-sm text-muted-foreground">
                              {inquiry.message}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-8">
              <BookingManagement />
            </div>
          </>
        ) : (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold mb-4">My Inquiries</h2>
              {inquiries.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    No inquiries yet. Start messaging hosts about properties
                    you're interested in.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inquiry) => (
                    <Card key={inquiry.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>{inquiry.property.title}</span>
                          <Badge
                            variant={
                              inquiry.status === "pending"
                                ? "secondary"
                                : inquiry.status === "accepted"
                                ? "default"
                                : "destructive"
                            }
                          >
                            {inquiry.status}
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <p className="text-sm font-medium">Message:</p>
                            <p className="text-sm text-muted-foreground">
                              {inquiry.message}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Status:</p>
                            <p className="text-sm text-muted-foreground">
                              {inquiry.status.charAt(0).toUpperCase() +
                                inquiry.status.slice(1)}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div>
              <MyBookings />
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
