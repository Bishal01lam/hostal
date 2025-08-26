"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function TestHostPage() {
  const { user, isHost, refreshHostStatus } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        return;
      }

      setProfile(data);
      console.log("Profile data:", data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const fetchProperties = async () => {
    if (!user) return;

    try {
      console.log("Fetching properties for user:", user.id);

      // First, get properties where user is host
      const { data: hostProperties, error: hostError } = await supabase
        .from("properties")
        .select(
          `
          *,
          profiles!properties_host_id_fkey (
            id,
            full_name,
            avatar_url
          )
        `
        )
        .eq("host_id", user.id);

      if (hostError) {
        console.error("Error fetching host properties:", hostError);
        return;
      }

      console.log("Host properties:", hostProperties);
      setProperties(hostProperties || []);

      // Also test a direct profile fetch
      if (hostProperties && hostProperties.length > 0) {
        const firstProperty = hostProperties[0];
        console.log("First property host_id:", firstProperty.host_id);

        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", firstProperty.host_id)
          .single();

        console.log("Direct profile fetch:", profileData, profileError);
      }

      // Test the specific property from the error
      const testPropertyId = "828b536f-d056-427d-9892-aa04c9175fed";
      const testHostId = "a715278b-7315-46be-9c7c-f3a9648c9948";

      console.log("Testing specific property:", testPropertyId);
      console.log("Testing specific host ID:", testHostId);

      // Check if the host profile exists
      const { data: testHostProfile, error: testHostError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", testHostId)
        .single();

      console.log("Test host profile exists:", testHostProfile, testHostError);

      // Test the property with the specific host
      const { data: testProperty, error: testPropertyError } = await supabase
        .from("properties")
        .select(
          `
          *,
          profiles!properties_host_id_fkey (
            id,
            full_name,
            avatar_url
          )
        `
        )
        .eq("id", testPropertyId)
        .single();

      console.log("Test property with host:", testProperty, testPropertyError);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const toggleHostStatus = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const newIsHost = !isHost;
      console.log("Switching to:", newIsHost ? "Host" : "Searcher");

      const { error } = await supabase
        .from("profiles")
        .update({ is_host: newIsHost })
        .eq("id", user.id);

      if (error) {
        console.error("Error updating profile:", error);
        return;
      }

      console.log("Profile updated successfully");
      await refreshHostStatus();
      await fetchProfile();
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchProperties();
  }, [user]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Host Status Test</h1>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Current Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <strong>User ID:</strong> {user?.id || "Not logged in"}
            </div>
            <div>
              <strong>Email:</strong> {user?.email || "Not logged in"}
            </div>
            <div>
              <strong>Auth Hook isHost:</strong>{" "}
              <Badge variant={isHost ? "default" : "secondary"}>
                {isHost ? "Host" : "Searcher"}
              </Badge>
            </div>
            <div>
              <strong>Database is_host:</strong>{" "}
              <Badge variant={profile?.is_host ? "default" : "secondary"}>
                {profile?.is_host ? "Host" : "Searcher"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={toggleHostStatus}
              disabled={loading || !user}
              className="w-full"
            >
              {loading
                ? "Updating..."
                : `Switch to ${isHost ? "Searcher" : "Host"}`}
            </Button>

            <Button onClick={fetchProfile} variant="outline" className="w-full">
              Refresh Profile Data
            </Button>

            <Button
              onClick={fetchProperties}
              variant="outline"
              className="w-full"
            >
              Fetch Properties
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Properties (as Host)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {properties.length === 0 ? (
                <p className="text-muted-foreground">No properties found</p>
              ) : (
                properties.map((property) => (
                  <div key={property.id} className="border p-4 rounded">
                    <h4 className="font-semibold">{property.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      Host ID: {property.host_id}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Host Profile: {property.profiles ? "Found" : "Not found"}
                    </p>
                    {property.profiles && (
                      <p className="text-sm text-muted-foreground">
                        Host Name: {property.profiles.full_name}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded text-sm overflow-auto">
              {JSON.stringify(profile, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
