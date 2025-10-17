# Location Search & Autocomplete Setup

This document explains how to configure and use the enhanced location search and autocomplete features in the MapPicker component.

## Features Added

### 🔍 **Autocomplete Search**
- **Native (iOS/Android)**: Uses Google Places API for real-time place suggestions
- **Web**: Uses OpenStreetMap Nominatim API for place suggestions

### 🗺️ **Map Search**
- **Native**: Search places and automatically zoom to selected locations
- **Web**: Search places and set coordinates automatically

## Setup Instructions

### 1. Google Places API Setup (Required for Native)

1. **Get Google Places API Key**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable the "Places API" service
   - Create an API key under "Credentials"

2. **Configure API Key**:
   - Open `components/MapPicker.native.tsx`
   - Replace `YOUR_GOOGLE_PLACES_API_KEY` with your actual API key:
   ```tsx
   // Find this line in MapPicker.native.tsx
   const GOOGLE_PLACES_API_KEY = 'YOUR_GOOGLE_PLACES_API_KEY'; // Replace with your API key
   
   // Change it to:
   const GOOGLE_PLACES_API_KEY = 'AIzaSyDexample-your-actual-key-here'; // Your actual key
   ```

3. **Secure Your API Key**:
   - For production, store the API key in environment variables
   - Consider using different keys for development and production
   - Set up API key restrictions in Google Cloud Console

### 2. Web Version (No Setup Required)

The web version uses OpenStreetMap Nominatim API which is free and doesn't require an API key.

## How to Use

### Native MapPicker Features

1. **Search Toggle**: Tap "🔍 Search Places" to show/hide search bar
2. **Autocomplete**: Type in the search field to see place suggestions
3. **Select from List**: Tap any suggestion to select and zoom to that location
4. **Manual Selection**: Tap anywhere on the map to pin a location
5. **Current Location**: Uses device GPS to get current location

### Web MapPicker Features

1. **Place Search**: Type in "Search for a place" field for autocomplete suggestions
2. **Select Suggestion**: Click any suggestion to set coordinates automatically
3. **Current Location**: Uses browser geolocation API
4. **Manual Coordinates**: Enter latitude/longitude manually
5. **Address Input**: Add custom address or description

## Usage Examples

### Opening MapPicker in Your Component

```tsx
import MapPicker, { LocationData } from './components/MapPicker';

const [showMapPicker, setShowMapPicker] = useState(false);
const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);

const handleLocationSelect = (location: LocationData) => {
  setSelectedLocation(location);
  console.log('Selected:', location);
  // location contains: { address: string, latitude: number, longitude: number }
};

return (
  <>
    <TouchableOpacity onPress={() => setShowMapPicker(true)}>
      <Text>Select Location</Text>
    </TouchableOpacity>
    
    <MapPicker
      visible={showMapPicker}
      onClose={() => setShowMapPicker(false)}
      onSelectLocation={handleLocationSelect}
      initialLocation={selectedLocation}
      title="Choose Pickup Location"
    />
  </>
);
```

## Platform Differences

| Feature | Native (iOS/Android) | Web |
|---------|---------------------|-----|
| Map Display | Google Maps | Coordinate inputs |
| Search Provider | Google Places API | OpenStreetMap Nominatim |
| Autocomplete | Real-time, rich data | Basic place search |
| Current Location | GPS with permissions | Browser geolocation |
| Visual Map | Full interactive map | Form-based interface |

## API Key Security Best Practices

1. **Never commit API keys to version control**
2. **Use environment variables**:
   ```bash
   # .env file
   GOOGLE_PLACES_API_KEY=your_key_here
   ```
3. **Set up API restrictions** in Google Cloud Console
4. **Use different keys** for development/production
5. **Monitor API usage** and set up billing alerts

## Troubleshooting

### Native Issues
- **No suggestions appearing**: Check API key and internet connection
- **"Places API not enabled"**: Enable Places API in Google Cloud Console
- **App crashes**: Ensure all required permissions are granted
- **"Cannot read property 'filter' of undefined"**: This occurs when API key is missing or invalid. Component now shows a warning message instead of crashing
- **Yellow warning box**: Shows when API key is not configured - see setup instructions above

### Web Issues
- **Search not working**: Check browser console for CORS or network errors
- **No current location**: User must grant location permissions
- **Slow suggestions**: Normal for Nominatim API, consider rate limiting

## Future Enhancements

- [ ] Add map bounds/region restrictions
- [ ] Implement search result filtering by type
- [ ] Add offline location caching
- [ ] Support for multiple location selection
- [ ] Custom map styling options