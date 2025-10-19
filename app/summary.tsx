import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function SummaryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const params = useLocalSearchParams();
  
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Parse the booking details from navigation params
  const packagePrice = parseFloat(params.packagePrice as string || '0');
  const packageName = params.packageName as string || 'Unknown Service';
  const packageDuration = params.packageDuration as string || '';
  const packageFeatures = params.packageFeatures ? JSON.parse(params.packageFeatures as string) : [];
  
  // Parse other details
  const location = params.location ? JSON.parse(params.location as string) : null;
  const serviceDate = params.serviceDate ? new Date(params.serviceDate as string) : new Date();
  const serviceTime = params.serviceTime ? new Date(params.serviceTime as string) : new Date();

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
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

  const formatPrice = (price: number) => {
    return `₱${price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
  };

  const handleEditDetails = () => {
    router.push('/(tabs)/' as any);
  };

  const handleConfirmBooking = () => {
    setShowSuccessModal(true);
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    // Navigate to activity page
    router.push('/(tabs)/activity');
  };

  const totalAmount = packagePrice;
  const tax = totalAmount * 0.12; // 12% VAT in Philippines
  const finalAmount = totalAmount + tax;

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
            <Text style={[styles.title, { color: colors.text }]}>Booking Summary</Text>
            <Text style={[styles.subtitle, { color: colors.icon }]}>Review your details before confirming</Text>
          </View>
        </View>

        {/* Service Details */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Service Details</Text>
          
          <View style={styles.detailRow}>
            <IconSymbol name="sparkles" size={20} color={colors.primary} />
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.icon }]}>Service Package</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{packageName}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <IconSymbol name="car" size={20} color={colors.primary} />
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.icon }]}>Vehicle Type</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{params.vehicleType}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <IconSymbol name="clock" size={20} color={colors.primary} />
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.icon }]}>Duration</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{packageDuration}</Text>
            </View>
          </View>
        </View>

        {/* Date & Time */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Schedule</Text>
          
          <View style={styles.detailRow}>
            <IconSymbol name="calendar" size={20} color={colors.primary} />
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.icon }]}>Date</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{formatDate(serviceDate)}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <IconSymbol name="clock" size={20} color={colors.primary} />
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.icon }]}>Time</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{formatTime(serviceTime)}</Text>
            </View>
          </View>
        </View>

        {/* Location */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Location</Text>
          
          <View style={styles.detailRow}>
            <IconSymbol name="location" size={20} color={colors.primary} />
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.icon }]}>Address</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{location?.address || 'Location not specified'}</Text>
            </View>
          </View>
        </View>

        {/* Service Features */}
        {packageFeatures.length > 0 && (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Included Services</Text>
            
            {packageFeatures.map((feature: string, index: number) => (
              <View key={index} style={styles.featureRow}>
                <IconSymbol name="checkmark.circle.fill" size={16} color={colors.primary} />
                <Text style={[styles.featureText, { color: colors.text }]}>{feature}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Pricing */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Pricing</Text>
          
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, { color: colors.text }]}>Service Cost</Text>
            <Text style={[styles.priceValue, { color: colors.text }]}>{formatPrice(totalAmount)}</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, { color: colors.text }]}>VAT (12%)</Text>
            <Text style={[styles.priceValue, { color: colors.text }]}>{formatPrice(tax)}</Text>
          </View>

          <View style={[styles.priceRow, styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>{formatPrice(finalAmount)}</Text>
          </View>
        </View>

        {/* Payment Method */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
          
          <View style={styles.paymentOptions}>
            <TouchableOpacity
              style={[
                styles.paymentOption,
                { 
                  borderColor: paymentMethod === 'card' ? colors.primary : colors.border,
                  backgroundColor: paymentMethod === 'card' ? colors.secondary : 'transparent'
                }
              ]}
              onPress={() => setPaymentMethod('card')}
            >
              <IconSymbol name="creditcard" size={20} color={colors.primary} />
              <Text style={[styles.paymentText, { color: colors.text }]}>Pay with Card</Text>
              {paymentMethod === 'card' && (
                <IconSymbol name="checkmark.circle.fill" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentOption,
                { 
                  borderColor: paymentMethod === 'cash' ? colors.primary : colors.border,
                  backgroundColor: paymentMethod === 'cash' ? colors.secondary : 'transparent'
                }
              ]}
              onPress={() => setPaymentMethod('cash')}
            >
              <IconSymbol name="banknote" size={20} color={colors.primary} />
              <Text style={[styles.paymentText, { color: colors.text }]}>Cash on Service</Text>
              {paymentMethod === 'cash' && (
                <IconSymbol name="checkmark.circle.fill" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.editButton, { borderColor: colors.primary }]}
            onPress={handleEditDetails}
          >
            <Text style={[styles.editButtonText, { color: colors.primary }]}>Edit Details</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.confirmButton, { backgroundColor: colors.primary }]}
            onPress={handleConfirmBooking}
          >
            <Text style={styles.confirmButtonText}>Confirm Booking</Text>
            <IconSymbol name="checkmark" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={handleSuccessClose}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={[styles.successIcon, { backgroundColor: colors.secondary }]}>
              <IconSymbol name="checkmark.circle.fill" size={64} color={colors.primary} />
            </View>
            
            <Text style={[styles.successTitle, { color: colors.text }]}>Booking Confirmed!</Text>
            <Text style={[styles.successMessage, { color: colors.icon }]}>
              Your car wash service has been successfully booked. You'll receive a confirmation shortly.
            </Text>

            <TouchableOpacity
              style={[styles.successButton, { backgroundColor: colors.primary }]}
              onPress={handleSuccessClose}
            >
              <Text style={styles.successButtonText}>View in Activity</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    borderRadius: 24, // rounded-2xl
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
  section: {
    padding: 20,
    borderRadius: 24, // rounded-2xl
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 16,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  paymentOptions: {
    gap: 12,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    gap: 12,
  },
  paymentText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 16,
  },
  editButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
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
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
  },
  successIcon: {
    padding: 16,
    borderRadius: 32,
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  successButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  successButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});