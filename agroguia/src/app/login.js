import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  ErrorText,
  Field,
  GradientScreen,
  Header,
  LimeButton,
  SheetScroll,
  SheetTitle,
  TextLink,
} from '../components/ui';
import { useAuth } from '../lib/auth';

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <GradientScreen>
      <SheetScroll header={<Header title="Bem vindo ao AgroGuia" emoji="🌱" />}>
        <SheetTitle>Entrar em uma conta</SheetTitle>
        <Field
          label="E-mail"
          placeholder="Insira seu email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <Field
          label="Senha"
          placeholder="Insira sua senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <ErrorText>{error}</ErrorText>
        <TextLink label="Esqueci minha senha" onPress={() => router.push('/forgot')} />
        <TextLink label="Criar uma conta" onPress={() => router.replace('/register')} />
        <View style={styles.actions}>
          <LimeButton label="Entrar" onPress={submit} loading={loading} small />
        </View>
      </SheetScroll>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  actions: { alignItems: 'flex-end', marginTop: 12 },
});
