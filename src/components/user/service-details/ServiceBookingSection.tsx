import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../contexts/ThemeContext';
import { TimeSlot } from '../../../types';
import { format } from 'date-fns';
import CustomCalendar from '../../user/CustomCalendar';
import TimeSlotCard from '../../user/TimeSlotCard';
import Button from '../../shared/Button';

interface ServiceBookingSectionProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  showDatePicker: boolean;
  setShowDatePicker: (show: boolean) => void;
  availableSlots: TimeSlot[];
  selectedSlots: TimeSlot[];
  onSlotToggle: (slot: TimeSlot) => void;
  slotsLoading: boolean;
  bookingLoading: boolean;
  onConfirmBooking: () => void;
  onClose: () => void;
  totalAmount: number;
}

const ServiceBookingSection: React.FC<ServiceBookingSectionProps> = ({
  selectedDate,
  onDateSelect,
  showDatePicker,
  setShowDatePicker,
  availableSlots,
  selectedSlots,
  onSlotToggle,
  slotsLoading,
  onClose,
}) => {
  const { theme } = useTheme();

  const renderHeader = (title: string, icon: keyof typeof Ionicons.glyphMap) => (
    <View style={styles.sectionHeader}>
      <View style={[styles.iconContainer, { backgroundColor: theme.colors.primary + '10' }]}>
        <Ionicons name={icon} size={18} color={theme.colors.primary} />
      </View>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <View style={styles.bookingHeaderRow}>
          {renderHeader('Select Date', 'calendar')}
          <TouchableOpacity 
            onPress={onClose}
            style={[styles.closeButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={20} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={[styles.dateCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          onPress={() => setShowDatePicker(true)}
          activeOpacity={0.8}
        >
          <View style={styles.dateInfo}>
             <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>Playing On</Text>
             <Text style={[styles.dateValue, { color: theme.colors.text }]}>
                {format(selectedDate, 'EEEE, dd MMMM yyyy')}
             </Text>
          </View>
          <View style={[styles.calendarIcon, { backgroundColor: theme.colors.primary }]}>
             <Ionicons name="calendar-outline" size={20} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        <CustomCalendar
          selectedDate={selectedDate}
          onDateSelect={onDateSelect}
          visible={showDatePicker}
          onClose={() => setShowDatePicker(false)}
        />
      </View>

      <View style={styles.section}>
        {renderHeader('Choose Slot', 'time')}
        
        {slotsLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>Fetching available slots...</Text>
          </View>
        ) : availableSlots.length === 0 ? (
          <View style={[styles.emptySlots, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <View style={[styles.emptyIconContainer, { backgroundColor: theme.colors.border + '50' }]}>
               <Ionicons name="calendar-outline" size={32} color={theme.colors.gray} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No Slots Available</Text>
            <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
               Try selecting another date for your visit
            </Text>
          </View>
        ) : (
          <View style={styles.slotsGrid}>
            {availableSlots.map((slot) => {
              const isSelected = selectedSlots.find(s => s.id === slot.id);
              return (
                <TimeSlotCard
                  key={slot.id}
                  slot={slot}
                  isSelected={!!isSelected}
                  onPress={() => onSlotToggle(slot)}
                />
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  bookingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    justifyContent: 'space-between',
  },
  dateInfo: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  calendarIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    padding: 50,
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '500',
  },
  emptySlots: {
    alignItems: 'center',
    padding: 30,
    borderRadius: 24,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  slotsGrid: {
    paddingVertical: 12,
    gap: 4,
  },
});

export default ServiceBookingSection;
