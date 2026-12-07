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

export default function Register() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    setLoading(true);
    try {
      await signUp(name, email, password);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <GradientScreen>
      <SheetScroll header={<Header title="Bem vindo ao AgroGuia" emoji="🌱" />}>
        <SheetTitle>Criar uma conta</SheetTitle>
        <Field label="Nome" placeholder="Insira seu nome" value={name} onChangeText={setName} />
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
          placeholder="Crie uma senha (mín. 6 caracteres)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <ErrorText>{error}</ErrorText>
        <View style={styles.actions}>
          <LimeButton label="Cadastrar" onPress={submit} loading={loading} small />
        </View>
        <TextLink label="Fazer login" onPress={() => router.replace('/login')} />
      </SheetScroll>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  actions: { alignItems: 'flex-end', marginTop: 4, marginBottom: 12 },
});
