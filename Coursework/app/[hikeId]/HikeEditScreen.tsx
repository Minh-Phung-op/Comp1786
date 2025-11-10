import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getHikeById, updateHike } from '@/db/hikes';

type Difficulty = 'Easy' | 'Medium' | 'Hard';
type TrailType = 'Loop' | 'Out-and-back' | 'Point-to-point';

const HikeEditScreen = () => {
  const router = useRouter();
  const { hikeId } = useLocalSearchParams<{ hikeId: string }>();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [parking, setParking] = useState(false);
  const [length, setLength] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [description, setDescription] = useState('');
  const [weather, setWeather] = useState('');
  const [elevation, setElevation] = useState('');
  const [trailType, setTrailType] = useState<TrailType>('Loop');
  const [groupSize, setGroupSize] = useState('');

  const loadHikeData = async () => {
    if (!hikeId) {
      Alert.alert('Error', 'Hike ID not found');
      router.back();
      return;
    }

    try {
      setLoading(true);
      const hike = await getHikeById(String(hikeId));

      if (!hike) {
        Alert.alert('Error', 'Hike not found');
        router.back();
        return;
      }

      setName(hike.name || '');
      setLocation(hike.location || '');
      setDate(hike.date || '');
      setParking(!!hike.parking);
      setLength(hike.length?.toString() || '');
      setDifficulty((hike.difficulty as Difficulty) || 'Easy');
      setDescription(hike.description || '');
      setWeather(hike.weather || '');
      setElevation(hike.elevation?.toString() || '');
      setTrailType((hike.trailType as TrailType) || 'Loop');
      setGroupSize(hike.groupSize?.toString() || '');

      console.log('✅ Loaded hike:', hike.name);
    } catch (err) {
      console.error('Failed to load hike:', err);
      Alert.alert('Error', 'Unable to load hike data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHikeData();
  }, [hikeId]);

  const handleSave = async () => {
    if (!name.trim() || !location.trim() || !date.trim() || !length.trim()) {
      Alert.alert('Error', 'Please fill in all required fields (*).');
      return;
    }

    const lengthNum = Number(length);
    if (isNaN(lengthNum) || lengthNum <= 0) {
      Alert.alert('Error', 'Length must be a number greater than 0');
      return;
    }

    setSaving(true);
    try {
      await updateHike(String(hikeId), {
        name: name.trim(),
        location: location.trim(),
        date: date.trim(),
        parking: !!parking,
        length: lengthNum,
        difficulty,
        description: description.trim() || undefined,
        weather: weather.trim() || undefined,
        elevation: elevation.trim() ? Number(elevation) : undefined,
        trailType,
        groupSize: groupSize.trim() ? Number(groupSize) : undefined,
      });

      Alert.alert('Success', 'Hike updated successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      console.error('Failed to update hike:', err);
      Alert.alert('Error', 'Failed to update hike. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const renderDifficultyButton = (diff: Difficulty) => (
    <TouchableOpacity
      key={diff}
      style={[
        styles.optionButton,
        difficulty === diff && styles.optionButtonActive,
      ]}
      onPress={() => setDifficulty(diff)}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.optionButtonText,
          difficulty === diff && styles.optionButtonTextActive,
        ]}
      >
        {diff}
      </Text>
    </TouchableOpacity>
  );

  const renderTrailTypeButton = (type: TrailType) => (
    <TouchableOpacity
      key={type}
      style={[
        styles.optionButton,
        trailType === type && styles.optionButtonActive,
      ]}
      onPress={() => setTrailType(type)}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.optionButtonText,
          trailType === type && styles.optionButtonTextActive,
        ]}
      >
        {type}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Loading hike data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backButton}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edit Hike</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Basic Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Hike name <Text style={styles.required}>*</Text></Text>
            <TextInput 
              style={styles.input} 
              value={name} 
              onChangeText={setName}
              placeholder="Enter hike name"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location <Text style={styles.required}>*</Text></Text>
            <TextInput 
              style={styles.input} 
              value={location} 
              onChangeText={setLocation}
              placeholder="Enter location"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date <Text style={styles.required}>*</Text></Text>
            <TextInput 
              style={styles.input} 
              value={date} 
              onChangeText={setDate}
              placeholder="DD/MM/YYYY"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Length (km) <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              value={length}
              onChangeText={setLength}
              placeholder="5.5"
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Difficulty <Text style={styles.required}>*</Text></Text>
            <View style={styles.optionsRow}>
              {renderDifficultyButton('Easy')}
              {renderDifficultyButton('Medium')}
              {renderDifficultyButton('Hard')}
            </View>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Has parking</Text>
            <Switch
              value={parking}
              onValueChange={setParking}
              trackColor={{ false: '#d1d5db', true: '#10b981' }}
              thumbColor={parking ? '#059669' : '#f3f4f6'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Additional Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Trail type</Text>
            <View style={styles.optionsRow}>
              {renderTrailTypeButton('Loop')}
              {renderTrailTypeButton('Out-and-back')}
              {renderTrailTypeButton('Point-to-point')}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Weather</Text>
            <TextInput 
              style={styles.input} 
              value={weather} 
              onChangeText={setWeather}
              placeholder="Sunny, light rain..."
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Elevation (m)</Text>
            <TextInput
              style={styles.input}
              value={elevation}
              onChangeText={setElevation}
              placeholder="800"
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Group size</Text>
            <TextInput
              style={styles.input}
              value={groupSize}
              onChangeText={setGroupSize}
              placeholder="4"
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Detailed description"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={1000}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>💾 Save changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  backButton: {
    padding: 12,
  },
  backButtonText: {
    fontSize: 20,
    color: '#3b82f6',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 60,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#ef4444',
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 16,
    color: '#111827',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  textArea: {
    minHeight: 120,
    paddingTop: 20,
    textAlignVertical: 'top',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    minHeight: 52,
  },
  optionButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  optionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  optionButtonTextActive: {
    color: '#ffffff',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  saveButton: {
    backgroundColor: '#10b981',
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
});

export default HikeEditScreen;
