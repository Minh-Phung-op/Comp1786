import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createObservation, deleteObservation, getObservationsByHike, updateObservation } from '@/db/observations';
import type { Observation } from '@/types/type';

type ObsUI = Observation & { id: string; createdAt: number; timeDisplay: string };

export default function ObservationApp() {
  const { hikeId } = useLocalSearchParams<{ hikeId: string }>();
  const router = useRouter();

  const [currentScreen, setCurrentScreen] = useState<'list' | 'add'>('list');
  const [observations, setObservations] = useState<ObsUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingObservation, setEditingObservation] = useState<Observation | null>(null);

  const [formData, setFormData] = useState({
    observation: '',
    time: '',
    comments: '',
  });

  const loadObservations = useCallback(async () => {
    if (!hikeId) {
      setObservations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const obsData = await getObservationsByHike(String(hikeId));

      const uiObservations: ObsUI[] = obsData.map((obs, idx) => {
        const ensuredCreatedAt = obs.createdAt ?? Date.now();
        const ensuredId = (obs.id ?? `${hikeId}-${idx}-${ensuredCreatedAt}`).toString();
        return {
          ...obs,
          id: ensuredId,
          createdAt: ensuredCreatedAt,
          timeDisplay:
            obs.time ||
            new Date(ensuredCreatedAt)
              .toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
              .replace(/\s/g, ''),
        };
      });

      uiObservations.sort((a, b) => b.createdAt - a.createdAt);
      setObservations(uiObservations);
      console.log(`✅ Loaded ${uiObservations.length} observations for hike ${hikeId}`);
    } catch (err) {
      console.error('SQLite load observations error:', err);
      Alert.alert('Error', 'Failed to load observations.');
      setObservations([]);
    } finally {
      setLoading(false);
    }
  }, [hikeId]);

  useEffect(() => {
    loadObservations();
  }, [loadObservations]);

  const filteredObservations = observations.filter(
    (item) =>
      item.observation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.comments && item.comments.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const nowHHMM = () =>
    new Date()
      .toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      .replace(/\s/g, '');

  const resetForm = () => {
    setFormData({ observation: '', time: '', comments: '' });
    setEditingObservation(null);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this observation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteObservation(id);
            await loadObservations();
            Alert.alert('Success', 'Observation deleted successfully.');
          } catch (err) {
            console.error('Delete observation error:', err);
            Alert.alert('Error', 'Failed to delete observation.');
          }
        },
      },
    ]);
  };

  const handleEdit = (item: ObsUI) => {
    setEditingObservation({
      id: item.id,
      hikeId: item.hikeId,
      observation: item.observation,
      time: item.time,
      comments: item.comments,
      createdAt: item.createdAt,
    });
    setFormData({
      observation: item.observation,
      time: item.time || '',
      comments: item.comments || '',
    });
    setCurrentScreen('add');
  };

  const handleSubmit = async () => {
    const obsText = formData.observation.trim();
    if (!obsText) {
      Alert.alert('Error', 'Please enter observation details.');
      return;
    }

    if (!hikeId) {
      Alert.alert('Error', 'Hike ID not found.');
      return;
    }

    const timeValue = formData.time.trim() || nowHHMM();

    try {
      if (editingObservation) {
        await updateObservation(editingObservation.id!, {
          observation: obsText,
          time: timeValue,
          comments: formData.comments.trim() || undefined,
        });
        Alert.alert('Success', 'Observation updated successfully.');
      } else {
        await createObservation({
          hikeId: String(hikeId),
          observation: obsText,
          time: timeValue,
          comments: formData.comments.trim() || undefined,
        });
        Alert.alert('Success', 'New observation added successfully.');
      }

      resetForm();
      setCurrentScreen('list');
      await loadObservations();
    } catch (err) {
      console.error('Observation save error:', err);
      Alert.alert('Error', 'Failed to save observation. Please try again.');
    }
  };

  const handleCancel = () => {
    resetForm();
    setCurrentScreen('list');
  };

  if (currentScreen === 'list') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📝 Observations</Text>
          <Text style={styles.headerSubtitle}>{observations.length} items</Text>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search observations..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
            >
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#10b981" />
            <Text style={styles.loadingText}>Loading observations...</Text>
          </View>
        ) : (
          <FlatList<ObsUI>
            data={filteredObservations}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.timeContainer}>
                    <Text style={styles.timeIcon}>🕐</Text>
                    <Text style={styles.timeText}>{item.timeDisplay}</Text>
                  </View>
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.editButton}
                      onPress={() => handleEdit(item)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.editIcon}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => handleDelete(item.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.deleteIcon}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.observationText}>{item.observation}</Text>

                {item.comments && (
                  <View style={styles.commentsContainer}>
                    <Text style={styles.commentsLabel}>💬 Notes:</Text>
                    <Text style={styles.commentsText}>{item.comments}</Text>
                  </View>
                )}

                <Text style={styles.timestamp}>
                  {new Date(item.createdAt).toLocaleString('en-US', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>👀</Text>
                <Text style={styles.emptyText}>
                  {searchQuery ? 'No results found' : 'No observations yet'}
                </Text>
              </View>
            }
          />
        )}

        <TouchableOpacity
          style={styles.fab}
          onPress={() => setCurrentScreen('add')}
          activeOpacity={0.8}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.formHeader}>
        <TouchableOpacity
          onPress={handleCancel}
          style={styles.backButton}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.formHeaderTitle}>
          {editingObservation ? 'Edit Observation' : 'Add New Observation'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.formContainer}
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>
            Observation Details <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={[styles.formInput, styles.textArea]}
            placeholder="Describe what you observed..."
            value={formData.observation}
            onChangeText={(text) => setFormData({ ...formData, observation: text })}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={1000}
            returnKeyType="next"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Time</Text>
          <TextInput
            style={styles.formInput}
            placeholder="HH:MM (leave blank to use current time)"
            value={formData.time}
            onChangeText={(text) => setFormData({ ...formData, time: text })}
            keyboardType="numeric"
            returnKeyType="next"
          />
          <Text style={styles.formHint}>Leave blank to use the current time</Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Notes</Text>
          <TextInput
            style={[styles.formInput, styles.textArea]}
            placeholder="Add any notes or additional details..."
            value={formData.comments}
            onChangeText={(text) => setFormData({ ...formData, comments: text })}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={500}
            returnKeyType="done"
          />
        </View>

        <View style={styles.formActions}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>
              {editingObservation ? 'Update' : 'Add'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#10b981',
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.9,
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    margin: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 12,
    color: '#6b7280',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    paddingVertical: 2,
  },
  clearIcon: {
    fontSize: 20,
    color: '#9ca3af',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  timeIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
  },
  editIcon: {
    fontSize: 20,
    color: '#475569',
  },
  deleteButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fef2f2',
  },
  deleteIcon: {
    fontSize: 20,
    color: '#dc2626',
  },
  observationText: {
    fontSize: 17,
    color: '#111827',
    lineHeight: 24,
    marginBottom: 12,
    fontWeight: '500',
  },
  commentsContainer: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  commentsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  commentsText: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
  },
  timestamp: {
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 18,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
    fontWeight: '500',
    lineHeight: 26,
  },
  emptyButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
  },
  emptyButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#10b981',
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  fabIcon: {
    fontSize: 36,
    color: '#ffffff',
    fontWeight: '300',
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#10b981',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  backButton: {
    padding: 12,
  },
  backIcon: {
    fontSize: 24,
    color: '#ffffff',
  },
  formHeaderTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  placeholder: {
    width: 48,
    height: 48,
  },
  formContainer: {
    flex: 1,
  },
  formGroup: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  required: {
    color: '#ef4444',
  },
  formInput: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  formHint: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    fontStyle: 'italic',
  },
  formActions: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cancelButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#6b7280',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#10b981',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  submitButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
  },
});

