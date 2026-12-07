import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { F, GradientScreen, Pill, Sheet, Subtitle, TextLink, Title, C } from '../components/ui';
import { useAuth } from '../lib/auth';

export default function Home() {
  const router = useRouter();
  const { user, isAdmin, signOut } = useAuth();
  return (
    <GradientScreen>
      <View style={styles.top}>
        <Title size={22}>Bem vindo ao AgroGuia</Title>
        <Subtitle>
          Aqui você pode consultar as melhores informações e passos a passos para cultivar suas
          hortaliças de maneira orgânica
        </Subtitle>
      </View>
      <View style={styles.pills}>
        <Pill icon="🥬" label="Consulte as informações desejadas" onPress={() => router.push('/library')} />
        <Pill icon="🧑‍🌾" label="Tire suas dúvidas com outros membros" onPress={() => router.push('/forum')} />
        {isAdmin && (
          <Pill icon="📝" label="Cadastrar informações" onPress={() => router.push('/admin/plant-form')} />
        )}
      </View>
      <View style={styles.spacer} />
      <Sheet style={styles.sheet}>
        <Text style={styles.welcome}>BEM VINDO</Text>
        <Text style={styles.name}>{isAdmin ? 'Administrador' : user.name}</Text>
        <TextLink label="Sair" onPress={signOut} />
      </Sheet>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 24 },
  pills: { paddingHorizontal: 20, paddingTop: 24 },
  spacer: { flex: 1 },
  sheet: { alignItems: 'center', paddingBottom: 36 },
  welcome: { fontFamily: F.regular, color: C.dark, fontSize: 14, marginBottom: 10 },
  name: { fontFamily: F.regular, color: C.dark, fontSize: 14, marginBottom: 14 },
});
