import React, { useState } from 'react';
import {
    Alert,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface MapPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectLocation: (location: LocationData) => void;
  initialLocation?: LocationData;
  title?: string;
}

export interface LocationData {
  address: string;
  latitude: number;
  longitude: number;
}

/**
 * MapPicker Component (Web Version - Fallback)
 * 
 * Provides a simple web fallback when Leaflet cannot be loaded
 */
export default function MapPicker({
  visible,
  onClose,
  onSelectLocation,
  initialLocation,
  title = 'Select Location',
}: MapPickerProps) {
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(initialLocation || null);
  
  const [address, setAddress] = useState<string>(initialLocation?.address || '');
  const [manualInput, setManualInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchSuggestions, setSearchSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  /**
   * Search for places using Nominatim API
   */
  const searchPlaces = async (query: string) => {
    if (query.length < 3) {
      setSearchSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      );
      const data = await response.json();
      
      setSearchSuggestions(data);
      setShowSuggestions(data.length > 0);
    } catch (error) {
      console.error('Error searching places:', error);
    } finally {
      setIsSearching(false);
    }
  };

  /**
   * Handle search input change with debouncing
   */
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    
    // Debounce search
    const timeoutId = setTimeout(() => {
      searchPlaces(value);
    }, 300);
    
    return () => clearTimeout(timeoutId);
  };

  /**
   * Handle suggestion selection
   */
  const handleSuggestionSelect = (suggestion: any) => {
    const lat = parseFloat(suggestion.lat);
    const lng = parseFloat(suggestion.lon);
    
    setSelectedLocation({ latitude: lat, longitude: lng });
    setAddress(suggestion.display_name);
    setSearchQuery(suggestion.display_name);
    setShowSuggestions(false);
    setSearchSuggestions([]);
  };

  /**
   * Confirm selected location
   */
  const handleConfirm = () => {
    if (selectedLocation) {
      onSelectLocation({
        address: address || manualInput || 'Selected location',
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      });
      onClose();
    } else {
      Alert.alert('No Location Selected', 'Please enter a location.');
    }
  };

  /**
   * Use current location (browser geolocation)
   */
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setSelectedLocation({ latitude, longitude });
          setAddress(`Current Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        },
        (error) => {
          console.error('Error getting location:', error);
          Alert.alert('Location Error', 'Unable to get your current location.');
        }
      );
    } else {
      Alert.alert('Location Error', 'Geolocation is not supported by this browser.');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Text style={styles.headerButtonText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity onPress={handleConfirm} style={styles.headerButton}>
            <Text style={[styles.headerButtonText, styles.confirmText]}>Confirm</Text>
          </TouchableOpacity>
        </View>

        {/* Web Fallback Content */}
        <View style={styles.contentContainer}>
          <View style={styles.fallbackContainer}>
            <Text style={styles.fallbackTitle}>Location Selection</Text>
            <Text style={styles.fallbackSubtitle}>
              Search for places or enter coordinates manually
            </Text>
            
            {/* Search Input with Autocomplete */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Search for a place:</Text>
              <View style={{ position: 'relative' }}>
                <input
                  style={{
                    width: '100%',
                    border: '1px solid #D1D5DB',
                    borderRadius: '6px',
                    padding: '12px 16px',
                    fontSize: '16px',
                    backgroundColor: '#fff',
                  }}
                  type="text"
                  placeholder="Search for places..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => setShowSuggestions(searchSuggestions.length > 0)}
                />
                {isSearching && (
                  <div style={{
                    position: 'absolute',
                    right: '12px',
                    top: '12px',
                    fontSize: '16px',
                  }}>
                    🔍
                  </div>
                )}
                
                {/* Search Suggestions */}
                {showSuggestions && searchSuggestions.length > 0 && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: '#fff',
                    border: '1px solid #D1D5DB',
                    borderTop: 'none',
                    borderRadius: '0 0 6px 6px',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    zIndex: 1000,
                  }}>
                    {searchSuggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        style={{
                          padding: '12px 16px',
                          borderBottom: index < searchSuggestions.length - 1 ? '1px solid #f3f4f6' : 'none',
                          cursor: 'pointer',
                          fontSize: '14px',
                          color: '#1F2937',
                        }}
                        onClick={() => handleSuggestionSelect(suggestion)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f9fafb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#fff';
                        }}
                      >
                        📍 {suggestion.display_name}
                      </div>
                    ))}
                  </div>
                )}
              </View>
            </View>

            {/* Current Location Button */}
            <TouchableOpacity 
              style={styles.locationButton}
              onPress={getCurrentLocation}
            >
              <Text style={styles.locationButtonText}>📍 Use Current Location</Text>
            </TouchableOpacity>

            {/* Manual Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Or enter coordinates manually:</Text>
              <View style={styles.coordInputs}>
                <View style={styles.coordRow}>
                  <Text style={styles.coordLabel}>Latitude:</Text>
                  <input
                    style={{
                      flex: 1,
                      border: '1px solid #D1D5DB',
                      borderRadius: '6px',
                      padding: '12px 16px',
                      fontSize: '16px',
                      backgroundColor: '#fff',
                    }}
                    type="number"
                    step="any"
                    placeholder="37.78825"
                    value={selectedLocation?.latitude || ''}
                    onChange={(e) => setSelectedLocation(prev => ({
                      latitude: parseFloat(e.target.value) || 0,
                      longitude: prev?.longitude || 0
                    }))}
                  />
                </View>
                <View style={styles.coordRow}>
                  <Text style={styles.coordLabel}>Longitude:</Text>
                  <input
                    style={{
                      flex: 1,
                      border: '1px solid #D1D5DB',
                      borderRadius: '6px',
                      padding: '12px 16px',
                      fontSize: '16px',
                      backgroundColor: '#fff',
                    }}
                    type="number"
                    step="any"
                    placeholder="-122.4324"
                    value={selectedLocation?.longitude || ''}
                    onChange={(e) => setSelectedLocation(prev => ({
                      latitude: prev?.latitude || 0,
                      longitude: parseFloat(e.target.value) || 0
                    }))}
                  />
                </View>
              </View>
            </View>

            {/* Address Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Address/Description:</Text>
              <input
                style={{
                  width: '100%',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  padding: '12px 16px',
                  fontSize: '16px',
                  backgroundColor: '#fff',
                }}
                type="text"
                placeholder="Enter address or location description"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
              />
            </View>
          </View>
        </View>

        {/* Selected Location Display */}
        {selectedLocation && (
          <View style={styles.addressContainer}>
            <Text style={styles.addressLabel}>Selected Location:</Text>
            <Text style={styles.addressText}>
              {address || manualInput || 'Custom location'}
            </Text>
            <Text style={styles.coordinatesText}>
              📍 {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
            </Text>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            Use current location or enter coordinates manually
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 15,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  headerButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  headerButtonText: {
    fontSize: 16,
    color: '#6B7280',
  },
  confirmText: {
    color: '#14B8A6',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackContainer: {
    width: '90%',
    maxWidth: 400,
    padding: 24,
    alignItems: 'center',
  },
  fallbackTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  fallbackSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
    textAlign: 'center',
  },
  locationButton: {
    backgroundColor: '#14B8A6',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 32,
    width: '100%',
    alignItems: 'center',
  },
  locationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  coordInputs: {
    gap: 12,
  },
  coordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  coordLabel: {
    fontSize: 14,
    color: '#6B7280',
    width: 80,
  },
  addressContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  addressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#14B8A6',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 4,
  },
  coordinatesText: {
    fontSize: 14,
    color: '#6B7280',
  },
  instructionsContainer: {
    backgroundColor: '#F0FDFA',
    padding: 12,
    alignItems: 'center',
  },
  instructionsText: {
    fontSize: 14,
    color: '#14B8A6',
    textAlign: 'center',
  },
});