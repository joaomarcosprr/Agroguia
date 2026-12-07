import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BackLink,
  C,
  ErrorText,
  F,
  Field,
  GradientScreen,
  Header,
  LimeButton,
  SheetScroll,
  SheetTitle,
} from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';

const EMPTY = {
  name: '',
  fertilization: '',
  irrigation: '',
  planting_method: '',
  planting_season: '',
  days_to_harvest: '',
  how_to_grow: '',
  pest_control: '',
};

export default function PlantForm() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isAdmin } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [varieties, setVarieties] = useState([]);
  const [imageUri, setImageUri] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/plants/${id}`)
      .then((plant) => {
        const next = {};
        for (const key of Object.keys(EMPTY)) next[key] = plant[key] || '';
        setForm(next);
        setVarieties(plant.varieties.map((v) => ({ name: v.name, description: v.description })));
        setImageUri(plant.image_url);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    setImageUri(asset.uri);
    setImageData(`data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`);
  }

  const updateVariety = (index, key, value) =>
    setVarieties((list) => list.map((v, i) => (i === index ? { ...v, [key]: value } : v)));

  async function submit() {
    setError('');
    if (!form.name.trim()) {
      setError('Informe o nome da hortaliça.');
      return;
    }
    setLoading(true);
    try {
      const body = { ...form, varieties, ...(imageData ? { image: imageData } : {}) };
      if (id) {
        await api(`/plants/${id}`, { method: 'PUT', body });
      } else {
        await api('/plants', { method: 'POST', body });
      }
      router.back();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  if (!isAdmin) {
    return (
      <GradientScreen>
        <BackLink onPress={() => router.back()} />
        <View style={styles.denied}>
          <Text style={styles.deniedText}>Apenas administradores podem acessar esta área.</Text>
        </View>
      </GradientScreen>
    );
  }

  return (
    <GradientScreen>
      <BackLink onPress={() => router.back()} />
      <SheetScroll header={<Header title="Área administrativa" emoji="🌱" />}>
        <SheetTitle>{id ? 'Editar plantio' : 'Cadastrar plantio'}</SheetTitle>
        <Field label="Nome" placeholder="Nome do plantio" value={form.name} onChangeText={set('name')} />

        <Text style={styles.label}>Imagem</Text>
        <Pressable onPress={pickImage} style={styles.imageBox}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <Text style={styles.imageHint}>Toque para escolher uma imagem</Text>
          )}
        </Pressable>

        <Field
          label="Adubação"
          placeholder="Ex.: 200 g de composto orgânico por m²"
          value={form.fertilization}
          onChangeText={set('fertilization')}
          multiline
        />
        <Field
          label="Irrigação"
          placeholder="Ex.: 2 vezes ao dia, 5 L por m²"
          value={form.irrigation}
          onChangeText={set('irrigation')}
          multiline
        />
        <Field
          label="Forma de plantio"
          placeholder="Semeadura direta ou muda, espaçamento, profundidade"
          value={form.planting_method}
          onChangeText={set('planting_method')}
          multiline
        />
        <Field
          label="Época de plantio"
          placeholder="Ex.: março a agosto"
          value={form.planting_season}
          onChangeText={set('planting_season')}
        />
        <Field
          label="Dias até a colheita"
          placeholder="Ex.: 60 a 80 dias"
          value={form.days_to_harvest}
          onChangeText={set('days_to_harvest')}
        />
        <Field label="Como cultivar" value={form.how_to_grow} onChangeText={set('how_to_grow')} multiline />
        <Field
          label="Controle de pragas"
          value={form.pest_control}
          onChangeText={set('pest_control')}
          multiline
        />

        <Text style={styles.label}>Variedades</Text>
        {varieties.map((v, index) => (
          <View key={index} style={styles.variety}>
            <Field placeholder="Nome da variedade" value={v.name} onChangeText={(t) => updateVariety(index, 'name', t)} />
            <Field
              placeholder="Descrição"
              value={v.description}
              onChangeText={(t) => updateVariety(index, 'description', t)}
              multiline
              style={styles.short}
            />
            <Pressable onPress={() => setVarieties((list) => list.filter((_, i) => i !== index))}>
              <Text style={styles.remove}>Remover variedade</Text>
            </Pressable>
          </View>
        ))}
        <Pressable onPress={() => setVarieties((list) => [...list, { name: '', description: '' }])}>
          <Text style={styles.add}>+ Adicionar variedade</Text>
        </Pressable>

        <ErrorText>{error}</ErrorText>
        <View style={styles.actions}>
          <LimeButton label={id ? 'Salvar' : 'Cadastrar'} onPress={submit} loading={loading} small />
        </View>
      </SheetScroll>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: F.bold, color: '#1B1B1B', fontSize: 14, marginBottom: 6, marginLeft: 6 },
  imageBox: {
    height: 150,
    borderRadius: 18,
    backgroundColor: C.input,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 14,
  },
  image: { width: '100%', height: '100%' },
  imageHint: { fontFamily: F.regular, color: C.dark, fontSize: 13 },
  variety: { borderLeftWidth: 3, borderLeftColor: C.lime, paddingLeft: 10, marginBottom: 10 },
  short: { minHeight: 70 },
  remove: { fontFamily: F.regular, color: C.danger, fontSize: 13, marginBottom: 6 },
  add: { fontFamily: F.bold, color: C.dark, fontSize: 14, marginBottom: 16, marginLeft: 6 },
  actions: { alignItems: 'flex-end', marginTop: 8 },
  denied: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  deniedText: { fontFamily: F.regular, color: '#FFFFFF', textAlign: 'center' },
});
