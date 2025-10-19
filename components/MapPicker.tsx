// This file serves as the main entry point for MapPicker
// React Native will automatically resolve to the platform-specific files:
// - MapPicker.native.tsx for React Native
// - MapPicker.web.tsx for web

// Import platform-specific implementation and re-export
import MapPickerNative from './MapPicker.native';
export default MapPickerNative;

// Also export the interface from the native implementation
export type { LocationData } from './MapPicker.native';
