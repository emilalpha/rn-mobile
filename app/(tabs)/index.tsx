import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapPicker, { LocationData } from '../../components/MapPicker';

export default function BookingScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [vehicleType, setVehicleType] = useState('');
  const [serviceDate, setServiceDate] = useState(new Date());
  const [serviceTime, setServiceTime] = useState(new Date());
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showVehicleTypeModal, setShowVehicleTypeModal] = useState(false);

  const vehicleTypes = ['Sedan', 'SUV', 'Pickup Truck', 'Van', 'Hatchback', 'Coupe'];

  const handleLocationSelect = (locationData: LocationData) => {
    setLocation(locationData);
    setIsMapVisible(false);
  };

  const handleFindServices = () => {
    // Validate that required fields are filled
    if (!vehicleType || !location) {
      console.log('Please fill in all required fields');
      return;
    }
    
    // Navigate to service selection page with booking data
    router.push({
      pathname: '/service-selection',
      params: {
        vehicleType,
        serviceDate: serviceDate.toISOString(),
        serviceTime: serviceTime.toISOString(),
        location: JSON.stringify(location),
      }
    } as any);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (time: Date) => {
    return time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>Book Car Wash Service</Text>
          <Text style={[styles.subtitle, { color: colors.icon }]}>Choose your service details and find available providers</Text>
        </View>

        <View style={[styles.bookingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {/* Vehicle Type */}
          <TouchableOpacity 
            style={[styles.inputContainer, { borderColor: colors.border }]}
            onPress={() => setShowVehicleTypeModal(true)}
          >
            <IconSymbol name="car" size={20} color={colors.primary} />
            <Text style={[styles.inputText, { color: vehicleType ? colors.text : colors.icon }]}>
              {vehicleType || 'Select Vehicle Type'}
            </Text>
            <IconSymbol name="chevron.right" size={16} color={colors.icon} />
          </TouchableOpacity>

          {/* Location */}
          <TouchableOpacity 
            style={[styles.inputContainer, { borderColor: colors.border }]}
            onPress={() => setIsMapVisible(true)}
          >
            <IconSymbol name="location" size={20} color={colors.primary} />
            <Text style={[styles.inputText, { color: location ? colors.text : colors.icon }]}>
              {location?.address || 'Choose Location'}
            </Text>
            <IconSymbol name="chevron.right" size={16} color={colors.icon} />
          </TouchableOpacity>

          {/* Service Date */}
          <TouchableOpacity 
            style={[styles.inputContainer, { borderColor: colors.border }]}
            onPress={() => setShowDatePicker(true)}
          >
            <IconSymbol name="calendar" size={20} color={colors.primary} />
            <Text style={[styles.inputText, { color: colors.text }]}>
              {formatDate(serviceDate)}
            </Text>
            <IconSymbol name="chevron.right" size={16} color={colors.icon} />
          </TouchableOpacity>

          {/* Service Time */}
          <TouchableOpacity 
            style={[styles.inputContainer, { borderColor: colors.border }]}
            onPress={() => setShowTimePicker(true)}
          >
            <IconSymbol name="clock" size={20} color={colors.primary} />
            <Text style={[styles.inputText, { color: colors.text }]}>
              {formatTime(serviceTime)}
            </Text>
            <IconSymbol name="chevron.right" size={16} color={colors.icon} />
          </TouchableOpacity>

          {/* Find Services Button */}
          <TouchableOpacity 
            style={[styles.bookButton, { backgroundColor: colors.primary }]}
            onPress={handleFindServices}
          >
            <IconSymbol name="magnifyingglass" size={20} color="white" />
            <Text style={styles.bookButtonText}>Find Services</Text>
          </TouchableOpacity>
        </View>

        {/* Popular Services */}
        <View style={styles.servicesSection}>
          <Text style={[styles.servicesTitle, { color: colors.text }]}>Popular Services</Text>
          <Text style={[styles.servicesDescription, { color: colors.icon }]}>
            You'll choose your specific service package after selecting a location and vehicle type
          </Text>
          <View style={styles.servicesRow}>
            {['Express Wash', 'Full Detail', 'Interior Clean', 'Wax & Polish'].map((service) => (
              <View 
                key={service}
                style={[styles.serviceChip, { backgroundColor: colors.secondary, borderColor: colors.primary }]}
              >
                <Text style={[styles.serviceText, { color: colors.primary }]}>{service}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Vehicle Type Modal */}
      <Modal
        visible={showVehicleTypeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowVehicleTypeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Vehicle Type</Text>
            {vehicleTypes.map((vehicle) => (
              <TouchableOpacity
                key={vehicle}
                style={[styles.modalItem, { borderBottomColor: colors.border }]}
                onPress={() => {
                  setVehicleType(vehicle);
                  setShowVehicleTypeModal(false);
                }}
              >
                <Text style={[styles.modalItemText, { color: colors.text }]}>{vehicle}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.modalCloseButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowVehicleTypeModal(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={serviceDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              setServiceDate(selectedDate);
            }
          }}
          minimumDate={new Date()}
        />
      )}

      {/* Time Picker */}
      {showTimePicker && (
        <DateTimePicker
          value={serviceTime}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (selectedTime) {
              setServiceTime(selectedTime);
            }
          }}
        />
      )}

      {/* Map Picker */}
      <MapPicker
        visible={isMapVisible}
        onClose={() => setIsMapVisible(false)}
        onSelectLocation={handleLocationSelect}
        title="Choose Location"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  header: {
    padding: 24,
    borderRadius: 24, // rounded-2xl
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  bookingCard: {
    padding: 20,
    borderRadius: 24, // rounded-2xl
    borderWidth: 1,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
  },
  inputText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  servicesSection: {
    marginBottom: 24,
  },
  servicesTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  servicesDescription: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  servicesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  serviceChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  serviceText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalItem: {
    padding: 16,
    borderBottomWidth: 1,
  },
  modalItemText: {
    fontSize: 16,
  },
  modalCloseButton: {
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    alignItems: 'center',
  },
  modalCloseText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
