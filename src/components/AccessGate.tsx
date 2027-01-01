import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { checkAccess, dataSourceLabel } from '@/lib/api';
import { colors, fonts, radius } from '@/theme';
import { Backdrop } from './Backdrop';
import { Button } from './Button';
import { Logo } from './Logo';
import { Txt } from './Txt';

const SLOW_MS = 2500;
const WAKING = 'Waking up your JobOrbit server. This can take about a minute.';

/**
 * A hosted JobOrbit server is private: it asks for its access key. This asks for it once per device,
 * then shows the app. A server with no key, or one that can't be reached right now, goes straight in.
 */
export function AccessGate({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<'checking' | 'ok' | 'needsKey'>('checking');
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const waiting = state === 'checking' || busy;

  useEffect(() => {
    if (!waiting) return;
    const t = setTimeout(() => setSlow(true), SLOW_MS);
    return () => {
      clearTimeout(t);
      setSlow(false);
    };
  }, [waiting]);

  useEffect(() => {
    checkAccess().then((r) => setState(r === 'needsKey' ? 'needsKey' : 'ok'));
  }, []);

  if (state === 'checking') {
    return (
      <View style={styles.checking}>
        {slow ? (
          <>
            <ActivityIndicator color={colors.violet} />
            <Txt variant="body" style={{ color: colors.textDim, textAlign: 'center' }}>
              {WAKING}
            </Txt>
          </>
        ) : null}
      </View>
    );
  }
  if (state === 'ok') return <>{children}</>;

  const submit = async () => {
    const k = key.trim();
    if (!k || busy) return;
    setBusy(true);
    setError(null);
    const r = await checkAccess(k);
    setBusy(false);
    if (r === 'ok') setState('ok');
    else setError(r === 'needsKey' ? 'That key did not work. Check it and try again.' : 'Could not reach your JobOrbit server. Check your internet and try again.');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Backdrop />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.wrap, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}
      >
        <Logo size={64} />
        <Txt variant="title">Connect to JobOrbit</Txt>
        <Txt variant="body" style={{ color: colors.textDim }}>
          Your JobOrbit server is private. Enter the access key you set on it. Each phone or browser asks once.
        </Txt>
        <TextInput
          value={key}
          onChangeText={setKey}
          placeholder="Access key"
          placeholderTextColor={colors.textMute}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="go"
          onSubmitEditing={submit}
          style={styles.input}
          accessibilityLabel="Access key"
        />
        {error ? (
          <Txt variant="small" style={{ color: colors.coral }}>
            {error}
          </Txt>
        ) : null}
        {busy && slow ? <Txt variant="small">{WAKING}</Txt> : null}
        <Button title="Connect" icon="key-outline" onPress={submit} loading={busy} disabled={!key.trim()} />
        <Txt variant="caption" style={{ textAlign: 'center' }}>
          {dataSourceLabel}
        </Txt>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  checking: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  wrap: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 24, gap: 16, justifyContent: 'center' },
  input: {
    height: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderHi,
    backgroundColor: colors.glass,
    paddingHorizontal: 16,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 16,
  },
});
