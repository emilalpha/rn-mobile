import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import MapPicker, { LocationData } from './MapPicker';

/**
 * BookingScreen Component
 * 
 * A friendly booking form for service hiring with start/end locations and times.
 * Features a teal color theme, date/time pickers, and confirmation modal on submit.
 */
export default function BookingScreen() {
  // Form state management
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  
  // Location geocode data
  const [startLocationData, setStartLocationData] = useState<LocationData | null>(null);
  const [endLocationData, setEndLocationData] = useState<LocationData | null>(null);
  
  // Map picker visibility states
  const [showStartMapPicker, setShowStartMapPicker] = useState(false);
  const [showEndMapPicker, setShowEndMapPicker] = useState(false);
  
  // Date and Time states
  const [startDate, setStartDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  
  // Picker visibility states
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  
  // Modal visibility state
  const [isModalVisible, setIsModalVisible] = useState(false);

  /**
   * Format date to readable string
   */
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  /**
   * Format time to readable string
   */
  const formatTime = (time: Date) => {
    return time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  /**
   * Handle date change for pickers
   */
  const onStartDateChange = (event: any, selectedDate?: Date) => {
    setShowStartDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };

  const onStartTimeChange = (event: any, selectedTime?: Date) => {
    setShowStartTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setStartTime(selectedTime);
    }
  };

  const onEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEndDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  const onEndTimeChange = (event: any, selectedTime?: Date) => {
    setShowEndTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setEndTime(selectedTime);
    }
  };

  /**
   * Handles booking confirmation
   * Opens modal with entered details
   */
  const handleConfirmBooking = () => {
    // Basic validation - ensure all fields are filled
    if (startLocation && endLocation) {
      setIsModalVisible(true);
    }
  };

  /**
   * Handle start location selection from map
   */
  const handleStartLocationSelect = (location: LocationData) => {
    setStartLocationData(location);
    setStartLocation(location.address);
    setShowStartMapPicker(false);
  };

  /**
   * Handle end location selection from map
   */
  const handleEndLocationSelect = (location: LocationData) => {
    setEndLocationData(location);
    setEndLocation(location.address);
    setShowEndMapPicker(false);
  };

  /**
   * Closes the confirmation modal
   */
  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View className="mb-8 mt-4">
          <Text className="text-3xl font-bold text-gray-800 mb-2">
            Book a Service
          </Text>
          <Text className="text-base text-gray-600">
            Enter your pickup and drop-off details below
          </Text>
        </View>

        {/* Start Location Section */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            Start Location
          </Text>
          <TextInput
            className="bg-white rounded-xl px-4 py-4 text-base text-gray-800 border border-gray-200 shadow-sm"
            placeholder="Enter starting point"
            placeholderTextColor="#9CA3AF"
            value={startLocation}
            onChangeText={setStartLocation}
          />
          <TouchableOpacity
            className="bg-teal-500 rounded-xl px-4 py-3 mt-2 flex-row items-center justify-center"
            onPress={() => setShowStartMapPicker(true)}
            activeOpacity={0.7}
          >
            <Text className="text-white text-sm font-semibold">
              📍 Pin on Map
            </Text>
          </TouchableOpacity>
          {startLocationData && (
            <View className="mt-2 bg-teal-50 rounded-lg px-3 py-2">
              <Text className="text-xs text-teal-700">
                Coordinates: {startLocationData.latitude.toFixed(6)}, {startLocationData.longitude.toFixed(6)}
              </Text>
            </View>
          )}
        </View>

        {/* Start Date Section */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            Start Date
          </Text>
          <TouchableOpacity
            className="bg-white rounded-xl px-4 py-4 border border-gray-200 shadow-sm"
            onPress={() => setShowStartDatePicker(true)}
            activeOpacity={0.7}
          >
            <Text className="text-base text-gray-800">
              📅 {formatDate(startDate)}
            </Text>
          </TouchableOpacity>
          {showStartDatePicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onStartDateChange}
              minimumDate={new Date()}
            />
          )}
        </View>

        {/* Start Time Section */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            Start Time
          </Text>
          <TouchableOpacity
            className="bg-white rounded-xl px-4 py-4 border border-gray-200 shadow-sm"
            onPress={() => setShowStartTimePicker(true)}
            activeOpacity={0.7}
          >
            <Text className="text-base text-gray-800">
              🕐 {formatTime(startTime)}
            </Text>
          </TouchableOpacity>
          {showStartTimePicker && (
            <DateTimePicker
              value={startTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onStartTimeChange}
            />
          )}
        </View>

        {/* End Location Section */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            End Location
          </Text>
          <TextInput
            className="bg-white rounded-xl px-4 py-4 text-base text-gray-800 border border-gray-200 shadow-sm"
            placeholder="Enter destination"
            placeholderTextColor="#9CA3AF"
            value={endLocation}
            onChangeText={setEndLocation}
          />
          <TouchableOpacity
            className="bg-teal-500 rounded-xl px-4 py-3 mt-2 flex-row items-center justify-center"
            onPress={() => setShowEndMapPicker(true)}
            activeOpacity={0.7}
          >
            <Text className="text-white text-sm font-semibold">
              📍 Pin on Map
            </Text>
          </TouchableOpacity>
          {endLocationData && (
            <View className="mt-2 bg-teal-50 rounded-lg px-3 py-2">
              <Text className="text-xs text-teal-700">
                Coordinates: {endLocationData.latitude.toFixed(6)}, {endLocationData.longitude.toFixed(6)}
              </Text>
            </View>
          )}
        </View>

        {/* End Date Section */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            End Date
          </Text>
          <TouchableOpacity
            className="bg-white rounded-xl px-4 py-4 border border-gray-200 shadow-sm"
            onPress={() => setShowEndDatePicker(true)}
            activeOpacity={0.7}
          >
            <Text className="text-base text-gray-800">
              📅 {formatDate(endDate)}
            </Text>
          </TouchableOpacity>
          {showEndDatePicker && (
            <DateTimePicker
              value={endDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onEndDateChange}
              minimumDate={startDate}
            />
          )}
        </View>

        {/* End Time Section */}
        <View className="mb-8">
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            End Time
          </Text>
          <TouchableOpacity
            className="bg-white rounded-xl px-4 py-4 border border-gray-200 shadow-sm"
            onPress={() => setShowEndTimePicker(true)}
            activeOpacity={0.7}
          >
            <Text className="text-base text-gray-800">
              🕐 {formatTime(endTime)}
            </Text>
          </TouchableOpacity>
          {showEndTimePicker && (
            <DateTimePicker
              value={endTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onEndTimeChange}
            />
          )}
        </View>

        {/* Confirm Booking Button */}
        <TouchableOpacity
          className="bg-teal-500 rounded-xl py-4 px-6 shadow-lg active:bg-teal-600"
          onPress={handleConfirmBooking}
          activeOpacity={0.8}
        >
          <Text className="text-white text-center text-lg font-bold">
            Confirm Booking
          </Text>
        </TouchableOpacity>

        {/* Extra spacing at bottom for better UX */}
        <View className="h-8" />
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <View className="flex-1 justify-center items-center bg-black/50 px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            {/* Modal Header */}
            <View className="items-center mb-6">
              <View className="bg-teal-100 rounded-full w-16 h-16 items-center justify-center mb-4">
                <Text className="text-teal-600 text-3xl font-bold">✓</Text>
              </View>
              <Text className="text-2xl font-bold text-gray-800 mb-2">
                Booking Confirmed!
              </Text>
              <Text className="text-sm text-gray-600 text-center">
                Your service has been successfully booked
              </Text>
            </View>

            {/* Booking Details */}
            <View className="bg-gray-50 rounded-xl p-4 mb-6">
              {/* Start Location */}
              <View className="mb-3">
                <Text className="text-xs font-semibold text-teal-700 mb-1">
                  FROM
                </Text>
                <Text className="text-base text-gray-800 font-medium">
                  {startLocation}
                </Text>
                {startLocationData && (
                  <Text className="text-xs text-gray-500 mt-1">
                    📍 {startLocationData.latitude.toFixed(6)}, {startLocationData.longitude.toFixed(6)}
                  </Text>
                )}
                <Text className="text-sm text-gray-600 mt-1">
                  📅 {formatDate(startDate)} at {formatTime(startTime)}
                </Text>
              </View>

              {/* Divider */}
              <View className="border-t border-gray-200 my-3" />

              {/* End Location */}
              <View>
                <Text className="text-xs font-semibold text-teal-700 mb-1">
                  TO
                </Text>
                <Text className="text-base text-gray-800 font-medium">
                  {endLocation}
                </Text>
                {endLocationData && (
                  <Text className="text-xs text-gray-500 mt-1">
                    📍 {endLocationData.latitude.toFixed(6)}, {endLocationData.longitude.toFixed(6)}
                  </Text>
                )}
                <Text className="text-sm text-gray-600 mt-1">
                  📅 {formatDate(endDate)} at {formatTime(endTime)}
                </Text>
              </View>
            </View>

            {/* Close Button */}
            <TouchableOpacity
              className="bg-teal-500 rounded-xl py-4 px-6 active:bg-teal-600"
              onPress={handleCloseModal}
              activeOpacity={0.8}
            >
              <Text className="text-white text-center text-base font-bold">
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Start Location Map Picker */}
      <MapPicker
        visible={showStartMapPicker}
        onClose={() => setShowStartMapPicker(false)}
        onSelectLocation={handleStartLocationSelect}
        initialLocation={startLocationData || undefined}
        title="Select Start Location"
      />

      {/* End Location Map Picker */}
      <MapPicker
        visible={showEndMapPicker}
        onClose={() => setShowEndMapPicker(false)}
        onSelectLocation={handleEndLocationSelect}
        initialLocation={endLocationData || undefined}
        title="Select End Location"
      />
    </KeyboardAvoidingView>
  );
}
