import { Lexend_400Regular, Lexend_600SemiBold, useFonts } from '@expo-google-fonts/lexend';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Loading } from '../components/ui';
import { AuthProvider, useAuth } from '../lib/auth';

const PUBLIC = ['login', 'register', 'forgot'];

function Gate() {
  const { user, loading } = useAuth();
  const [fontsLoaded] = useFonts({ Lexend_400Regular, Lexend_600SemiBold });
  const segments = useSegments();
  const router = useRouter();
  const ready = fontsLoaded && !loading;
  const first = segments[0];
  const isPublic = !first || PUBLIC.includes(first);

  useEffect(() => {
    if (!ready) return;
    if (!user && !isPublic) router.replace('/');
    if (user && isPublic) router.replace('/home');
  }, [ready, user, isPublic, router]);

  if (!ready) return <Loading />;

  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
