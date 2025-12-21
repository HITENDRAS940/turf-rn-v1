import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../../components/shared/ScreenWrapper';
import { Ionicons } from '@expo/vector-icons';
import { Service, Booking } from '../../types';
import { serviceAPI, bookingAPI } from '../../services/api';
import { useTheme } from '../../contexts/ThemeContext';
import LoadingState from '../../components/shared/LoadingState';
import { ActivitySkeletonCard, SkeletonList } from '../../components/shared/Skeletons';
import { useLocation } from '../../hooks/useLocation';
import CitySelectionModal from '../../components/user/CitySelectionModal';
import { ACTIVITY_THEMES, DEFAULT_THEME } from '../../contexts/ThemeContext';
import { Activity } from '../../types';


const HomeScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [activities, setActivities] = useState<Activity[]>([]);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);

  // Location bits
  const { location, manualCity, setCityManually, detectAndSetToCurrentCity, loading: locationLoading } = useLocation();
  const [showCityModal, setShowCityModal] = useState(false);

  useEffect(() => {
     fetchActivities();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchLastBooking();
    }, [])
  );

  const fetchActivities = async () => {
    setLoading(true);
    try {
        const response = await serviceAPI.getActivities();
        setActivities(response.data);
    } catch (error) {
        console.error("Failed to fetch activities", error);
    } finally {
        setLoading(false);
    }
  };

  const fetchLastBooking = async () => {
    try {
      const response = await bookingAPI.getUserBookings();
      // Check if response.data is array directly or inside a property (handling potential mock variations)
      const data = Array.isArray(response.data) ? response.data : (response.data as any)?.bookings || [];
      
      if (Array.isArray(data) && data.length > 0) {
        // Sort by bookingDate descending
        const sorted = [...data].sort((a: Booking, b: Booking) => {
          return new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime();
        });
        setLastBooking(sorted[0]);
      } else {
        setLastBooking(null);
      }
    } catch (error) {
      console.log('Failed to fetch bookings', error);
      // Fail silently for UI
    }
  };

  const handleActivityPress = (activity: Activity) => {
      const city = manualCity || location?.city || '';
      navigation.navigate('CategoryServices', { 
          activityId: activity.id, 
          activityName: activity.name,
          city 
      });
  };

  const renderActivityItem = ({ item }: { item: Activity }) => {
      const themeConfig = ACTIVITY_THEMES[item.name] || DEFAULT_THEME;
      
      return (
        <TouchableOpacity
            style={styles.activityCard}
            onPress={() => handleActivityPress(item)}
            activeOpacity={0.9}
        >
            <LinearGradient
              colors={themeConfig.colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.activityCardGradient}
            >
              <Text style={styles.activityCardTitle} numberOfLines={1} adjustsFontSizeToFit>
                  {item.name}
              </Text>
              
              <View style={styles.activityIconContainer}>
                  <Ionicons 
                      name={themeConfig.icon} 
                      size={64} 
                      color="rgba(255,255,255,0.25)" 
                  />
              </View>
            </LinearGradient>
        </TouchableOpacity>
      );
  };

  return (
    <ScreenWrapper 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      safeAreaEdges={['bottom', 'left', 'right']}
    >
      {/* Custom Header */}
      <View style={[styles.headerContainer, { paddingTop: Math.max(insets.top + 20, 20) }]}>
        <View style={styles.headerTopRow}>
            <View>
                <Text style={[styles.headerTitleMain, { color: theme.colors.text }]}>
                    Your game.
                </Text>
                <Text style={[styles.headerTitleSub, { color: theme.colors.textSecondary }]}>
                    Your venue.
                </Text>
            </View>
            
            <TouchableOpacity 
                style={[styles.locationBadge, { backgroundColor: theme.colors.card, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: {width:0, height:4} }]}
                onPress={() => setShowCityModal(true)}
            >
                <Ionicons name="location" size={20} color={theme.colors.primary} />
                <Text style={[styles.locationText, { color: theme.colors.text }]}>
                    {manualCity || location?.city || 'Select City'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme.colors.textSecondary} />
            </TouchableOpacity>
        </View>
      </View>
      
      {/* Activity List */}
      <View style={styles.sectionHeaderContainer}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Choose your Sport</Text>
      </View>
      <View style={styles.activityListContainer}>
          {loading ? (
            <SkeletonList
                count={3}
                horizontal
                renderItem={() => <ActivitySkeletonCard />}
                contentContainerStyle={styles.activityListContent}
            />
          ) : (
            <FlatList
              data={activities}
              renderItem={renderActivityItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.activityListContent}
            />
          )}
      </View>

      {/* Discover All Card */}
      <View style={{ padding: 20 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 16 }]}>All Venues</Text>
        <TouchableOpacity
          style={[styles.exploreButton, { backgroundColor: theme.colors.card }]}
          onPress={() => navigation.navigate('AllServices', { city: manualCity || location?.city })}
          activeOpacity={0.9}
        >
           <LinearGradient
                colors={['#1F2937', '#111827']} 
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.exploreGradient}
            >
                <View style={[styles.exploreContent, { zIndex: 2 }]}>
                    <Text style={styles.exploreTitle}>Discover All Venues</Text>
                    <Text style={styles.exploreSubtitle}>Find the perfect Venue in {manualCity || location?.city || 'your city'}</Text>
                </View>
                <Ionicons name="arrow-forward-circle" size={44} color="#10B981" style={{zIndex: 2}} />
                
                <View style={{ position: 'absolute', bottom: -10, right: -10, zIndex: 1, opacity: 0.1 }}> 
                   <Ionicons 
                      name="map" 
                      size={120} 
                      color="#FFFFFF" 
                   />
                </View>
           </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Recent Booking Card */}
      {lastBooking && (
        <View style={{ paddingHorizontal: 20, paddingBottom: 30 }}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 16 }]}>Jump Back In</Text>
          <View style={[styles.recentBookingCard, { backgroundColor: theme.colors.card }]}>
            <View style={styles.recentBookingHeader}>
                <View style={[styles.recentIconBox, { backgroundColor: theme.colors.primary + '15' }]}>
                    <Ionicons name="football-outline" size={24} color={theme.colors.primary} />
                </View>
                <View style={styles.recentInfo}>
                    <Text style={[styles.recentTitle, { color: theme.colors.text }]} numberOfLines={1}>
                        {lastBooking.serviceName}
                    </Text>
                    <Text style={[styles.recentDate, { color: theme.colors.textSecondary }]}>
                        {lastBooking.bookingDate}
                    </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: '#10B98115' }]}>
                    <Text style={styles.statusText}>
                        {lastBooking.status}
                    </Text>
                </View>
            </View>
            
            <TouchableOpacity 
                style={[styles.rebookButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => {
                    if (lastBooking?.serviceId) {
                         navigation.navigate('ServiceDetail', { serviceId: lastBooking.serviceId });
                    } else {
                        // Fallback if no ID (shouldn't happen with real data, but safe to handle)
                        console.warn('No service ID found in booking');
                    }
                }}
            >
                <Text style={styles.rebookText}>Book Again</Text>
                <Ionicons name="arrow-forward" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <CitySelectionModal
        visible={showCityModal}
        onClose={() => setShowCityModal(false)}
        onSelectCity={(city) => setCityManually(city)}
        onUseCurrentLocation={detectAndSetToCurrentCity}
        currentCity={manualCity || location?.city}
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  headerTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 20,
  },
  headerTitleMain: {
      fontSize: 34,
      fontWeight: '800',
      lineHeight: 40,
      letterSpacing: -1,
  },
  headerTitleSub: {
    fontSize: 34,
    fontWeight: '800', 
    lineHeight: 40,
    letterSpacing: -1,
    opacity: 0.5,
  },
  locationBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 100,
      gap: 8,
  },
  locationText: {
      fontSize: 16,
      fontWeight: '700',
  },
  sectionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800', 
    letterSpacing: -0.5,
  },
  activityListContainer: {
     paddingBottom: 8,
  },
  activityListContent: {
      paddingHorizontal: 20,
      gap: 16,
      paddingBottom: 16,
  },
  activityCard: {
      width: 140, 
      height: 180, 
      borderRadius: 24,
      overflow: 'hidden',
      elevation: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      backgroundColor: '#FFFFFF',
  },
  activityCardGradient: {
      flex: 1,
      padding: 16,
      justifyContent: 'space-between',
  },
  activityCardTitle: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '800',
      zIndex: 2,
  },
  activityIconContainer: {
      position: 'absolute',
      bottom: -15,
      right: -15,
      zIndex: 1,
      transform: [{rotate: '-10deg'}] 
  },
  exploreButton: {
      borderRadius: 24,
      marginTop: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
  },
  exploreGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 24,
      borderRadius: 24,
      overflow: 'hidden', 
      height: 120,
  },
  exploreContent: {
      flex: 1,
      marginRight: 16,
      justifyContent: 'center',
  },
  exploreTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: '#FFFFFF',
      marginBottom: 6,
  },
  exploreSubtitle: {
      fontSize: 13,
      color: 'rgba(255,255,255,0.7)',
      fontWeight: '500',
  },
  
  // Recent Booking Styles
  recentBookingCard: {
      borderRadius: 24,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
  },
  recentBookingHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
  },
  recentIconBox: {
      width: 48,
      height: 48,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
  },
  recentInfo: {
      flex: 1,
  },
  recentTitle: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 4,
  },
  recentDate: {
      fontSize: 13,
      fontWeight: '500',
  },
  statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 12,
  },
  statusText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#10B981',
      textTransform: 'uppercase',
  },
  rebookButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: 16,
      gap: 8,
  },
  rebookText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '700',
  },
});

export default HomeScreen;

