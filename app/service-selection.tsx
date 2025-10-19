import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ServicePackage {
  id: string;
  name: string;
  description: string;
  price: number; // PHP pricing
  duration: string;
  features: string[];
  popular?: boolean;
}

export default function ServiceSelectionScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const params = useLocalSearchParams();
  
  const [selectedService, setSelectedService] = useState<string>('');

  const servicePackages: ServicePackage[] = [
    {
      id: '1',
      name: 'Express Wash',
      description: 'Quick automated wash for busy schedules',
      price: 350,
      duration: '10-15 mins',
      features: ['Automated wash', 'Quick dry', 'Basic rinse', 'Soap application'],
    },
    {
      id: '2',
      name: 'Basic Wash',
      description: 'Exterior rinse, soap, and dry for a clean finish',
      price: 450,
      duration: '15-20 mins',
      features: ['Exterior wash', 'Soap and rinse', 'Towel dry', 'Tire cleaning'],
    },
    {
      id: '3',
      name: 'Interior Deep Clean',
      description: 'Thorough interior cleaning and sanitization',
      price: 750,
      duration: '30-40 mins',
      features: ['Deep vacuum', 'Upholstery cleaning', 'Dashboard detail', 'Door panel cleaning', 'Air freshener'],
      popular: true,
    },
    {
      id: '4',
      name: 'Premium Detail',
      description: 'Complete interior and exterior cleaning service',
      price: 1200,
      duration: '45-60 mins',
      features: ['Full exterior wash', 'Interior vacuum', 'Dashboard cleaning', 'Window cleaning', 'Tire shine', 'Wax application'],
      popular: true,
    },
    {
      id: '5',
      name: 'Deluxe Package',
      description: 'Our most comprehensive cleaning service',
      price: 1800,
      duration: '60-90 mins',
      features: ['Full exterior detail', 'Complete interior clean', 'Wax application', 'Tire shine', 'Engine bay cleaning', 'Leather treatment', 'Paint protection'],
    }
  ];

  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId);
    
    // Auto-navigate to summary after a brief delay to show selection feedback
    const selectedPackage = servicePackages.find(pkg => pkg.id === serviceId);
    if (selectedPackage) {
      setTimeout(() => {
        router.push({
          pathname: '/summary',
          params: {
            packageId: selectedPackage.id,
            packageName: selectedPackage.name,
            packagePrice: selectedPackage.price.toString(),
            packageDuration: selectedPackage.duration,
            packageDescription: selectedPackage.description,
            packageFeatures: JSON.stringify(selectedPackage.features),
            ...params, // Pass through previous booking data
          }
        } as any);
      }, 500); // Small delay to show selection animation
    }
  };

  const formatPrice = (price: number) => {
    return `₱${price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.primary} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={[styles.title, { color: colors.text }]}>Select Service</Text>
            <Text style={[styles.subtitle, { color: colors.icon }]}>Choose the perfect package for your {params.vehicleType}</Text>
          </View>
        </View>

        <View style={styles.servicesContainer}>
          {servicePackages.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={[
                styles.serviceCard,
                { 
                  backgroundColor: colors.card, 
                  borderColor: selectedService === service.id ? colors.primary : colors.border,
                  borderWidth: selectedService === service.id ? 2 : 1,
                  transform: selectedService === service.id ? [{ scale: 0.98 }] : [{ scale: 1 }],
                }
              ]}
              onPress={() => handleServiceSelect(service.id)}
              activeOpacity={0.7}
            >
              {service.popular && (
                <View style={[styles.popularBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.popularText}>Popular</Text>
                </View>
              )}
              
              <View style={styles.serviceHeader}>
                <View style={styles.serviceInfo}>
                  <Text style={[styles.serviceName, { color: colors.text }]}>{service.name}</Text>
                  <Text style={[styles.serviceDescription, { color: colors.icon }]}>{service.description}</Text>
                </View>
                <View style={styles.servicePricing}>
                  <Text style={[styles.servicePrice, { color: colors.primary }]}>{formatPrice(service.price)}</Text>
                  <Text style={[styles.serviceDuration, { color: colors.icon }]}>{service.duration}</Text>
                </View>
              </View>

              <View style={styles.featuresContainer}>
                {service.features.map((feature, index) => (
                  <View key={index} style={styles.featureRow}>
                    <IconSymbol name="checkmark.circle.fill" size={16} color={colors.primary} />
                    <Text style={[styles.featureText, { color: colors.text }]}>{feature}</Text>
                  </View>
                ))}
              </View>

              {selectedService === service.id && (
                <View style={[styles.selectedIndicator, { backgroundColor: colors.primary }]}>
                  <IconSymbol name="checkmark" size={16} color="white" />
                  <Text style={styles.selectedText}>Selected</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  servicesContainer: {
    gap: 16,
    marginBottom: 24,
  },
  serviceCard: {
    padding: 20,
    borderRadius: 24, // rounded-2xl
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  popularText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  serviceInfo: {
    flex: 1,
    marginRight: 16,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  servicePricing: {
    alignItems: 'flex-end',
  },
  servicePrice: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  serviceDuration: {
    fontSize: 12,
  },
  featuresContainer: {
    gap: 8,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    flex: 1,
  },
  selectedIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  selectedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});