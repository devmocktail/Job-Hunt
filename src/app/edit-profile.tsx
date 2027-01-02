import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { ProfileEditor } from '@/components/ProfileEditor';
import { StatusScrim } from '@/components/StatusScrim';
import { useToast } from '@/components/Toast';
import { useStore } from '@/lib/store';

export default function EditProfile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { state, dispatch } = useStore();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

  if (!state.profile) return null;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Backdrop />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        <ProfileEditor
          profile={state.profile}
          onCancel={close}
          onSaved={(profile) => {
            dispatch({ type: 'setProfile', profile });
            toast('Profile updated'); // the store reloads jobs, scored with the corrections
            close();
          }}
        />
      </ScrollView>
      <StatusScrim />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, maxWidth: 560, width: '100%', alignSelf: 'center' },
});
