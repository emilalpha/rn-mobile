# Google Places API Setup Guide

## Overview
This guide will help you set up the Google Places API for the car wash booking app's enhanced map functionality.

## Prerequisites
- A Google Cloud Platform account
- An active Google Cloud project

## Step 1: Enable Google Places API

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project or create a new one
3. Navigate to **APIs & Services** > **Library**
4. Search for "Places API" and enable it
5. Also enable "Maps JavaScript API" and "Geocoding API"

## Step 2: Create API Key

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **API Key**
3. Copy the generated API key
4. **Important**: Restrict the API key for security:
   - Click on the API key to edit it
   - Under **API restrictions**, select "Restrict key"
   - Choose these APIs:
     - Places API
     - Maps JavaScript API
     - Geocoding API
   - Under **Application restrictions**, choose:
     - For development: None
     - For production: Add your app's bundle identifier

## Step 3: Configure Environment Variables

1. Open the `.env` file in your project root
2. Replace the placeholder with your actual API key:

```env
EXPO_PUBLIC_PLACES_API_KEY=your_actual_google_places_api_key_here
```

**Example:**
```env
EXPO_PUBLIC_PLACES_API_KEY=AIzaSyBeTKPEg1qzesG3A3o6_Te1rLZzBVYNGsw
```

## Step 4: Restart Development Server

After updating the `.env` file:

```bash
npx expo start --clear
```

## Features Enabled

With the API key configured, the enhanced map will support:

✅ **Instant Search**: Active search bar when map opens  
✅ **Autocomplete Suggestions**: Real-time place suggestions  
✅ **Place Selection**: Tap suggestions to select locations  
✅ **Current Location**: GPS-based location detection  
✅ **Draggable Pin**: Drag to adjust location precisely  
✅ **Auto-Close**: Automatic modal closure after selection  
✅ **Teal Theme**: Consistent design throughout  

## Troubleshooting

### "API key required" warning
- Check that your API key is correctly set in `.env`
- Ensure the key doesn't have quotes around it
- Restart the development server after changes

### "Places API not enabled" error
- Verify that Places API is enabled in Google Cloud Console
- Check that your API key has the correct restrictions

### Location permission issues
- The app will request location permissions automatically
- Users can grant permissions in their device settings

## Security Best Practices

1. **Never commit API keys to version control**
2. **Use API restrictions** to limit key usage
3. **Monitor API usage** in Google Cloud Console
4. **Rotate keys periodically** for production apps

## Cost Considerations

- Google Places API has usage-based pricing
- Development testing typically stays within free tier
- Monitor usage in Google Cloud Console
- Consider implementing caching for production apps

## Support

For Google Cloud/Places API issues:
- [Google Places API Documentation](https://developers.google.com/maps/documentation/places/web-service)
- [Google Cloud Support](https://cloud.google.com/support)

For app-specific issues:
- Check the console logs for detailed error messages
- Ensure all dependencies are installed correctly