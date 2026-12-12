import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite'; // <-- Добавьте импорт
import { ThemeProvider, useTheme } from '../context/ThemeContext';

function RootLayoutInner() {
  const { colorScheme } = useTheme();
  const isDark = colorScheme === 'dark';

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SQLiteProvider
      databaseName="vinet.db"
      options={{
        libSQLOptions: {
          url: 'libsql://vinet-works-freckdance.aws-us-east-1.turso.io', // <-- Ваш URL
          authToken: 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTcxMDM4NDAsImlkIjoiMDFhMjZiYmItNjkwMS03Y2QxLWI5NTItZjY4ZmFkOTAzYjQ4Iiwia2lkIjoiNEtadENGSXozVjFHbGdLdnhIcFA0Q25yOWhDbmZZck10YWZuN25kZ3NBRSIsInJpZCI6ImM2MjkwODUwLTFiOTktNDg5ZC1iNTk5LTQxODEwZjQxMWFmZiJ9.AhYvKXmN9FOwXZITmiwKU128FMPl3qdevLMnGYEvGo6ngWuiIbvqNJS-QoZ3a-lWg6ywXbSgLio0Xhhn4y7wDA', // <-- Вставьте токен сюда
        },
      }}
    >
      <ThemeProvider>
        <RootLayoutInner />
      </ThemeProvider>
    </SQLiteProvider>
  );
}