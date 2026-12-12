import { Redirect, Stack } from 'expo-router';
import { View, Text, StyleSheet, Image, ScrollView, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import { prepareImage } from '../services/imageUtils';
import { extractCheckData } from '../services/ocr';
import { CheckData } from '../types';
import { ResultCard } from '../components/ResultCard';
import * as Clipboard from 'expo-clipboard';
import { StatusBar } from 'expo-status-bar';

import { session } from '../constants/Config';

export default function ResultsScreen() {
  const [capture] = useState(() => session.capture);
  const imageUri = capture?.uri;
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CheckData | null>(null);
  useEffect(() => {
    const auth = session.auth;
    if (!capture || !auth) return;
    session.capture = undefined;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(() => {
      controller.abort();
      setError('Analysis timed out. Please try again.');
      setLoading(false);
    }, 45000);
    async function analyze() {
      try {
        const image = await prepareImage(capture!);
        if (signal.aborted) return;
        const result = await extractCheckData(image, auth!, signal);
        if (!signal.aborted) setData(result);
      } catch (err) {
        if (!signal.aborted) setError(err instanceof Error ? err.message : 'Analysis failed');
      } finally {
        clearTimeout(timer);
        if (!signal.aborted) setLoading(false);
      }
    }
    void analyze();
    return () => { clearTimeout(timer); controller.abort(); };
  }, [capture, attempt]);

  if (!capture || !session.auth) return <Redirect href="/" />;

  const copyJson = async () => {
    if (data) {
      await Clipboard.setStringAsync(JSON.stringify(data, null, 2));
      Alert.alert('Copied', 'JSON data copied to clipboard');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ 
        title: 'Results',
        headerLargeTitle: false, // Switch to standard to save space if requested
        headerStyle: { backgroundColor: '#F2F2F7' },
        headerShadowVisible: true,
      }} />

      <ScrollView contentContainerStyle={styles.content}>
        
        {imageUri && typeof imageUri === 'string' && (
          <View style={styles.imageContainer}>
             <Image 
                source={{ uri: imageUri }} 
                style={styles.previewImage} 
                resizeMode="contain"
              />
          </View>
        )}

        {loading && (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#8E8E93" />
            <Text style={styles.loadingText}>Reading check with {session.auth.provider}…</Text>
          </View>
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>Analysis Failed</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => { setLoading(true); setError(null); setAttempt(n => n + 1); }}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && data && (
          <>
            <ResultCard data={data} />
            
            <TouchableOpacity style={styles.copyButton} onPress={copyJson}>
              <Text style={styles.copyButtonText}>Copy JSON</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    paddingBottom: 40,
  },
  imageContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
    height: 160,
    backgroundColor: '#E5E5EA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  centerContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
    color: '#8E8E93',
  },
  errorContainer: {
    margin: 16,
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  errorText: {
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  copyButton: {
    marginTop: 20,
    marginHorizontal: 16,
    backgroundColor: '#E5E5EA',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  copyButtonText: {
    color: '#007AFF',
    fontSize: 17,
    fontWeight: '600',
  }
});
