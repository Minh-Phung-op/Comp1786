import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import DateTimePicker from '@react-native-community/datetimepicker';

import { auth } from '@/config/firebaseConfig';
import { createHike } from '@/db/hikes';
import type { Hike } from '@/types/type';

type Difficulty = 'Easy' | 'Medium' | 'Hard';
type TrailType = 'Loop' | 'Out-and-back' | 'Point-to-point';

const difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const trailTypes: TrailType[] = ['Loop', 'Out-and-back', 'Point-to-point'];

const AddHikeScreen: React.FC = () => {
  const router = useRouter();

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [parking, setParking] = useState(false);
  const [length, setLength] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [description, setDescription] = useState('');
  const [weather, setWeather] = useState('');
  const [elevation, setElevation] = useState('');
  const [trailType, setTrailType] = useState<TrailType | ''>('');
  const [groupSize, setGroupSize] = useState('');

  const [saving, setSaving] = useState(false);

  const formatDate = (dateObj: Date): string => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    if (selectedDate) {
      setSelectedDate(selectedDate);
      setDate(formatDate(selectedDate));
    }
  };

  const handleDatePress = () => {
    setShowDatePicker(true);
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter hike name');
      return false;
    }
    if (!location.trim()) {
      Alert.alert('Validation Error', 'Please enter location');
      return false;
    }
    if (!date.trim()) {
      Alert.alert('Validation Error', 'Please select a date');
      return false;
    }
    if (!length || Number.isNaN(Number(length)) || parseFloat(length) <= 0) {
      Alert.alert('Validation Error', 'Please enter valid length (km)');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert('Error', 'You must be logged in to add a hike');
      router.replace('/(auth)/Login');
      return;
    }

    if (!currentUser.uid || currentUser.uid.trim() === '') {
      Alert.alert('Error', 'Invalid user session. Please log in again.');
      router.replace('/(auth)/Login');
      return;
    }

    console.log('Saving hike for user:', currentUser.uid);

    setSaving(true);
    try {
      const payload: Omit<Hike, 'id' | 'createdAt'> = {
        userId: currentUser.uid,
        name: name.trim(),
        location: location.trim(),
        date: date.trim(),
        parking: parking,
        length: parseFloat(length),
        difficulty,
        description: description.trim() || undefined,
        weather: weather.trim() || undefined,
        elevation: elevation ? Number(elevation) : undefined,
        trailType: trailType ? (trailType as TrailType) : undefined,
        groupSize: groupSize ? parseInt(groupSize, 10) : undefined,
      };

      const id = await createHike(payload);
      console.log('✅ Hike created with id:', id);

      Alert.alert('Success', 'Hike added successfully!', [
        {
          text: 'OK',
          onPress: () => {
            resetForm();
            router.replace('/(tabs)');
          },
        },
      ]);
    } catch (err: any) {
      console.error('❌ Error saving hike:', err);
      
      if (err.message?.includes('NOT NULL')) {
        Alert.alert('Error', 'Missing required information. Please try again.');
      } else if (err.message?.includes('UNIQUE')) {
        Alert.alert('Error', 'A hike with this name, location, and date already exists.');
      } else {
        Alert.alert('Error', 'Failed to save hike. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setName('');
    setLocation('');
    setDate('');
    setSelectedDate(new Date());
    setParking(false);
    setLength('');
    setDifficulty('Easy');
    setDescription('');
    setWeather('');
    setElevation('');
    setTrailType('');
    setGroupSize('');
  };

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case 'Easy':
        return '#10b981';
      case 'Medium':
        return '#f59e0b';
      case 'Hard':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.back()}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Hike</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Required Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Hike Name <Text style={styles.required}>*</Text>
            </Text>
            <TextInput 
              style={styles.input} 
              placeholder="e.g., Ba Vi Mountain Trail" 
              value={name} 
              onChangeText={setName} 
              maxLength={100}
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Location <Text style={styles.required}>*</Text>
            </Text>
            <TextInput 
              style={styles.input} 
              placeholder="e.g., Ba Vi, Hanoi" 
              value={location} 
              onChangeText={setLocation} 
              maxLength={100}
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Date <Text style={styles.required}>*</Text>
            </Text>
            <TouchableOpacity 
              style={styles.datePickerButton} 
              onPress={handleDatePress}
              activeOpacity={0.7}
            >
              <Text style={[styles.datePickerText, !date && styles.datePickerPlaceholder]}>
                {date || 'Select date'}
              </Text>
              <Text style={styles.calendarIcon}>📅</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date(2100, 11, 31)}
                minimumDate={new Date(2000, 0, 1)}
              />
            )}
            {Platform.OS === 'ios' && showDatePicker && (
              <TouchableOpacity 
                style={styles.doneButton} 
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Length (km) <Text style={styles.required}>*</Text>
            </Text>
            <TextInput 
              style={styles.input} 
              placeholder="e.g., 12.5" 
              value={length} 
              onChangeText={setLength} 
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Difficulty <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.difficultyContainer}>
              {difficulties.map((diff) => (
                <TouchableOpacity
                  key={diff}
                  style={[
                    styles.difficultyButton,
                    difficulty === diff && {
                      backgroundColor: getDifficultyColor(diff),
                      borderColor: getDifficultyColor(diff),
                    },
                  ]}
                  onPress={() => setDifficulty(diff)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.difficultyButtonText, 
                    difficulty === diff && styles.difficultyButtonTextActive
                  ]}>
                    {diff}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabelContainer}>
                <Text style={styles.label}>Parking Available</Text>
                <Text style={styles.hint}>Is there parking at the trailhead?</Text>
              </View>
              <Switch 
                value={parking} 
                onValueChange={setParking} 
                trackColor={{ false: '#d1d5db', true: '#93c5fd' }} 
                thumbColor={parking ? '#3b82f6' : '#f3f4f6'}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Optional Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Trail Type</Text>
            <View style={styles.trailTypeContainer}>
              <TouchableOpacity 
                style={[styles.trailTypeButton, !trailType && styles.trailTypeButtonActive]} 
                onPress={() => setTrailType('')}
                activeOpacity={0.7}
              >
                <Text style={[styles.trailTypeButtonText, !trailType && styles.trailTypeButtonTextActive]}>
                  None
                </Text>
              </TouchableOpacity>
              {trailTypes.map((type) => (
                <TouchableOpacity 
                  key={type} 
                  style={[styles.trailTypeButton, trailType === type && styles.trailTypeButtonActive]} 
                  onPress={() => setTrailType(type)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.trailTypeButtonText, trailType === type && styles.trailTypeButtonTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Elevation (meters)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="e.g., 1296" 
              value={elevation} 
              onChangeText={setElevation} 
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Group Size</Text>
            <TextInput 
              style={styles.input} 
              placeholder="e.g., 4" 
              value={groupSize} 
              onChangeText={setGroupSize} 
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Weather</Text>
            <TextInput 
              style={styles.input} 
              placeholder="e.g., Sunny, Cloudy, Rainy" 
              value={weather} 
              onChangeText={setWeather} 
              maxLength={50}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput 
              style={[styles.input, styles.textArea]} 
              placeholder="Share your experience, trail conditions, tips..." 
              value={description} 
              onChangeText={setDescription} 
              multiline 
              numberOfLines={4} 
              textAlignVertical="top" 
              maxLength={500}
            />
            <Text style={styles.charCount}>{description.length}/500</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={[styles.saveButton, saving && styles.saveButtonDisabled]} 
          onPress={handleSave} 
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>💾 Save Hike</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6b7280',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 44,
    height: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  section: {
    backgroundColor: '#ffffff',
    marginTop: 12,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#ef4444',
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
  },
  datePickerButton: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  datePickerText: {
    fontSize: 16,
    color: '#111827',
  },
  datePickerPlaceholder: {
    color: '#9ca3af',
  },
  calendarIcon: {
    fontSize: 20,
  },
  doneButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  doneButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  textArea: {
    height: 100,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  charCount: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
    marginTop: 4,
  },
  difficultyContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  difficultyButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  difficultyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  difficultyButtonTextActive: {
    color: '#ffffff',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabelContainer: {
    flex: 1,
  },
  trailTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  trailTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  trailTypeButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  trailTypeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  trailTypeButtonTextActive: {
    color: '#ffffff',
  },
  bottomActions: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  saveButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
});

export default AddHikeScreen;