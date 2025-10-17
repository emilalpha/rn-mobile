# Google Maps Setup Guide

This guide will help you set up Google Maps API for your Booking app.

## Prerequisites

You need a Google Cloud account to obtain API keys for Google Maps.

## Steps to Get Google Maps API Key

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Note your project name

### 2. Enable Required APIs

Enable the following APIs for your project:

- **Maps SDK for Android** (for Android)
- **Maps SDK for iOS** (for iOS)
- **Geocoding API** (for address lookup)

To enable APIs:
1. In the Google Cloud Console, go to "APIs & Services" > "Library"
2. Search for each API mentioned above
3. Click on each API and press "Enable"

### 3. Create API Keys

#### For Android:

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Click "Restrict Key" to add restrictions:
   - Under "Application restrictions", select "Android apps"
   - Add your package name and SHA-1 certificate fingerprint
4. Under "API restrictions", select "Restrict key" and choose:
   - Maps SDK for Android
   - Geocoding API
5. Copy your Android API key

**To get SHA-1 fingerprint for development:**
```bash
# For Windows (in project directory):
cd android
gradlew signingReport

# For macOS/Linux:
./gradlew signingReport
```

#### For iOS:

1. Create another API key (or use the same one)
2. Click "Restrict Key" to add restrictions:
   - Under "Application restrictions", select "iOS apps"
   - Add your bundle identifier
3. Under "API restrictions", select "Restrict key" and choose:
   - Maps SDK for iOS
   - Geocoding API
4. Copy your iOS API key

### 4. Add API Keys to Your Project

Open `app.json` and replace the placeholder API keys:

```json
{
  "expo": {
    "ios": {
      "config": {
        "googleMapsApiKey": "YOUR_ACTUAL_IOS_API_KEY_HERE"
      }
    },
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_ACTUAL_ANDROID_API_KEY_HERE"
        }
      }
    }
  }
}
```

### 5. Rebuild Your App

After adding the API keys, rebuild your app:

```bash
# For development build
npx expo prebuild --clean

# Then run on your device/emulator
npx expo run:android
# or
npx expo run:ios
```

## For Development/Testing

If you're just testing the app, you can use Expo Go, but note that:
- Google Maps may not work perfectly in Expo Go
- For production, you'll need to create a development build

### Create a Development Build:

```bash
# Install expo-dev-client
npx expo install expo-dev-client

# Create development build
eas build --profile development --platform android
# or
eas build --profile development --platform ios
```

## Important Notes

### Security Best Practices:

1. **Never commit API keys to public repositories**
2. Use environment variables for sensitive data
3. Set up proper API key restrictions in Google Cloud Console
4. Monitor your API usage in Google Cloud Console

### API Key Restrictions:

- **Application restrictions**: Limit which apps can use your key
- **API restrictions**: Limit which APIs the key can access
- **Usage limits**: Set daily quotas to prevent unexpected charges

### Cost Considerations:

- Google Maps has a free tier with monthly credits
- Monitor your usage to avoid unexpected charges
- Set up billing alerts in Google Cloud Console

## Troubleshooting

### Map not showing:
- Verify API keys are correctly added to `app.json`
- Check that Maps SDK is enabled in Google Cloud Console
- Ensure you've rebuilt the app after adding keys
- Check for errors in the console logs

### Location permission issues:
- Make sure location permissions are granted on the device
- Check that permission strings are in `app.json`

### Geocoding not working:
- Ensure Geocoding API is enabled in Google Cloud Console
- Check API key restrictions
- Verify network connectivity

## Resources

- [Google Maps Platform Documentation](https://developers.google.com/maps/documentation)
- [React Native Maps Documentation](https://github.com/react-native-maps/react-native-maps)
- [Expo Location Documentation](https://docs.expo.dev/versions/latest/sdk/location/)
- [Expo Maps Documentation](https://docs.expo.dev/versions/latest/sdk/map-view/)

## Support

If you encounter issues:
1. Check the Expo documentation
2. Review Google Cloud Console for API errors
3. Check React Native Maps GitHub issues
4. Verify your app configuration in `app.json`
