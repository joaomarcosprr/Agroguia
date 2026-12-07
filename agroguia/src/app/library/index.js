import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import {
  BackLink,
  ErrorText,
  F,
  GradientScreen,
  LimeButton,
  Loading,
  Pill,
  Subtitle,
  Title,
} from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';

export default function Library() {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const [plants, setPlants] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      setPlants(await api('/plants'));
    } catch (err) {
      setError(err.message);
      setPlants((current) => current || []);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  return (
    <GradientScreen>
      <BackLink onPress={() => router.back()} />
      <View style={styles.header}>
        <Title size={20}>Bem-vindo ao AgroGuia</Title>
        <Subtitle>Escolha seu tipo de plantio:</Subtitle>
      </View>
      {plants === null ? (
        <Loading />
      ) : (
        <FlatList
          data={plants}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshing={refreshing}
          onRefresh={refresh}
          ListHeaderComponent={<ErrorText>{error}</ErrorText>}
          ListEmptyComponent={
            !error && <Text style={styles.empty}>Nenhum plantio cadastrado ainda.</Text>
          }
          renderItem={({ item }) => (
            <Pill
              icon="🥬"
              image={item.image_url}
              label={item.name}
              onPress={() => router.push(`/library/${item.id}`)}
            />
          )}
        />
      )}
      {isAdmin && (
        <View style={styles.fab}>
          <LimeButton label="+ Cadastrar plantio" onPress={() => router.push('/admin/plant-form')} small />
        </View>
      )}
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingVertical: 12 },
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 90 },
  empty: { fontFamily: F.regular, color: '#FFFFFF', textAlign: 'center', marginTop: 40 },
  fab: { position: 'absolute', bottom: 24, alignSelf: 'center' },
});
