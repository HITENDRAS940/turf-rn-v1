import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Platform } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../contexts/ThemeContext';
import { Service } from '../../../types';
import { formatPhoneForDisplay } from '../../../utils/phoneUtils';

interface ServiceInfoProps {
  service: Service;
  onCallPress: () => void;
}

const ServiceInfo: React.FC<ServiceInfoProps> = ({ service, onCallPress }) => {
  const { theme } = useTheme();

  // ✅ Safely parse coordinates
  const lat = service.latitude != null ? Number(service.latitude) : null;
  const lng = service.longitude != null ? Number(service.longitude) : null;

  const hasValidCoords =
    lat != null &&
    lng != null &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng);

  const renderSectionHeader = (title: string, icon: keyof typeof Ionicons.glyphMap) => (
    <View style={styles.sectionHeader}>
      <View style={[styles.iconContainer, { backgroundColor: theme.colors.navy + '10' }]}>
        <Ionicons name={icon} size={18} color={theme.colors.navy} />
      </View>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title}</Text>
    </View>
  );

  const openInMaps = () => {
    const label = encodeURIComponent(service.name);

    if (hasValidCoords && lat !== null && lng !== null) {
      const url = Platform.select({
        ios: `maps:0,0?q=${label}@${lat},${lng}`,
        android: `geo:0,0?q=${lat},${lng}(${label})`,
      });

      if (url) {
        Linking.openURL(url).catch(err => console.error('An error occurred', err));
      }
    } else {
      const query = encodeURIComponent(`${service.name} ${service.location}`);
      const url = Platform.select({
        ios: `maps:0,0?q=${query}`,
        android: `geo:0,0?q=${query}`,
      });

      if (url) {
        Linking.openURL(url).catch(err => console.error('An error occurred', err));
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.headerSection}>
        <Text style={[styles.serviceName, { color: theme.colors.text }]}>{service.name}</Text>
        
        <View style={styles.statsRow}>
          <View style={[styles.ratingBadge, { backgroundColor: '#FBBF2415' }]}>
            <Ionicons name="star" size={14} color="#FBBF24" />
            <Text style={[styles.ratingText, { color: '#D97706' }]}>{service.rating || 'New'}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <Text style={[styles.reviewCount, { color: theme.colors.textSecondary }]}>
            120 ratings
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.locationContainer} 
          onPress={openInMaps}
          activeOpacity={0.7}
        >
          <View style={[styles.locationIcon, { backgroundColor: theme.colors.navy + '10' }]}>
            <Ionicons name="location" size={14} color={theme.colors.navy} />
          </View>
          <Text style={[styles.locationText, { color: theme.colors.textSecondary }]}>
            {service.location}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Quick Stats/Badges */}
      <View style={styles.quickStatsRow}>
        <View style={[styles.quickStat, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Ionicons name="time" size={18} color={theme.colors.navy} />
          <View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Opening</Text>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>06:00 AM</Text>
          </View>
        </View>
        <View style={[styles.quickStat, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Ionicons name="shield-checkmark" size={18} color="#10B981" />
          <View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Verified</Text>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>Service</Text>
          </View>
        </View>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        {renderSectionHeader('About Venue', 'information-circle')}
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          {service.description || 'Welcome to EzTurf! This premium venue offers top-notch facilities for your favorite sports activities. Book now for an amazing experience.'}
        </Text>
      </View>

      {/* Amenities Section */}
      <View style={styles.section}>
        {renderSectionHeader('Amenities', 'grid')}
        <View style={styles.amenitiesGrid}>
          {[
            { name: 'Parking', icon: 'car' },
            { name: 'Water', icon: 'water' },
            { name: 'Changing Room', icon: 'shirt' },
            { name: 'Floodlights', icon: 'flashlight' }
          ].map((amenity, index) => (
            <View key={index} style={[styles.amenityItem, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <Ionicons name={amenity.icon as any} size={16} color={theme.colors.navy} />
              <Text style={[styles.amenityText, { color: theme.colors.text }]}>{amenity.name}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Location Map Card */}
      <View style={styles.section}>
        {renderSectionHeader('Location', 'map')}
        <TouchableOpacity
          style={[styles.mapCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          onPress={openInMaps}
          activeOpacity={0.8}
        >
          <View style={[styles.mapPreview, { backgroundColor: theme.colors.navy + '05' }]}>
            <Ionicons name="navigate-circle" size={32} color={theme.colors.navy} />
            <Text style={[styles.viewOnMap, { color: theme.colors.navy }]}>View Directions</Text>
          </View>
          <View style={styles.mapInfo}>
             <Text style={[styles.mapLabel, { color: theme.colors.text }]}>Google Maps</Text>
             <Text style={[styles.mapAddress, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                {service.location}
             </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.border} />
        </TouchableOpacity>
      </View>

      {/* Contact Section */}
      {service.contactNumber && (
        <View style={styles.section}>
          {renderSectionHeader('Contact Information', 'call')}
          <TouchableOpacity 
            style={[styles.contactCard, { backgroundColor: theme.colors.navy, shadowColor: theme.colors.navy }]}
            onPress={onCallPress}
            activeOpacity={0.9}
          >
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Have questions?</Text>
              <Text style={styles.contactSubtitle}>Call the venue directly</Text>
            </View>
            <View style={styles.callButtonContainer}>
               <Ionicons name="call" size={20} color={theme.colors.navy} />
            </View>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 20,
  },
  headerSection: {
    marginBottom: 24,
  },
  serviceName: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  ratingText: {
    fontSize: 15,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 14,
  },
  reviewCount: {
    fontSize: 15,
    fontWeight: '600',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  quickStatsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  quickStat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 12,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    marginBottom: 26,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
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
  description: {
    fontSize: 15,
    lineHeight: 24,
    fontWeight: '400',
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    width: '48.5%',
  },
  amenityText: {
    fontSize: 14,
    fontWeight: '600',
  },
  mapCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 14,
  },
  mapPreview: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  viewOnMap: {
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  mapInfo: {
    flex: 1,
  },
  mapLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  mapAddress: {
    fontSize: 13,
    fontWeight: '400',
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 22,
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 2,
  },
  contactSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '500',
  },
  callButtonContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ServiceInfo;
