import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  ErrorText,
  F,
  Field,
  GradientScreen,
  Header,
  LimeButton,
  SheetScroll,
  SheetTitle,
  TextLink,
} from '../components/ui';
import { api } from '../lib/api';

export default function Forgot() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function run(action) {
    setError('');
    setLoading(true);
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const sendCode = () =>
    run(async () => {
      await api('/auth/forgot', { method: 'POST', body: { email } });
      setStep(2);
    });

  const resetPassword = () =>
    run(async () => {
      await api('/auth/reset', { method: 'POST', body: { email, code, password } });
      setStep(3);
    });

  return (
    <GradientScreen>
      <SheetScroll header={<Header title="Recuperar senha" emoji="🔑" />}>
        <SheetTitle>Redefinir senha</SheetTitle>
        {step === 1 && (
          <>
            <Field
              label="E-mail"
              placeholder="Insira seu email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />
            <ErrorText>{error}</ErrorText>
            <View style={styles.actions}>
              <LimeButton label="Enviar código" onPress={sendCode} loading={loading} small />
            </View>
          </>
        )}
        {step === 2 && (
          <>
            <Text style={styles.note}>Enviamos um código de 6 dígitos para {email}.</Text>
            <Field
              label="Código"
              placeholder="000000"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
            />
            <Field
              label="Nova senha"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
            <ErrorText>{error}</ErrorText>
            <View style={styles.actions}>
              <LimeButton label="Redefinir" onPress={resetPassword} loading={loading} small />
            </View>
          </>
        )}
        {step === 3 && (
          <>
            <Text style={styles.note}>Senha alterada! Já pode entrar com a nova senha.</Text>
            <View style={styles.actions}>
              <LimeButton label="Ir para o login" onPress={() => router.replace('/login')} small />
            </View>
          </>
        )}
        <TextLink label="Voltar ao login" onPress={() => router.replace('/login')} />
      </SheetScroll>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  note: { fontFamily: F.regular, color: '#1B1B1B', textAlign: 'center', marginBottom: 16 },
  actions: { alignItems: 'flex-end', marginVertical: 8 },
});
