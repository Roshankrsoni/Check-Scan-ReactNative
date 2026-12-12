import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { router, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useState } from 'react';
import { session, type Credentials } from '../constants/Config';

export default function HomeScreen() {
  const [provider, setProvider] = useState<Credentials['provider']>(session.auth?.provider ?? 'OpenAI');
  const [key, setKey] = useState(session.auth?.key ?? '');
  const valid = /^\S+$/.test(key.trim());
  function changeKey(value: string) {
    session.auth = undefined;
    setKey(value);
  }
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.header}>
        <Text style={styles.largeTitle}>CheckScan</Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          {/* Simulating SF Symbol 'doc.viewfinder' style with Image or simple View shapes for now since we avoid external icons if possible, 
              but typically we'd use expo-symbols or Ionicons. Using a placeholder for simplicity and zero-deps compliance. */}
          <View style={styles.scannerIcon}>
            <View style={styles.scanLine} />
          </View>
        </View>
        
        <Text style={styles.instruction}>
          Your check photo goes directly to {provider}. API charges apply. Verify all extracted details.
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['OpenAI', 'Gemini'] as const).map(name => (
            <TouchableOpacity key={name} accessibilityRole="button" accessibilityState={{ selected: provider === name }}
              style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: provider === name ? '#DCEBFF' : '#fff' }}
              onPress={() => { if (name !== provider) { changeKey(''); setProvider(name); } }}>
              <Text style={{ textAlign: 'center', fontWeight: '600' }}>{name === 'OpenAI' ? 'GPT-6 Luna' : 'Gemini Flash'}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="off"
          accessibilityLabel={provider + ' API key'} placeholder={provider + ' API key'} placeholderTextColor="#666"
          value={key} onChangeText={changeKey} style={{ backgroundColor: 'white', color: '#111', padding: 16, marginTop: 14, borderRadius: 12 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 16 }}>
          <Text>Key stays in memory only.</Text>
          <TouchableOpacity onPress={() => changeKey('')}><Text style={{ color: '#005AC2' }}>Clear key</Text></TouchableOpacity>
        </View>
        <TouchableOpacity disabled={!valid}
          style={[styles.primaryButton, !valid && { opacity: 0.45 }]}
          onPress={() => { session.auth = { provider, key: key.trim() }; router.push('/scan'); }}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Scan Check</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7', // iOS System Gray 6
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20, // Reduced from 40
    paddingBottom: 10, // Reduced from 20
  },
  largeTitle: {
    fontSize: 34,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 0.37,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  scannerIcon: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  scanLine: {
    width: '60%',
    height: 4,
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  instruction: {
    fontSize: 17,
    lineHeight: 22,
    color: '#3C3C4399', // Secondary Label Color
    textAlign: 'center',
    maxWidth: 300,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    height: 56,
    borderRadius: 14, // Human Interface Guidelines often use 12-14 for large buttons
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
