import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { GradientScreen, LimeButton, OutlineButton, Pill, Title, Subtitle } from '../components/ui';

export default function Welcome() {
  const router = useRouter();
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
        <Pill icon="🥬" label="Consulte as informações desejadas" onPress={() => router.push('/login')} />
        <Pill icon="🧑‍🌾" label="Tire suas dúvidas com outros membros" onPress={() => router.push('/login')} />
      </View>
      <View style={styles.bottom}>
        <LimeButton label="Criar uma conta" onPress={() => router.push('/register')} />
        <OutlineButton label="Já tem uma conta? - Entrar" onPress={() => router.push('/login')} />
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 24 },
  pills: { paddingHorizontal: 20, paddingTop: 28 },
  bottom: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 24, paddingBottom: 40, gap: 14 },
});
