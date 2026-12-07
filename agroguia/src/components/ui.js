import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const C = {
  top: '#4DBA63',
  bottom: '#0E7A3C',
  cream: '#FFFBE6',
  input: '#C9F4B3',
  lime: '#8DE24F',
  dark: '#0B5A2B',
  white: '#FFFFFF',
  danger: '#C0392B',
};

export const F = {
  regular: 'Lexend_400Regular',
  bold: 'Lexend_600SemiBold',
};

export function GradientScreen({ children }) {
  return (
    <LinearGradient colors={[C.top, C.bottom]} style={styles.fill}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.fill} edges={['top']}>
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

export function Keyboard({ children }) {
  return (
    <KeyboardAvoidingView
      style={styles.fill}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

export function Title({ children, size = 20 }) {
  return <Text style={[styles.title, { fontSize: size }]}>{children}</Text>;
}

export function SheetTitle({ children }) {
  return <Text style={styles.sheetTitle}>{children}</Text>;
}

export function Subtitle({ children }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function Header({ title, subtitle, emoji }) {
  return (
    <View style={styles.header}>
      <Title size={22}>{title}</Title>
      {emoji ? <Text style={styles.headerEmoji}>{emoji}</Text> : null}
      {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
    </View>
  );
}

export function Sheet({ children, style }) {
  return <View style={[styles.sheet, style]}>{children}</View>;
}

export function SheetScroll({ header, children }) {
  return (
    <Keyboard>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.sheetScroll}
        keyboardShouldPersistTaps="handled"
      >
        {header}
        <Sheet style={styles.sheetGrow}>{children}</Sheet>
      </ScrollView>
    </Keyboard>
  );
}

export function Pill({ icon, image, label, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
      <View style={styles.pillIcon}>
        {image ? (
          <Image source={{ uri: image }} style={styles.pillImage} />
        ) : (
          <Text style={styles.pillEmoji}>{icon}</Text>
        )}
      </View>
      <Text style={styles.pillLabel}>{label}</Text>
    </Pressable>
  );
}

export function LimeButton({ label, onPress, loading, disabled, small, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.lime,
        small && styles.limeSmall,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={C.dark} />
      ) : (
        <Text style={[styles.limeText, small && styles.limeTextSmall]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function OutlineButton({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.outline, pressed && styles.pressed]}>
      <Text style={styles.outlineText}>{label}</Text>
    </Pressable>
  );
}

export function TextLink({ label, onPress, color = C.dark }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={styles.link}>
      <Text style={[styles.linkText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, multiline, style, ...props }) {
  return (
    <View style={styles.field}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput
        placeholderTextColor="#5E8A6A"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.input, multiline && styles.inputMulti, style]}
        {...props}
      />
    </View>
  );
}

export function ErrorText({ children }) {
  if (!children) return null;
  return <Text style={styles.error}>{children}</Text>;
}

export function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={C.dark} />
    </View>
  );
}

export function BackLink({ onPress }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={styles.back}>
      <Text style={styles.backText}>‹ Voltar</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: {
    fontFamily: F.bold,
    color: C.white,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  subtitle: {
    fontFamily: F.regular,
    color: C.white,
    textAlign: 'center',
    fontSize: 13,
    marginTop: 8,
    lineHeight: 19,
  },
  sheetTitle: {
    fontFamily: F.regular,
    color: '#1B1B1B',
    textAlign: 'center',
    fontSize: 18,
    textTransform: 'uppercase',
    marginBottom: 18,
  },
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20, alignItems: 'center' },
  headerEmoji: { fontSize: 64, marginTop: 12 },
  sheet: {
    backgroundColor: C.cream,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 28,
  },
  sheetScroll: { flexGrow: 1 },
  sheetGrow: { flexGrow: 1 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 30,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  pillIcon: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  pillImage: { width: 56, height: 56, borderRadius: 14 },
  pillEmoji: { fontSize: 40 },
  pillLabel: {
    flex: 1,
    fontFamily: F.bold,
    color: '#1B1B1B',
    fontSize: 15,
    marginLeft: 12,
    textTransform: 'uppercase',
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.6 },
  lime: {
    backgroundColor: C.lime,
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  limeSmall: { paddingVertical: 8, paddingHorizontal: 20, minHeight: 38 },
  limeText: { fontFamily: F.bold, color: C.dark, fontSize: 15, textTransform: 'uppercase' },
  limeTextSmall: { fontSize: 13 },
  outline: {
    borderColor: C.lime,
    borderWidth: 2,
    borderRadius: 30,
    paddingVertical: 14,
    alignItems: 'center',
  },
  outlineText: { fontFamily: F.bold, color: C.white, fontSize: 14, textTransform: 'uppercase' },
  link: { alignItems: 'center', paddingVertical: 8 },
  linkText: { fontFamily: F.regular, fontSize: 14 },
  field: { marginBottom: 14 },
  fieldLabel: { fontFamily: F.bold, color: '#1B1B1B', fontSize: 14, marginBottom: 6, marginLeft: 6 },
  input: {
    backgroundColor: C.input,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: F.regular,
    fontSize: 14,
    color: '#1B1B1B',
  },
  inputMulti: { minHeight: 110, borderRadius: 18 },
  error: { fontFamily: F.regular, color: C.danger, textAlign: 'center', marginBottom: 12 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.cream },
  back: { paddingHorizontal: 20, paddingTop: 8 },
  backText: { fontFamily: F.bold, color: C.white, fontSize: 15 },
});
