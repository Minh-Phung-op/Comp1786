import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { auth } from '@/config/firebaseConfig';
import { deleteHike, deleteHikeByUser, getHikesByUser } from '@/db/hikes';
import type { Hike } from '@/types/type';

type Difficulty = 'Easy' | 'Medium' | 'Hard';
type TrailType = 'Loop' | 'Out-and-back' | 'Point-to-point';

type HikeUI = Hike;

const HikeListScreen: React.FC = () => {
  const router = useRouter();
  const [hikes, setHikes] = useState<HikeUI[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const mapHikeToUI = (hike: Hike): HikeUI => hike;

  const loadHikes = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser?.uid) {
        console.log('No user logged in, no hikes to load');
        setHikes([]);
        setLoading(false);
        return;
      }

      const hikesData = await getHikesByUser(currentUser.uid);
      const uiHikes = hikesData.map(mapHikeToUI);
      setHikes(uiHikes);
      console.log(`✅ Loaded ${uiHikes.length} hikes for user ${currentUser.uid}`);
    } catch (err) {
      console.error('Failed to load hikes from SQLite:', err);
      Alert.alert('Lỗi', 'Không thể tải hikes từ local DB.');
      setHikes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      console.log('🔄 HikeList focused - reloading hikes...');
      loadHikes();
    }, [loadHikes])
  );

  const getDifficultyColor = (difficulty: Difficulty) => {
    switch (difficulty) {
      case 'Easy': return '#10b981';
      case 'Medium': return '#f59e0b';
      case 'Hard': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const filteredHikes = hikes.filter(
    (hike) =>
      hike.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hike.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRemove = (hikeId: string, hikeName?: string) => {
    Alert.alert('Remove Hike', `Are you sure you want to remove "${hikeName}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteHike(hikeId);
            await loadHikes();
          } catch (err) {
            console.error('Failed to remove hike:', err);
            Alert.alert('Error', 'Failed to remove hike. Please try again.');
          }
        },
      },
    ]);
  };

  const handleRemoveAll = async () => {
    if (hikes.length === 0) {
      Alert.alert('No Hikes', 'There are no hikes to remove');
      return;
    }

    Alert.alert('Remove All Hikes', `Are you sure you want to remove all ${hikes.length} hikes?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove All',
        style: 'destructive',
        onPress: async () => {
          try {
            const currentUser = auth.currentUser;
            if (currentUser?.uid) {
              await deleteHikeByUser(currentUser.uid);
              await loadHikes();
            }
          } catch (err) {
            console.error('Failed to remove all hikes:', err);
            Alert.alert('Error', 'Failed to remove all hikes. Please try again.');
          }
        },
      },
    ]);
  };

  const handleViewObservation = (hikeId: string) => {
    router.push(`/${hikeId}/observation`);
  };

  const renderHikeItem = ({ item }: { item: HikeUI }) => (
    <View style={styles.hikeCard}>
      <View style={styles.hikeHeader}>
        <View style={styles.hikeHeaderLeft}>
          <Text style={styles.hikeName}>{item.name}</Text>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(item.difficulty) }]}>
            <Text style={styles.difficultyText}>{item.difficulty}</Text>
          </View>
        </View>
      </View>

      <View style={styles.hikeDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📍</Text>
          <Text style={styles.detailText}>{item.location}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📅</Text>
          <Text style={styles.detailText}>{item.date}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📏</Text>
          <Text style={styles.detailText}>{item.length.toFixed(1)} km</Text>
        </View>
        {item.trailType && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>🥾</Text>
            <Text style={styles.detailText}>{item.trailType}</Text>
          </View>
        )}
        {item.parking && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>🅿️</Text>
            <Text style={styles.detailText}>Parking available</Text>
          </View>
        )}
        {item.elevation && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>⛰️</Text>
            <Text style={styles.detailText}>{item.elevation.toLocaleString()}m</Text>
          </View>
        )}
      </View>

      {item.description && (
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => router.push(`/${item.id}/HikeEditScreen`)}
          activeOpacity={0.7}
        >
          <Text style={styles.editButtonText}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.removeButton]}
          onPress={() => handleRemove(item.id as string, item.name)}
          activeOpacity={0.7}
        >
          <Text style={styles.removeButtonText}>🗑️ Remove</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.observationButton]}
          onPress={() => handleViewObservation(item.id as string)}
          activeOpacity={0.7}
        >
          <Text style={styles.observationText}>📝 Observations</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search hikes by name or location..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={12}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.topActions}>
        {hikes.length > 0 && (
          <TouchableOpacity
            style={styles.removeAllButton}
            onPress={handleRemoveAll}
            activeOpacity={0.7}
          >
            <Text style={styles.removeAllButtonText}>🗑️ Remove All</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Loading your hikes...</Text>
        </View>
      ) : filteredHikes.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🥾</Text>
          <Text style={styles.emptyText}>
            {searchQuery ? 'No hikes found matching your search' : 'No hikes recorded yet'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredHikes}
          renderItem={renderHikeItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 12,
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
  topActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  removeAllButton: {
    flex: 1,
    backgroundColor: '#fef2f2',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeAllButtonText: {
    color: '#dc2626',
    fontSize: 16,
    fontWeight: '600',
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
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  hikeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  hikeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  hikeHeaderLeft: {
    flex: 1,
  },
  hikeName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 28,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  difficultyText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  hikeDetails: {
    marginBottom: 16,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 18,
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  detailText: {
    fontSize: 16,
    color: '#4b5563',
    fontWeight: '500',
    flex: 1,
  },
  description: {
    fontSize: 15,
    color: '#6b7280',
    lineHeight: 22,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  editButtonText: {
    color: '#475569',
    fontSize: 15,
    fontWeight: '600',
  },
  removeButton: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  removeButtonText: {
    color: '#dc2626',
    fontSize: 15,
    fontWeight: '600',
  },
  observationButton: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  observationText: {
    color: '#1e40af',
    fontSize: 15,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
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
    lineHeight: 24,
  },
  emptyButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 32,
    paddingVertical: 18,
    borderRadius: 16,
  },
  emptyButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
});

export default HikeListScreen;