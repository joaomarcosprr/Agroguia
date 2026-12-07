import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BackLink,
  C,
  ErrorText,
  F,
  Field,
  GradientScreen,
  Keyboard,
  LimeButton,
  Loading,
  Sheet,
  Subtitle,
  Title,
} from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';

const formatDate = (value) =>
  new Date(value).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

function confirm(title, onConfirm) {
  Alert.alert(title, 'Esta ação não pode ser desfeita.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Apagar', style: 'destructive', onPress: onConfirm },
  ]);
}

function LikeButton({ liked, count, onPress }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={[styles.meta, liked && styles.liked]}>
        {liked ? '♥' : '♡'} {count}
      </Text>
    </Pressable>
  );
}

function PostCard({ post, onChanged }) {
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const canDelete = isAdmin || post.user_id === user.id;

  const loadComments = useCallback(async () => {
    try {
      setComments(await api(`/forum/posts/${post.id}/comments`));
    } catch (err) {
      setError(err.message);
      setComments([]);
    }
  }, [post.id]);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && comments === null) loadComments();
  }

  async function likePost() {
    try {
      await api(`/forum/posts/${post.id}/like`, { method: 'POST' });
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  async function likeComment(id) {
    try {
      await api(`/forum/comments/${id}/like`, { method: 'POST' });
      loadComments();
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendComment() {
    if (!text.trim()) return;
    setSending(true);
    setError('');
    try {
      await api(`/forum/posts/${post.id}/comments`, { method: 'POST', body: { body: text } });
      setText('');
      await loadComments();
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const removePost = () =>
    confirm('Apagar tópico?', async () => {
      try {
        await api(`/forum/posts/${post.id}`, { method: 'DELETE' });
        onChanged();
      } catch (err) {
        setError(err.message);
      }
    });

  const removeComment = (id) =>
    confirm('Apagar comentário?', async () => {
      try {
        await api(`/forum/comments/${id}`, { method: 'DELETE' });
        await loadComments();
        onChanged();
      } catch (err) {
        setError(err.message);
      }
    });

  return (
    <View style={styles.card}>
      <Pressable onPress={toggle}>
        <Text style={styles.author}>
          {post.author} · {formatDate(post.created_at)}
        </Text>
        <Text style={styles.body}>{post.body}</Text>
      </Pressable>
      <View style={styles.row}>
        <LikeButton liked={post.liked} count={post.likes} onPress={likePost} />
        <Pressable onPress={toggle} hitSlop={8}>
          <Text style={styles.meta}>💬 {post.comments}</Text>
        </Pressable>
        {canDelete && (
          <Pressable onPress={removePost} hitSlop={8}>
            <Text style={styles.remove}>Apagar</Text>
          </Pressable>
        )}
      </View>
      {open && (
        <View style={styles.comments}>
          {comments === null && <Text style={styles.meta}>Carregando...</Text>}
          {comments?.map((c) => (
            <View key={c.id} style={styles.comment}>
              <Text style={styles.author}>
                {c.author} · {formatDate(c.created_at)}
              </Text>
              <Text style={styles.body}>{c.body}</Text>
              <View style={styles.row}>
                <LikeButton liked={c.liked} count={c.likes} onPress={() => likeComment(c.id)} />
                {(isAdmin || c.user_id === user.id) && (
                  <Pressable onPress={() => removeComment(c.id)} hitSlop={8}>
                    <Text style={styles.remove}>Apagar</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ))}
          <Field placeholder="Escreva um comentário" value={text} onChangeText={setText} multiline style={styles.short} />
          <ErrorText>{error}</ErrorText>
          <LimeButton label="Comentar" onPress={sendComment} loading={sending} small style={styles.end} />
        </View>
      )}
    </View>
  );
}

export default function Forum() {
  const router = useRouter();
  const [posts, setPosts] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setPosts(await api('/forum/posts'));
      setError('');
    } catch (err) {
      setError(err.message);
      setPosts((current) => current || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function send() {
    if (!text.trim()) return;
    setSending(true);
    try {
      await api('/forum/posts', { method: 'POST', body: { body: text } });
      setText('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <GradientScreen>
      <Keyboard>
        <BackLink onPress={() => router.back()} />
        <View style={styles.header}>
          <Title size={20}>Bem-vindo ao fórum do AgroGuia</Title>
          <Subtitle>Tópicos recentes</Subtitle>
        </View>
        {posts === null ? (
          <Loading />
        ) : (
          <FlatList
            data={posts}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            refreshing={refreshing}
            onRefresh={refresh}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={styles.empty}>Ainda não há tópicos. Seja o primeiro a escrever!</Text>
            }
            renderItem={({ item }) => <PostCard post={item} onChanged={load} />}
          />
        )}
        <Sheet style={styles.compose}>
          <Text style={styles.composeTitle}>Escreva uma dúvida</Text>
          <Field value={text} onChangeText={setText} multiline style={styles.short} maxLength={1000} />
          <ErrorText>{error}</ErrorText>
          <LimeButton label="Enviar" onPress={send} loading={sending} small style={styles.center} />
        </Sheet>
      </Keyboard>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingVertical: 12 },
  list: { paddingHorizontal: 20, paddingBottom: 12, gap: 12 },
  empty: { fontFamily: F.regular, color: '#FFFFFF', textAlign: 'center', marginTop: 24 },
  card: { backgroundColor: '#C9F4B3', borderRadius: 22, padding: 16 },
  author: { fontFamily: F.bold, color: C.dark, fontSize: 12, marginBottom: 4 },
  body: { fontFamily: F.regular, color: '#1B1B1B', fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 10 },
  meta: { fontFamily: F.regular, color: C.dark, fontSize: 13 },
  liked: { color: C.danger },
  remove: { fontFamily: F.regular, color: C.danger, fontSize: 13 },
  comments: { marginTop: 12, borderTopWidth: 1, borderTopColor: '#9AD98A', paddingTop: 12 },
  comment: { backgroundColor: '#E8FBD9', borderRadius: 16, padding: 12, marginBottom: 8 },
  short: { minHeight: 70 },
  end: { alignSelf: 'flex-end' },
  center: { alignSelf: 'center' },
  compose: { paddingTop: 16, paddingBottom: 20, maxHeight: 280 },
  composeTitle: { fontFamily: F.regular, color: '#1B1B1B', textAlign: 'center', fontSize: 16, marginBottom: 10 },
});
