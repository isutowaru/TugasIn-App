import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  BackHandler,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useNavigation } from 'expo-router';
import { Button, Card, EmptyState, Heading, Page } from '../components/UI';
import { C } from '../constants/theme';
import { useTasks } from '../context/TaskContext';
import { useFocusGuard } from '../context/FocusGuardContext';
import { getPresetLabel } from '../constants/focusApps';
import {
  getGroupErrorMessage,
  setAssignedGroupTaskStatus,
  submitGroupTaskForReview,
} from '../services/groupService';
import {
  hasAccessibilityPermission,
  isFocusBlockerAvailable,
  openAccessibilitySettings,
  stopLockedBlocking,
} from '../services/focusBlockerNative';

function formatDeadline(deadline) {
  if (typeof deadline !== 'string') return '-';
  const [year, month, day] = deadline.split('-');
  if (!year || !month || !day) return deadline;
  return `${day}/${month}/${year}`;
}

function statusTone(status) {
  if (status === 'In Progress') return { color: C.primary, background: C.pale };
  if (status === 'Pending Review') return { color: C.warning, background: '#FFF7E6' };
  return { color: C.danger, background: '#FFF1F2' };
}

export default function FocusLockedScreen() {
  const { user } = useTasks();
  const {
    locked,
    overdueTasks,
    reason,
    packages,
    ready,
    nativeApplied,
    dataFromCache,
    recheck,
  } = useFocusGuard();

  const navigation = useNavigation();
  const [busyKey, setBusyKey] = useState(null);
  const [expandedKey, setExpandedKey] = useState(null);
  const [note, setNote] = useState('');
  const [protection, setProtection] = useState('unknown');

  // Setiap kali layar dibuka, minta konteks mengevaluasi ulang agar status yang
  // ditampilkan selalu berasal dari data Firestore terbaru.
  useEffect(() => {
    recheck();
  }, [recheck]);

  // Begitu pembuat proyek menyetujui tugas, kunci dilepas dan layar ini harus
  // menutup sendiri. Sebelumnya tidak ada yang memindahkan pengguna keluar dari
  // rute ini, sehingga ia tertinggal di layar kunci kosong tanpa tugas dan
  // tanpa bisa kembali ke beranda karena tombol back memang ditahan.
  useEffect(() => {
    if (!ready || locked) return undefined;
    if (!navigation.isFocused()) return undefined;

    const timeout = setTimeout(() => {
      router.replace('/(tabs)/home');
    }, 350);

    return () => clearTimeout(timeout);
  }, [ready, locked, navigation]);

  // Jaring pengaman untuk kondisi tidak konsisten: kunci masih dilaporkan aktif
  // padahal data yang sudah final tidak memuat satu pun tugas terlambat. Berarti
  // lapisan native masih tertinggal. Lepaskan sekali agar pengguna tidak
  // terjebak di layar kunci yang daftar tugasnya kosong.
  const healedRef = useRef(false);
  useEffect(() => {
    if (!ready || !locked || dataFromCache || overdueTasks.length > 0) {
      healedRef.current = false;
      return;
    }
    if (healedRef.current) return;
    healedRef.current = true;
    if (isFocusBlockerAvailable()) {
      stopLockedBlocking().catch(() => {});
    }
    recheck();
  }, [ready, locked, dataFromCache, overdueTasks.length, recheck]);

  // Tombol back perangkat ditelan selama layar ini yang sedang fokus, sehingga
  // pengguna tidak bisa keluar dari kunci. Handler didaftarkan setelah navigator
  // sehingga dipanggil lebih dulu dan membatalkan pop bawaan.
  useEffect(() => {
    if (!locked) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => (
      navigation.isFocused()
    ));
    return () => subscription.remove();
  }, [locked, navigation]);

  // Jalur kedua: menahan aksi GO_BACK/POP dari gestur maupun pemanggilan
  // programatik. Aksi lain tetap dilewatkan agar rute yang diizinkan (misalnya
  // persetujuan tugas kelompok) masih bisa dibuka.
  useEffect(() => {
    if (!locked) return undefined;
    const unsubscribe = navigation.addListener('beforeRemove', (event) => {
      const type = event?.data?.action?.type;
      if (type === 'GO_BACK' || type === 'POP' || type === 'POP_TO_TOP') {
        event.preventDefault();
      }
    });
    return unsubscribe;
  }, [navigation, locked]);

  // Kunci harus bertahan sampai pembuat proyek menyetujui, jadi status
  // tersinkron disegarkan berkala dan setiap perangkat kembali ke depan. Tanpa
  // ini, layar kunci bisa menampilkan data lama setelah persetujuan diterima.
  useEffect(() => {
    if (!locked) return undefined;
    const interval = setInterval(() => { recheck(); }, 30 * 1000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') recheck();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [locked, recheck]);

  // Status perlindungan dibaca dari native secara asinkron supaya layar tidak
  // menjanjikan blokir saat izin Aksesibilitas sudah dicabut pengguna.
  useEffect(() => {
    let active = true;
    if (!isFocusBlockerAvailable()) {
      Promise.resolve('unsupported').then((value) => {
        if (active) setProtection(value);
      });
      return () => { active = false; };
    }
    hasAccessibilityPermission()
      .then((granted) => {
        if (active) setProtection(granted ? 'granted' : 'revoked');
      })
      .catch(() => {
        if (active) setProtection('revoked');
      });
    return () => { active = false; };
  }, [locked]);

  const requestPermission = useCallback(() => {
    openAccessibilitySettings().catch(() => {
      Alert.alert('Setelan tidak terbuka', 'Buka Setelan Android lalu aktifkan layanan TugasIn.');
    });
  }, []);

  const blockedLabels = useMemo(
    () => packages.map((packageName) => getPresetLabel(packageName)).join(', '),
    [packages]
  );

  const startTask = useCallback(async (task) => {
    if (!user?.uid || !task?.groupId || !task?.id) return;
    const key = `${task.groupId}:${task.id}`;
    setBusyKey(key);
    try {
      await setAssignedGroupTaskStatus(task.groupId, task.id, user.uid, 'In Progress');
      await recheck();
    } catch (error) {
      Alert.alert('Status belum diperbarui', getGroupErrorMessage(error));
    } finally {
      setBusyKey(null);
    }
  }, [user, recheck]);

  const submitTask = useCallback(async (task) => {
    if (!user?.uid || !task?.groupId || !task?.id) return;
    const key = `${task.groupId}:${task.id}`;
    setBusyKey(key);
    try {
      await submitGroupTaskForReview(task.groupId, task.id, user.uid, note);
      setNote('');
      setExpandedKey(null);
      await recheck();
      Alert.alert(
        'Pengajuan terkirim',
        'Aplikasi tetap terkunci sampai pembuat proyek menyetujui tugas ini.'
      );
    } catch (error) {
      Alert.alert('Pengajuan belum terkirim', getGroupErrorMessage(error));
    } finally {
      setBusyKey(null);
    }
  }, [user, note, recheck]);

  if (!ready) {
    return (
      <Page>
        <View style={{ paddingVertical: 60, alignItems: 'center' }}>
          <ActivityIndicator color={C.primary} />
          <Text style={{ color: C.muted, fontSize: 13, marginTop: 14 }}>
            Memeriksa status tugas kelompok...
          </Text>
        </View>
      </Page>
    );
  }

  if (!locked) {
    return (
      <Page>
        <Heading title="Tidak ada kunci aktif" subtitle="Semua tugas kelompok sudah disetujui atau belum melewati deadline." />
        <Card>
          <Text style={{ color: C.text, fontSize: 14, fontWeight: '700' }}>
            Aplikasi sudah bisa dibuka kembali
          </Text>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 8 }}>
            Kunci fokus hanya aktif jika ada tugas kelompok yang melewati deadline dan belum
            disetujui pembuat proyek.
          </Text>
          <Button
            title="Kembali ke beranda"
            icon="home-outline"
            onPress={() => router.replace('/(tabs)/home')}
            style={{ marginTop: 16 }}
          />
        </Card>
      </Page>
    );
  }

  return (
    <Page>
      <Card style={{ backgroundColor: '#FFF1F2', borderColor: '#F8D5D9' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              backgroundColor: C.white,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 19 }}>{'\u{1F512}'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.danger, fontSize: 16, fontWeight: '800' }}>
              Mode fokus terkunci
            </Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>
              {overdueTasks.length > 0
                ? `${overdueTasks.length} tugas kelompok melewati deadline`
                : 'Data tugas belum tersinkron dari server'}
            </Text>
          </View>
        </View>
        <Text style={{ color: C.text, fontSize: 13, lineHeight: 20, marginTop: 12 }}>
          {reason || 'Ada tugas kelompok yang melewati deadline dan belum disetujui pembuat proyek.'}
        </Text>
        {blockedLabels ? (
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 8 }}>
            Aplikasi yang diblokir: {blockedLabels}
          </Text>
        ) : null}
      </Card>

      {protection === 'revoked' || protection === 'unsupported' || !nativeApplied ? (
        <Card style={{ borderColor: C.warning }}>
          <Text style={{ color: C.warning, fontSize: 14, fontWeight: '800' }}>
            {protection === 'unsupported'
              ? 'Pemblokiran butuh development build Android'
              : 'Perlindungan aplikasi sedang tidak aktif'}
          </Text>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 8 }}>
            {protection === 'unsupported'
              ? 'Expo Go tidak memuat layanan Android untuk memblokir Instagram, Facebook, atau TikTok. Kunci tetap tercatat di aplikasi, tetapi aplikasi lain belum diblokir.'
              : 'Izin Aksesibilitas TugasIn tidak aktif, sehingga Instagram, Facebook, dan TikTok belum diblokir. Kunci pada data tugas tetap berlaku sampai pembuat proyek menyetujui.'}
          </Text>
          {protection === 'revoked' ? (
            <Button
              title="Aktifkan izin Aksesibilitas"
              icon="settings-outline"
              outline
              onPress={requestPermission}
              style={{ marginTop: 12 }}
            />
          ) : null}
        </Card>
      ) : null}

      <Card>
        <Text style={{ color: C.text, fontSize: 14, fontWeight: '800' }}>
          Cara membuka kunci
        </Text>
        <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 8 }}>
          Selesaikan tugas di bawah lalu ajukan pemeriksaan. Kunci hanya dilepas setelah pembuat
          proyek menyetujui tugas tersebut. Selama status masih Pending Review, aplikasi tetap
          terblokir.
        </Text>
        <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 8 }}>
          Persetujuan pembuat proyek dibaca dari server, jadi koneksi internet diperlukan agar kunci
          bisa dilepas. Tanpa koneksi kunci tetap aktif, dan halaman ini akan diperbarui setelah
          perangkat kembali online.
        </Text>
      </Card>

      <Heading
        title="Tugas yang harus diselesaikan"
        subtitle="Urut dari deadline paling lama."
      />

      {overdueTasks.length === 0 ? (
        <EmptyState
          icon={dataFromCache ? 'cloud-offline-outline' : 'checkmark-circle-outline'}
          title={dataFromCache ? 'Daftar tugas belum tersedia' : 'Tidak ada tugas terlambat'}
          description={
            dataFromCache
              ? 'Perangkat belum menerima data terbaru dari server. Kunci tetap aktif; daftar tugas akan muncul setelah koneksi pulih.'
              : 'Tekan periksa ulang untuk menyegarkan status dari server.'
          }
        />
      ) : overdueTasks.map((task) => {
        const key = `${task.groupId}:${task.id}`;
        const tone = statusTone(task.status);
        const busy = busyKey === key;
        const expanded = expandedKey === key;

        return (
          <Card key={key}>
            <Text style={{ color: C.text, fontSize: 15, fontWeight: '800' }}>{task.title}</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>
              {task.groupName ? `${task.groupName} · ` : ''}Deadline {formatDeadline(task.deadline)}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
              <View
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 20,
                  backgroundColor: tone.background,
                }}
              >
                <Text style={{ color: tone.color, fontSize: 11, fontWeight: '800' }}>
                  {task.status}
                </Text>
              </View>
              <Text style={{ color: C.danger, fontSize: 11, fontWeight: '700' }}>Terlambat</Text>
            </View>

            {task.status === 'To Do' ? (
              <Button
                title={busy ? 'Memproses...' : 'Mulai tugas'}
                icon="play-circle-outline"
                onPress={busy ? undefined : () => startTask(task)}
                style={{ marginTop: 14 }}
              />
            ) : null}

            {task.status === 'In Progress' ? (
              expanded ? (
                <View style={{ marginTop: 12 }}>
                  <TextInput
                    value={note}
                    onChangeText={setNote}
                    placeholder="Catatan penyelesaian untuk pembuat proyek"
                    placeholderTextColor={C.muted}
                    multiline
                    accessibilityLabel="Catatan penyelesaian"
                    style={{
                      minHeight: 88,
                      borderWidth: 1,
                      borderColor: C.border,
                      borderRadius: 12,
                      padding: 12,
                      color: C.text,
                      textAlignVertical: 'top',
                    }}
                  />
                  <Button
                    title={busy ? 'Mengirim...' : 'Kirim pengajuan'}
                    icon="send-outline"
                    onPress={busy ? undefined : () => submitTask(task)}
                    style={{ marginTop: 10 }}
                  />
                  <Button
                    title="Batal"
                    outline
                    onPress={() => {
                      setExpandedKey(null);
                      setNote('');
                    }}
                    style={{ marginTop: 8 }}
                  />
                </View>
              ) : (
                <Button
                  title="Ajukan untuk diperiksa"
                  icon="checkmark-done-outline"
                  onPress={() => {
                    setExpandedKey(key);
                    setNote(task.completionNote ?? '');
                  }}
                  style={{ marginTop: 14 }}
                />
              )
            ) : null}

            {task.status === 'Pending Review' ? (
              <View style={{ marginTop: 12 }}>
                <Text style={{ color: C.warning, fontSize: 12, fontWeight: '700' }}>
                  Menunggu persetujuan pembuat proyek
                </Text>
                {task.completionNote ? (
                  <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 6 }}>
                    Catatanmu: {task.completionNote}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </Card>
        );
      })}

      <Button
        title="Periksa ulang status"
        icon="refresh-outline"
        outline
        onPress={recheck}
        style={{ marginTop: 4 }}
      />
      <Pressable onPress={recheck} style={{ paddingVertical: 14 }}>
        <Text style={{ color: C.primary, fontSize: 12, fontWeight: '700', textAlign: 'center' }}>
          Kunci hanya dilepas oleh pembuat proyek, bukan dari layar ini.
        </Text>
      </Pressable>
    </Page>
  );
}