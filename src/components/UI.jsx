import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../constants/theme';

const DialogContext = createContext(null);

export function DialogProvider({ children }) {
  const [dialogs, setDialogs] = useState([]);
  const dialogId = useRef(0);
  const dialog = dialogs[0];

  const showAlert = useCallback((title, message, buttons = [{ text: 'OK' }]) => (
    new Promise((resolve) => {
      const actions = buttons.length ? buttons : [{ text: 'OK' }];
      const id = dialogId.current++;
      setDialogs((queue) => [
        ...queue,
        { id, title, message, buttons: actions, resolve },
      ]);
    })
  ), []);

  const handleDialogAction = (button) => {
    if (!dialog) return;
    setDialogs((queue) => queue.filter((item) => item.id !== dialog.id));
    dialog.resolve(button.text);
    button.onPress?.();
  };

  const closeDialog = () => {
    if (!dialog) return;
    const cancelButton = dialog.buttons.find((button) => button.style === 'cancel');
    handleDialogAction(cancelButton || dialog.buttons[0]);
  };

  return (
    <DialogContext.Provider value={showAlert}>
      {children}
      <Modal
        visible={Boolean(dialog)}
        transparent
        animationType="fade"
        onRequestClose={closeDialog}
      >
        {dialog ? (
          <View style={s.dialogOverlay}>
            <View
              style={s.dialog}
              accessibilityRole="alert"
              accessibilityViewIsModal
            >
              <Text style={s.dialogTitle}>{dialog.title}</Text>
              {dialog.message ? <Text style={s.dialogMessage}>{dialog.message}</Text> : null}
              <View style={s.dialogActions}>
                {dialog.buttons.map((button, index) => (
                  <Button
                    key={`${button.text}-${index}`}
                    title={button.text}
                    outline={button.style === 'cancel' || (dialog.buttons.length > 1 && index === 0)}
                    danger={button.style === 'destructive'}
                    onPress={() => handleDialogAction(button)}
                  />
                ))}
              </View>
            </View>
          </View>
        ) : null}
      </Modal>
    </DialogContext.Provider>
  );
}

export function useAppAlert() {
  const showAlert = useContext(DialogContext);
  if (!showAlert) {
    throw new Error('useAppAlert must be used within DialogProvider.');
  }
  return showAlert;
}

export function Page({ children, contentStyle }) {
  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={s.page}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      >
        <ScrollView
          style={s.page}
          contentContainerStyle={[s.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Heading({ title, subtitle, right }) {
  return (
    <View style={s.heading}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text accessibilityRole="header" style={s.title}>{title}</Text>
        {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Button({
  title,
  onPress,
  outline = false,
  icon,
  iconSize = 18,
  iconColor,
  style,
  danger = false,
  textButton = false,
  iconOnly = false,
  disabled = false,
  loading = false,
  loadingText,
  accessibilityLabel,
  accessibilityHint,
  hitSlop,
}) {
  const inactive = disabled || loading || typeof onPress !== 'function';
  const resolvedIconColor = iconColor || (danger ? C.danger : textButton ? C.primary : outline ? C.text : C.white);
  return (
    <Pressable
      onPress={inactive ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      hitSlop={hitSlop}
      disabled={inactive}
      style={({ pressed }) => [
        textButton ? s.textButton : s.button,
        iconOnly && s.iconOnlyButton,
        outline && s.outline,
        danger && s.dangerButton,
        style,
        inactive && s.disabled,
        pressed && !inactive && s.pressed,
      ]}
    >
      <View style={s.buttonContent}>
        {loading ? (
          <ActivityIndicator size="small" color={resolvedIconColor} />
        ) : icon ? (
          <Ionicons name={icon} size={iconSize} color={resolvedIconColor} />
        ) : null}
        {!iconOnly ? (
          <Text style={[
            s.buttonText,
            textButton && s.textButtonText,
            outline && s.outlineText,
            danger && s.dangerText,
          ]}>
            {loading ? (loadingText || title) : title}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  multiline,
  keyboardType,
  right,
  accessibilityLabel,
  accessibilityHint,
  ...props
}) {
  return (
    <View style={s.fieldWrap}>
      <Text style={s.label}>{label}</Text>
      <View style={[s.inputRow, multiline && s.multilineRow]}>
        <TextInput
          style={[s.input, multiline && s.multilineInput]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={C.muted}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          keyboardType={keyboardType}
          accessibilityLabel={accessibilityLabel || label}
          accessibilityHint={accessibilityHint}
          {...props}
        />
        {right}
      </View>
    </View>
  );
}

export function Chip({ label, active, onPress, color, accessibilityLabel }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ selected: Boolean(active) }}
      aria-pressed={Boolean(active)}
      style={({ pressed }) => [
        s.chip,
        active && { backgroundColor: color || C.primary, borderColor: color || C.primary },
        pressed && s.pressed,
      ]}
    >
      <Text style={[s.chipText, active && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
  accessibilityHint,
}) {
  const content = <View style={[s.card, style]}>{children}</View>;
  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => pressed && s.pressed}
    >
      {content}
    </Pressable>
  );
}

export function Label({ children, style }) {
  return <Text style={[s.sectionLabel, style]}>{children}</Text>;
}

export function EmptyState({
  icon = 'file-tray-outline',
  title,
  description,
  action,
  loading = false,
}) {
  return (
    <View
      style={s.emptyState}
      accessibilityRole={loading ? 'progressbar' : undefined}
      accessibilityLabel={loading ? title : undefined}
      accessibilityLiveRegion={loading ? 'polite' : undefined}
    >
      <View style={s.emptyIcon}>
        {loading
          ? <ActivityIndicator size="large" color={C.primary} />
          : <Ionicons name={icon} size={27} color={C.primary} />}
      </View>
      <Text style={s.emptyTitle}>{title}</Text>
      {description ? <Text style={s.emptyDescription}>{description}</Text> : null}
      {action}
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  page: { flex: 1, backgroundColor: C.bg },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20, paddingBottom: 36 },
  heading: { flexDirection: 'row', alignItems: 'center', marginBottom: 22, gap: 12 },
  title: { color: C.text, fontSize: 25, fontWeight: '800', letterSpacing: -.5 },
  subtitle: { color: C.muted, fontSize: 13, marginTop: 5, lineHeight: 19 },
  card: { backgroundColor: C.white, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.border, marginBottom: 12 },
  button: { minHeight: 52, backgroundColor: C.primary, borderRadius: 15, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  iconOnlyButton: { minWidth: 48, minHeight: 48, paddingHorizontal: 0 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  buttonText: { color: C.white, fontSize: 15, fontWeight: '700' },
  outline: { backgroundColor: C.white, borderColor: C.border, borderWidth: 1 },
  outlineText: { color: C.text },
  dangerButton: { backgroundColor: C.dangerPale, borderColor: C.dangerBorder, borderWidth: 1 },
  dangerText: { color: C.danger },
  textButton: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  textButtonText: { color: C.primary, fontSize: 13, fontWeight: '700' },
  disabled: { opacity: .76 },
  fieldWrap: { marginBottom: 17 },
  label: { fontSize: 13, color: C.text, fontWeight: '700', marginBottom: 8 },
  inputRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 14, borderColor: C.border, borderWidth: 1, paddingHorizontal: 14 },
  multilineRow: { minHeight: 112, alignItems: 'flex-start', paddingTop: 3 },
  input: { flex: 1, minHeight: 48, fontSize: 14, color: C.text, paddingVertical: 13 },
  multilineInput: { textAlignVertical: 'top', minHeight: 102 },
  chip: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  chipText: { color: C.muted, fontSize: 12, fontWeight: '700' },
  sectionLabel: { color: C.text, fontWeight: '800', fontSize: 16, marginBottom: 12 },
  emptyState: { alignItems: 'center', backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 20, paddingHorizontal: 24, paddingVertical: 28, marginBottom: 14 },
  emptyIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle: { color: C.text, fontSize: 16, fontWeight: '800', textAlign: 'center' },
  emptyDescription: { color: C.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 7 },
  pressed: { opacity: .76 },
  dialogOverlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: C.bg },
  dialog: { backgroundColor: C.white, borderRadius: 20, borderWidth: 1, borderColor: C.border, padding: 24 },
  dialogTitle: { color: C.text, fontSize: 16, fontWeight: '800' },
  dialogMessage: { color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 7 },
  dialogActions: { gap: 9, marginTop: 16 },
});

export const styles = s;
