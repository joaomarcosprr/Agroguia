import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  BackLink,
  C,
  ErrorText,
  F,
  GradientScreen,
  LimeButton,
  Loading,
  Sheet,
  Title,
} from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';

const SECTIONS = [
  ['fertilization', 'Adubação'],
  ['irrigation', 'Irrigação'],
  ['planting_method', 'Forma de plantio'],
  ['planting_season', 'Época de plantio'],
  ['days_to_harvest', 'Dias até a colheita'],
  ['how_to_grow', 'Como cultivar'],
  ['pest_control', 'Controle de pragas'],
];

export default function PlantDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isAdmin } = useAuth();
  const [plant, setPlant] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api(`/plants/${id}`)
      .then(setPlant)
      .catch((err) => setError(err.message));
  }, [id]);

  function confirmDelete() {
    Alert.alert('Excluir plantio', `Deseja excluir ${plant.name}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api(`/plants/${id}`, { method: 'DELETE' });
            router.back();
          } catch (err) {
            setError(err.message);
          }
        },
      },
    ]);
  }

  if (!plant && !error) {
    return (
      <GradientScreen>
        <Loading />
      </GradientScreen>
    );
  }

  return (
    <GradientScreen>
      <BackLink onPress={() => router.back()} />
      {!plant ? (
        <View style={styles.pad}>
          <ErrorText>{error}</ErrorText>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.pad}>
            <Title size={22}>{plant.name}</Title>
          </View>
          <Sheet style={styles.sheet}>
            {plant.image_url ? (
              <Image source={{ uri: plant.image_url }} style={styles.image} />
            ) : (
              <Text style={styles.emoji}>🥬</Text>
            )}

            {plant.varieties.length > 0 && (
              <View style={styles.block}>
                <Pressable onPress={() => setOpen(!open)} style={styles.dropdown}>
                  <Text style={styles.heading}>
                    {selected ? selected.name : 'Escolha da variedade'}
                  </Text>
                  <Text style={styles.heading}>{open ? '▴' : '▾'}</Text>
                </Pressable>
                {open &&
                  plant.varieties.map((v) => (
                    <Pressable
                      key={v.id}
                      onPress={() => {
                        setSelected(v);
                        setOpen(false);
                      }}
                      style={styles.option}
                    >
                      <Text style={styles.body}>{v.name}</Text>
                    </Pressable>
                  ))}
                {selected && selected.description ? (
                  <Text style={styles.body}>{selected.description}</Text>
                ) : (
                  !open && <Text style={styles.hint}>Clique para mais informações</Text>
                )}
              </View>
            )}

            {SECTIONS.map(([key, label]) =>
              plant[key] ? (
                <View key={key} style={styles.block}>
                  <Text style={styles.heading}>{label}</Text>
                  <Text style={styles.body}>{plant[key]}</Text>
                </View>
              ) : null
            )}

            <ErrorText>{error}</ErrorText>
            {isAdmin && (
              <View style={styles.admin}>
                <LimeButton
                  label="Editar"
                  small
                  onPress={() => router.push({ pathname: '/admin/plant-form', params: { id } })}
                />
                <LimeButton label="Excluir" small onPress={confirmDelete} style={styles.delete} />
              </View>
            )}
          </Sheet>
        </ScrollView>
      )}
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 24, paddingVertical: 12 },
  scroll: { flexGrow: 1 },
  sheet: { flexGrow: 1, marginTop: 8 },
  image: { width: '100%', height: 180, borderRadius: 20, marginBottom: 16 },
  emoji: { fontSize: 72, textAlign: 'center', marginBottom: 12 },
  block: { marginBottom: 18 },
  dropdown: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  option: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: C.input, borderRadius: 14, marginBottom: 6 },
  heading: { fontFamily: F.bold, color: '#1B1B1B', fontSize: 16 },
  body: { fontFamily: F.regular, color: '#333333', fontSize: 14, lineHeight: 21, marginTop: 4 },
  hint: { fontFamily: F.regular, color: '#777777', fontSize: 12 },
  admin: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 8 },
  delete: { backgroundColor: '#F2B8B0' },
});
