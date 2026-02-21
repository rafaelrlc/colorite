import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: '#000000',
          },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="welcome" />
        <Stack.Screen name="index" />
        <Stack.Screen name="result" />
        <Stack.Screen name="history" />
        <Stack.Screen 
          name="past-game" 
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </>
  );
}
