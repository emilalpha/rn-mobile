import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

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
 * MapPicker Component
 * 
 * Allows users to select a location on a map by tapping/pinning
 * Returns the geocode (latitude, longitude) and address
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
    latitude: initialLocation?.latitude || 37.78825,
    longitude: initialLocation?.longitude || -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const [address, setAddress] = useState<string>(initialLocation?.address || '');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const mapRef = useRef<MapView>(null);

  // Check if we have a valid Google Places API key
  const GOOGLE_PLACES_API_KEY = 'AIzaSyBETKPEg1qzesG3A3o6_Te1rLZzBVYNGsw'; // Replace with your API key
  const hasValidApiKey = GOOGLE_PLACES_API_KEY && GOOGLE_PLACES_API_KEY !== 'AIzaSyBETKPEg1qzesG3A3o6_Te1rLZzBVYNGsw';

  useEffect(() => {
    if (visible) {
      getCurrentLocation();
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
        setShowSearch(false);
        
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
      } else {
        Alert.alert('Error', 'Unable to get location details for selected place.');
      }
    } catch (error) {
      console.error('Error handling place selection:', error);
      Alert.alert('Error', 'Failed to select location. Please try again.');
    }
  };

  /**
   * Toggle search bar visibility
   */
  const toggleSearch = () => {
    setShowSearch(!showSearch);
    if (showSearch) {
      setSearchQuery('');
      Keyboard.dismiss();
    }
  };

  /**
   * Get user's current location
   */
  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Please enable location permissions to use this feature.'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const newRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      };
      
      setRegion(newRegion);
      
      // If no initial location, set current location as selected
      if (!initialLocation) {
        setSelectedLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        
        // Get address for current location
        await reverseGeocode(
          location.coords.latitude,
          location.coords.longitude
        );
      }
    } catch (error) {
      console.error('Error getting location:', error);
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

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TouchableOpacity 
            style={styles.searchToggle}
            onPress={toggleSearch}
          >
            <Text style={styles.searchToggleText}>
              🔍 {showSearch ? 'Hide Search' : 'Search Places'}
            </Text>
          </TouchableOpacity>
          
          {showSearch && (
            <View style={styles.autocompleteContainer}>
              {hasValidApiKey ? (
                <GooglePlacesAutocomplete
                  placeholder="Search for a place..."
                  onPress={handlePlaceSelect}
                  query={{
                    key: 'AIzaSyBETKPEg1qzesG3A3o6_Te1rLZzBVYNGsw',
                    language: 'en',
                  }}
                  fetchDetails={true}
                  styles={{
                    textInput: styles.searchInput,
                    listView: styles.suggestionsList,
                    row: styles.suggestionRow,
                    description: styles.suggestionText,
                  }}
                  textInputProps={{
                    value: searchQuery,
                    onChangeText: setSearchQuery,
                    autoFocus: true,
                    returnKeyType: 'search',
                  }}
                  enablePoweredByContainer={false}
                  debounce={300}
                  onFail={(error) => {
                    console.error('GooglePlacesAutocomplete error:', error);
                  }}
                  onNotFound={() => {
                    console.log('No results found');
                  }}
                />
              ) : (
                <View style={styles.apiKeyWarning}>
                  <Text style={styles.warningText}>
                    ⚠️ Google Places API key required
                  </Text>
                  <Text style={styles.warningSubtext}>
                    Please add your API key to enable place search.
                    See AUTOCOMPLETE_SETUP.md for instructions.
                  </Text>
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search disabled - API key required"
                    editable={false}
                    value=""
                  />
                </View>
              )}
            </View>
          )}
        </View>

        {/* Map */}
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={region}
          onPress={handleMapPress}
          showsUserLocation
          showsMyLocationButton
        >
          {selectedLocation && (
            <Marker
              coordinate={selectedLocation}
              pinColor="teal"
              title="Selected Location"
              description={address}
            />
          )}
        </MapView>

        {/* Address Display */}
        {selectedLocation && (
          <View style={styles.addressContainer}>
            <Text style={styles.addressLabel}>Selected Location:</Text>
            <Text style={styles.addressText}>
              {loading ? 'Getting address...' : address}
            </Text>
            <Text style={styles.coordinatesText}>
              📍 {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
            </Text>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            Tap anywhere on the map to pin your location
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
  map: {
    flex: 1,
  },
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  searchToggle: {
    backgroundColor: '#14B8A6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  searchToggleText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  autocompleteContainer: {
    zIndex: 1000,
    elevation: 1000,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  suggestionsList: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderTopWidth: 0,
    maxHeight: 200,
  },
  suggestionRow: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  suggestionText: {
    fontSize: 16,
    color: '#1F2937',
  },
  apiKeyWarning: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 8,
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
