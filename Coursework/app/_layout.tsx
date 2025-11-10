import React, { useEffect } from "react";
import { Slot } from "expo-router";
import { useRouter, useSegments } from "expo-router";
import { useAuth } from "@/hooks/useAuth";
import { initDb } from "@/db/sqlite";

export default function RootLayout() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments.length > 0 && segments[0] === "(auth)";

    if (!user) {
      if (!inAuthGroup) {
        router.replace("/(auth)/Login");
      }
    } else {
      if (inAuthGroup) {
        router.replace("/");
      }
    }
  }, [user, loading, segments.join("/")]);

  useEffect(() => {
    (async () => {
      try {
        await initDb();
        console.log("✅ SQLite database initialized!");
      } catch (err) {
        console.error("❌ Failed to initialize database:", err);
      }
    })();
  }, []);

  if (loading) return null;

  return <Slot />;
}
