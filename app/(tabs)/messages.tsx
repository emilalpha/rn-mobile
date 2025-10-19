import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MessagesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Sample car wash service messages data
  const hasMessages = true;
  const messages: Array<{
    id: string;
    sender: string;
    senderType: 'provider' | 'support' | 'system';
    preview: string;
    timestamp: string;
    unread: boolean;
    avatar?: string;
  }> = [
    {
      id: '1',
      sender: 'CleanWash Pro',
      senderType: 'provider',
      preview: 'Your car is ready for pickup! The full detailing service has been completed.',
      timestamp: '5m ago',
      unread: true
    },
    {
      id: '2',
      sender: 'Support Team',
      senderType: 'support',
      preview: 'Thanks for your feedback! We\'ve noted your satisfaction with our exterior wash service.',
      timestamp: '2h ago',
      unread: false
    },
    {
      id: '3',
      sender: 'AutoShine Station',
      senderType: 'provider',
      preview: 'We\'re running 15 minutes behind schedule for your appointment today. Sorry for any inconvenience!',
      timestamp: '1d ago',
      unread: false
    },
    {
      id: '4',
      sender: 'Booking System',
      senderType: 'system',
      preview: 'Reminder: Your interior cleaning service is scheduled for tomorrow at 2:30 PM',
      timestamp: '2d ago',
      unread: false
    }
  ];

  const getSenderIcon = (senderType: string) => {
    switch (senderType) {
      case 'provider': return 'car';
      case 'support': return 'person.badge.shield.checkmark';
      case 'system': return 'bell';
      default: return 'bubble.left';
    }
  };

  const getSenderColor = (senderType: string) => {
    switch (senderType) {
      case 'provider': return colors.primary;
      case 'support': return '#10B981';
      case 'system': return '#6B7280';
      default: return colors.icon;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>Messages</Text>
          <Text style={[styles.subtitle, { color: colors.icon }]}>Stay connected with service providers</Text>
        </View>

        {!hasMessages ? (
          <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
            <IconSymbol name="bubble.left.and.bubble.right" size={64} color={colors.icon} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No messages yet</Text>
            <Text style={[styles.emptyDescription, { color: colors.icon }]}>
              Messages from service providers and booking updates will appear here
            </Text>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={() => console.log('Navigate to help')}
            >
              <Text style={styles.actionButtonText}>Contact Support</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.messagesList}>
            {messages.map((message) => (
              <TouchableOpacity 
                key={message.id} 
                style={[
                  styles.messageCard, 
                  { backgroundColor: colors.card, borderColor: colors.border },
                  message.unread && { borderColor: colors.primary, borderWidth: 2 }
                ]}
                onPress={() => console.log('Open chat with', message.sender)}
              >
                <View style={styles.messageContent}>
                  <View style={[styles.avatarContainer, { backgroundColor: getSenderColor(message.senderType) + '20' }]}>
                    <IconSymbol 
                      name={getSenderIcon(message.senderType) as any} 
                      size={20} 
                      color={getSenderColor(message.senderType)} 
                    />
                  </View>
                  
                  <View style={styles.messageInfo}>
                    <View style={styles.messageHeader}>
                      <Text style={[styles.senderName, { color: colors.text }]}>{message.sender}</Text>
                      <View style={styles.messageMetadata}>
                        <Text style={[styles.timestamp, { color: colors.icon }]}>{message.timestamp}</Text>
                        {message.unread && (
                          <View style={[styles.unreadIndicator, { backgroundColor: colors.primary }]} />
                        )}
                      </View>
                    </View>
                    <Text 
                      style={[
                        styles.messagePreview, 
                        { color: message.unread ? colors.text : colors.icon },
                        message.unread && { fontWeight: '500' }
                      ]}
                      numberOfLines={2}
                    >
                      {message.preview}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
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
  messagesList: {
    gap: 12,
  },
  messageCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  messageContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  messageInfo: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  messageMetadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  senderName: {
    fontSize: 16,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
  },
  messagePreview: {
    fontSize: 14,
    lineHeight: 20,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});