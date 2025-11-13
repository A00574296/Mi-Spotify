// App.tsx
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import React from "react";
import SongModel from "./app/models/SongModel";
import AlbumGrid from "./app/view/AlbumGrid";
import NowPlaying from "./app/view/NowPlaying";
let Sentry: any = null;
// Initialize Sentry only on native platforms at runtime. Avoid static import so
// web bundling doesn't attempt to include Sentry packages.
try {
  // Use require so bundlers don't statically include @sentry/react-native for web.
  // If Platform is web, skip Sentry.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Platform } = require("react-native");
  if (Platform && Platform.OS !== "web") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      Sentry = require("@sentry/react-native");
      Sentry.init({
        dsn: "https://6059cf3d7131eed515baf69439161781@o4510354024169472.ingest.us.sentry.io/4510355642122240",
        sendDefaultPii: true,
        enableLogs: true,
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1,
        integrations: [Sentry.mobileReplayIntegration && Sentry.mobileReplayIntegration(), Sentry.feedbackIntegration && Sentry.feedbackIntegration()].filter(Boolean),
      });
    } catch (e) {
      // If Sentry is not installed or init fails, log and continue without crashing.
      // Avoid throwing so the app can run for delivery.
      // eslint-disable-next-line no-console
      console.warn("[sentry] init failed, continuing without Sentry:", e);
      Sentry = null;
    }
  } else {
    // eslint-disable-next-line no-console
    console.info("[sentry] running on web — Sentry disabled");
  }
} catch (e) {
  // If require('react-native') fails for some reason, don't break the app.
  // eslint-disable-next-line no-console
  console.warn("[sentry] platform detection failed:", e);
  Sentry = null;
}

const Stack = createStackNavigator();

function AppComponent() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Albums"
          component={AlbumGrid}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="NowPlaying">
          {() => (<NowPlaying song={SongModel[0]} />) as any}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default (Sentry && Sentry.wrap) ? Sentry.wrap(AppComponent) : AppComponent;