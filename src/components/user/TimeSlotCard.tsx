import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TimeSlot } from '../../types';
import { useTheme } from '../../contexts/ThemeContext';

interface TimeSlotCardProps {
  slot: TimeSlot;
  isSelected: boolean;
  onPress: () => void;
}

const TimeSlotCard: React.FC<TimeSlotCardProps> = ({ 
  slot, 
  isSelected, 
  onPress 
}) => {
  const { theme } = useTheme();
  
  const getCardStyle = () => {
    if (!slot.isAvailable) {
      return [styles.card, { 
        backgroundColor: theme.colors.surface + '80',
        borderColor: theme.colors.border + '30' 
      }];
    }
    if (isSelected) {
      return [styles.card, { 
        borderColor: theme.colors.primary,
        backgroundColor: theme.colors.primary + '10' 
      }];
    }
    return [styles.card, { 
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border 
    }];
  };

  const getTextColor = () => {
    if (!slot.isAvailable) return theme.colors.gray;
    if (isSelected) return theme.colors.primary;
    return theme.colors.text;
  };

  return (
    <TouchableOpacity
      style={getCardStyle()}
      onPress={onPress}
      disabled={!slot.isAvailable}
      activeOpacity={slot.isAvailable ? 0.7 : 1}
    >
      <View style={styles.leftContent}>
        <View style={[
          styles.iconCircle, 
          { 
            backgroundColor: isSelected ? theme.colors.primary : (!slot.isAvailable ? theme.colors.border : theme.colors.primary + '15')
          }
        ]}>
           <Ionicons
             name={isSelected ? 'checkmark' : 'time'}
             size={16}
             color={isSelected ? '#FFFFFF' : (!slot.isAvailable ? theme.colors.gray : theme.colors.primary)}
           />
        </View>
        <View>
           <Text style={[styles.timeLabel, { color: theme.colors.textSecondary }]}>Time Slot</Text>
           <Text style={[styles.timeValue, { color: getTextColor() }]}>
             {slot.startTime} - {slot.endTime}
           </Text>
        </View>
      </View>
      
      <View style={styles.rightContent}>
        <Text style={[styles.priceValue, { color: getTextColor() }]}>
          ₹{slot.price}
        </Text>
        {!slot.isAvailable && (
          <View style={[
            styles.statusBadge, 
            { backgroundColor: slot.isPast ? theme.colors.gray + '20' : theme.colors.error + '15' }
          ]}>
            <Text style={[styles.statusText, { color: slot.isPast ? theme.colors.gray : theme.colors.error }]}>
              {slot.isPast ? 'PAST' : 'BOOKED'}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 1,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  rightContent: {
    alignItems: 'flex-end',
    gap: 4,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});

export default TimeSlotCard;
