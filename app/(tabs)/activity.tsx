import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ActivityScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Sample car wash booking data - replace with real data in production
  const hasActivity = true;
  const bookings: Array<{
    id: string;
    serviceType: string;
    vehicleType: string;
    scheduledDate: string;
    scheduledTime: string;
    location: string;
    status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
    price: string;
  }> = [
    {
      id: '1',
      serviceType: 'Full Detailing',
      vehicleType: 'SUV',
      scheduledDate: '2025-10-18',
      scheduledTime: '10:00 AM',
      location: '123 Main St, Downtown',
      status: 'pending',
      price: '$89.99'
    },
    {
      id: '2',
      serviceType: 'Exterior Wash',
      vehicleType: 'Sedan',
      scheduledDate: '2025-10-15',
      scheduledTime: '2:30 PM',
      location: '456 Oak Ave, Midtown',
      status: 'completed',
      price: '$29.99'
    },
    {
      id: '3',
      serviceType: 'Interior Cleaning',
      vehicleType: 'Pickup Truck',
      scheduledDate: '2025-10-20',
      scheduledTime: '4:00 PM',
      location: '789 Pine Rd, Suburbs',
      status: 'in-progress',
      price: '$45.99'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'in-progress': return colors.primary;
      case 'completed': return '#10B981';
      case 'cancelled': return '#EF4444';
      default: return colors.icon;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'in-progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>Activity</Text>
          <Text style={[styles.subtitle, { color: colors.icon }]}>Your car wash bookings and history</Text>
        </View>

        {!hasActivity ? (
          <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
            <IconSymbol name="car" size={64} color={colors.icon} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No bookings yet</Text>
            <Text style={[styles.emptyDescription, { color: colors.icon }]}>
              Your car wash booking history will appear here
            </Text>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={() => console.log('Navigate to search')}
            >
              <Text style={styles.actionButtonText}>Book Car Wash</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.bookingsList}>
            {bookings.map((booking) => (
              <View key={booking.id} style={[styles.bookingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.bookingHeader}>
                  <View style={styles.bookingInfo}>
                    <Text style={[styles.serviceType, { color: colors.text }]}>{booking.serviceType}</Text>
                    <Text style={[styles.vehicleType, { color: colors.icon }]}>{booking.vehicleType}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(booking.status) }]}>
                      {getStatusText(booking.status)}
                    </Text>
                  </View>
                </View>

                <View style={styles.bookingDetails}>
                  <View style={styles.detailRow}>
                    <IconSymbol name="calendar" size={16} color={colors.icon} />
                    <Text style={[styles.detailText, { color: colors.text }]}>
                      {new Date(booking.scheduledDate).toLocaleDateString('en-US', { 
                        weekday: 'short', 
                        month: 'short', 
                        day: 'numeric' 
                      })} at {booking.scheduledTime}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <IconSymbol name="location" size={16} color={colors.icon} />
                    <Text style={[styles.detailText, { color: colors.text }]}>{booking.location}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <IconSymbol name="dollarsign.circle" size={16} color={colors.icon} />
                    <Text style={[styles.detailText, { color: colors.text }]}>{booking.price}</Text>
                  </View>
                </View>

                <View style={styles.bookingActions}>
                  <TouchableOpacity 
                    style={[styles.actionButtonSecondary, { borderColor: colors.primary }]}
                    onPress={() => console.log('View details for', booking.id)}
                  >
                    <Text style={[styles.actionButtonSecondaryText, { color: colors.primary }]}>View Details</Text>
                  </TouchableOpacity>
                  {booking.status === 'completed' && (
                    <TouchableOpacity 
                      style={[styles.actionButtonPrimary, { backgroundColor: colors.primary }]}
                      onPress={() => console.log('Book again for', booking.id)}
                    >
                      <Text style={styles.actionButtonPrimaryText}>Book Again</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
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
    padding: 24,
    borderRadius: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    borderRadius: 16,
    minHeight: 400,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  actionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  bookingsList: {
    gap: 16,
  },
  bookingCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  bookingInfo: {
    flex: 1,
  },
  serviceType: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  vehicleType: {
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  bookingDetails: {
    marginBottom: 16,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    flex: 1,
  },
  bookingActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButtonSecondary: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  actionButtonSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtonPrimary: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonPrimaryText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});