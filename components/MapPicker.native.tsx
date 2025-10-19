import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Keyboard,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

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
 * Enhanced MapPicker Component
 * 
 * Features:
 * - Instant active search with autocomplete
 * - Use Current Location button
 * - Draggable pin with dynamic address updates
 * - Teal-themed UI
 * - Smooth animations and gestures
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
  } | null>(initialLocation ? {
    latitude: initialLocation.latitude,
    longitude: initialLocation.longitude
  } : null);
  
  const [region, setRegion] = useState({
    latitude: initialLocation?.latitude || 14.5995, // Manila, Philippines
    longitude: initialLocation?.longitude || 120.9842,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const [address, setAddress] = useState<string>(initialLocation?.address || '');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [gettingLocation, setGettingLocation] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const mapRef = useRef<MapView>(null);
  const searchRef = useRef<any>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Get API key from environment variables
  const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_PLACES_API_KEY;
  const hasValidApiKey = GOOGLE_PLACES_API_KEY && GOOGLE_PLACES_API_KEY !== 'your_google_places_api_key_here';

  useEffect(() => {
    if (visible) {
      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      
      // Auto-focus search bar after a short delay
      setTimeout(() => {
        searchRef.current?.focus();
      }, 500);
      
      // Get current location if no initial location
      if (!initialLocation) {
        getCurrentLocation();
      }
    } else {
      // Reset animation
      fadeAnim.setValue(0);
    }
  }, [visible]);

  /**
   * Handle place selection from autocomplete
   */
  const handlePlaceSelect = async (data: any, details: any) => {
    try {
      if (details && details.geometry && details.geometry.location) {
        const { lat, lng } = details.geometry.location;
        const newLocation = { latitude: lat, longitude: lng };
        
        setSelectedLocation(newLocation);
        setAddress(details.formatted_address || data.description || 'Selected location');
        setSearchQuery('');
        
        // Animate map to the selected location
        const newRegion = {
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setRegion(newRegion);
        mapRef.current?.animateToRegion(newRegion, 1000);
        
        Keyboard.dismiss();
        
        // Auto-confirm selection after a brief delay
        setTimeout(() => {
          handleConfirm();
        }, 1500);
      } else {
        Alert.alert('Error', 'Unable to get location details for selected place.');
      }
    } catch (error) {
      console.error('Error handling place selection:', error);
      Alert.alert('Error', 'Failed to select location. Please try again.');
    }
  };

  /**
   * Get user's current location
   */
  const getCurrentLocation = async () => {
    try {
      setGettingLocation(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Please enable location permissions to use this feature.'
        );
        setGettingLocation(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      const newLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      const newRegion = {
        ...newLocation,
        latitudeDelta: 0.0122,
        longitudeDelta: 0.0121,
      };
      
      setRegion(newRegion);
      setSelectedLocation(newLocation);
      
      // Animate to current location
      mapRef.current?.animateToRegion(newRegion, 1000);
      
      // Get address for current location
      await reverseGeocode(newLocation.latitude, newLocation.longitude);
      
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Unable to get your current location. Please try again.');
    } finally {
      setGettingLocation(false);
    }
  };

  /**
   * Handle map press to pin location
   */
  const handleMapPress = async (event: any) => {
    const { coordinate } = event.nativeEvent;
    setSelectedLocation(coordinate);
    await reverseGeocode(coordinate.latitude, coordinate.longitude);
  };

  /**
   * Handle marker drag end
   */
  const handleMarkerDragEnd = async (event: any) => {
    const { coordinate } = event.nativeEvent;
    setSelectedLocation(coordinate);
    await reverseGeocode(coordinate.latitude, coordinate.longitude);
  };

  /**
   * Convert coordinates to address using reverse geocoding
   */
  const reverseGeocode = async (latitude: number, longitude: number) => {
    try {
      setLoading(true);
      const results = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (results && results.length > 0) {
        const result = results[0];
        const addressParts = [
          result.name,
          result.street,
          result.city,
          result.region,
          result.postalCode,
          result.country,
        ].filter(Boolean);
        
        const formattedAddress = addressParts.join(', ');
        setAddress(formattedAddress || 'Location found');
      } else {
        setAddress('Address not found');
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      setAddress('Address not found');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Search for places using Google Places API
   */
  const searchPlaces = async (query: string) => {
    if (!hasValidApiKey || query.length < 2) {
      setSearchSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setSearchLoading(true);
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&key=${GOOGLE_PLACES_API_KEY}&language=en`
      );
      const data = await response.json();
      
      if (data.predictions) {
        setSearchSuggestions(data.predictions);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error('Error searching places:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  /**
   * Get place details and navigate to location
   */
  const selectPlace = async (placeId: string, description: string) => {
    if (!hasValidApiKey) return;

    setSearchLoading(true);
    setShowSuggestions(false);
    setSearchQuery(description);

    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_PLACES_API_KEY}`
      );
      const data = await response.json();
      
      if (data.result && data.result.geometry) {
        const location = data.result.geometry.location;
        const newLocation = {
          latitude: location.lat,
          longitude: location.lng,
        };
        const newRegion = {
          ...newLocation,
          latitudeDelta: 0.0122,
          longitudeDelta: 0.0121,
        };
        
        setRegion(newRegion);
        setSelectedLocation(newLocation);
        setAddress(description);
        
        // Animate to selected location
        mapRef.current?.animateToRegion(newRegion, 1000);
      }
    } catch (error) {
      console.error('Error getting place details:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  /**
   * Handle search input change with debouncing
   */
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    
    // Simple debouncing
    setTimeout(() => {
      if (text === searchQuery) {
        searchPlaces(text);
      }
    }, 300);
  };

  /**
   * Confirm selected location
   */
  const handleConfirm = () => {
    if (selectedLocation) {
      onSelectLocation({
        address: address || 'Selected location',
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      });
      onClose();
    } else {
      Alert.alert('No Location Selected', 'Please tap on the map to select a location.');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="fullScreen"
    >
      <SafeAreaView style={{ flex: 1 }}>
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity 
            onPress={handleConfirm} 
            style={[styles.headerButton, styles.confirmButton]}
            disabled={!selectedLocation}
          >
            <Text style={[
              styles.confirmText, 
              { opacity: selectedLocation ? 1 : 0.5 }
            ]}>Confirm</Text>
          </TouchableOpacity>
        </View>

        {/* Custom Search Bar with Autocomplete */}
        <View style={styles.searchContainer}>
          {hasValidApiKey ? (
            <View style={styles.searchWrapper}>
              <View style={styles.searchInputContainer}>
                <TextInput
                  style={[styles.searchInput, { flex: 1 }]}
                  placeholder="Search for a place..."
                  placeholderTextColor="#9CA3AF"
                  value={searchQuery}
                  onChangeText={handleSearchChange}
                  onFocus={() => setShowSuggestions(searchSuggestions.length > 0)}
                />
                {searchLoading && (
                  <ActivityIndicator 
                    size="small" 
                    color="#008080" 
                    style={styles.searchLoader}
                  />
                )}
              </View>
              
              {showSuggestions && searchSuggestions.length > 0 && (
                <ScrollView 
                  style={styles.suggestionsContainer}
                  keyboardShouldPersistTaps="handled"
                >
                  {searchSuggestions.map((suggestion, index) => (
                    <TouchableOpacity
                      key={suggestion.place_id || index}
                      style={styles.suggestionItem}
                      onPress={() => selectPlace(suggestion.place_id, suggestion.description)}
                    >
                      <Text style={styles.suggestionText}>
                        {suggestion.description}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
          ) : (
            <View style={styles.apiKeyWarning}>
              <Text style={styles.warningText}>⚠️ Google Places API key required</Text>
              <Text style={styles.warningSubtext}>
                Please add your API key to the .env file to enable place search.
              </Text>
            </View>
          )}
        </View>

        {/* Use Current Location Button */}
        <View style={styles.locationButtonContainer}>
          <TouchableOpacity
            style={[styles.locationButton, gettingLocation && styles.locationButtonDisabled]}
            onPress={getCurrentLocation}
            disabled={gettingLocation}
          >
            <Text style={styles.locationButtonIcon}>📍</Text>
            <Text style={styles.locationButtonText}>
              {gettingLocation ? 'Getting Location...' : 'Use Current Location'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Map */}
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={region}
          onPress={handleMapPress}
          showsUserLocation
          showsMyLocationButton={false}
          mapType="standard"
          toolbarEnabled={false}
        >
          {selectedLocation && (
            <Marker
              coordinate={selectedLocation}
              pinColor="#008080"
              title="Selected Location"
              description={address}
              draggable={true}
              onDragEnd={handleMarkerDragEnd}
            />
          )}
        </MapView>

        {/* Address Display */}
        {selectedLocation && (
          <View style={styles.addressContainer}>
            <View style={styles.addressHeader}>
              <Text style={styles.addressLabel}>📍 Selected Location</Text>
              {loading && <Text style={styles.loadingText}>Getting address...</Text>}
            </View>
            <Text style={styles.addressText}>{address}</Text>
            <Text style={styles.coordinatesText}>
              {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
            </Text>
            <Text style={styles.dragHint}>💡 Drag the pin to adjust location</Text>
          </View>
        )}

        {/* Instructions */}
        {!selectedLocation && (
          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsText}>
              Search for a place above or tap anywhere on the map to select a location
            </Text>
          </View>
        )}
      </Animated.View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
    borderBottomColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  confirmButton: {
    backgroundColor: '#008080',
    borderRadius: 8,
  },
  confirmText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  autocompleteContainer: {
    zIndex: 1000,
    elevation: 1000,
  },
  textInputContainer: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderBottomWidth: 0,
  },
  googleContainer: {
    flex: 1,
  },
  googleTextInputContainer: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    marginLeft: 40,
    marginRight: 10,
  },
  googleTextInput: {
    backgroundColor: '#fff',
    color: '#1F2937',
    fontSize: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#008080',
  },
  searchInput: {
    borderWidth: 2,
    borderColor: '#008080',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#1F2937',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 12,
  },
  searchIconText: {
    fontSize: 18,
    color: '#008080',
  },
  suggestionsList: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderTopWidth: 0,
    borderRadius: 12,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    maxHeight: 250,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  suggestionRow: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  suggestionText: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 22,
  },
  emptyContainer: {
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  apiKeyWarning: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F59E0B',
    marginBottom: 8,
  },
  warningText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 4,
  },
  warningSubtext: {
    fontSize: 14,
    color: '#92400E',
    marginBottom: 12,
  },
  locationButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#008080',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  locationButtonDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.7,
  },
  locationButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  locationButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  map: {
    flex: 1,
  },
  addressContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#008080',
  },
  loadingText: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  addressText: {
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 6,
    lineHeight: 22,
  },
  coordinatesText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  dragHint: {
    fontSize: 12,
    color: '#008080',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  instructionsContainer: {
    backgroundColor: '#F0FDFA',
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#B2F5EA',
  },
  instructionsText: {
    fontSize: 14,
    color: '#008080',
    textAlign: 'center',
    fontWeight: '500',
  },
  searchWrapper: {
    position: 'relative',
    zIndex: 1000,
  },
  searchInputContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchLoader: {
    position: 'absolute',
    right: 16,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderTopWidth: 0,
    borderRadius: 12,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    maxHeight: 250,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 1001,
  },
  suggestionItem: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
});
