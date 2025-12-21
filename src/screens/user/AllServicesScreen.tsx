import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  StatusBar,
  ActivityIndicator
} from 'react-native';

import { ScreenWrapper } from '../../components/shared/ScreenWrapper';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Service } from '../../types';
import { serviceAPI } from '../../services/api';
import { useTheme } from '../../contexts/ThemeContext';
import { ServiceSkeletonCard, SkeletonList } from '../../components/shared/Skeletons';
import EmptyState from '../../components/shared/EmptyState';
import ServiceCard from '../../components/user/ServiceCard';
import { Alert } from 'react-native';
import ServiceFilterModal from '../../components/user/ServiceFilterModal';
import { useLocation } from '../../hooks/useLocation';
import CitySelectionModal from '../../components/user/CitySelectionModal';
import ServiceSearchModal from '../../components/user/ServiceSearchModal';
import GradientHeader from '../../components/shared/GradientHeader';

const AllServicesScreen = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  
  // City can be passed via params or fall back to location hook
  const { city: paramCity } = route.params || {};

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [activeFilterParams, setActiveFilterParams] = useState<{date: string, slotId: number, city: string} | null>(null);
  
  // Location bits
  const { location, manualCity, setCityManually, detectAndSetToCurrentCity, loading: locationLoading } = useLocation();
  const [showCityModal, setShowCityModal] = useState(false);

  // Consolidated city source: Param > Manual > Detected
  const effectiveCity = paramCity || manualCity || location?.city;

  // Refresh data when screen gains focus or location changes
  useFocusEffect(
    useCallback(() => {
      // Avoid fetching if filter is active, or if location is still being detected
      if (isFilterActive || locationLoading) return;

      if (effectiveCity) {
         if(services.length === 0) {
             setPage(0);
             setHasMore(true);
             fetchServicesByCity(effectiveCity, 0, false);
         }
      } else {
         setLoading(false);
      }
    }, [effectiveCity, locationLoading, isFilterActive])
  );

  const fetchServicesByCity = async (city: string, pageNo: number, isLoadMore: boolean = false) => {
    if (!isLoadMore) setLoading(true);
    try {
      const response = await serviceAPI.getServicesByCity(city, pageNo, 6);
      const newServices = response.data.content || [];
      const isLast = response.data.last;

      if (isLoadMore) {
        setServices(prev => [...prev, ...newServices]);
      } else {
        setServices(newServices);
      }
      
      setHasMore(!isLast);
      if (!isLast) {
          setPage(pageNo + 1);
      }
    } catch (error) {
      console.error('Error fetching services by city:', error);
      Alert.alert('Error', 'Failed to fetch services for this city');
      if (!isLoadMore) setServices([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!hasMore || loadingMore || loading || isFilterActive) return;
    
    if (effectiveCity) {
        setLoadingMore(true);
        fetchServicesByCity(effectiveCity, page, true); 
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setPage(0);
    setHasMore(true);

    if (isFilterActive && activeFilterParams) {
      serviceAPI.searchByAvailability(activeFilterParams)
        .then(response => {
          setServices(response.data); 
        })
        .catch(error => {
           console.error('Error refreshing search:', error);
           Alert.alert('Error', 'Failed to refresh search results');
        })
        .finally(() => {
          setRefreshing(false);
        });
    } else {
      if (effectiveCity) {
        fetchServicesByCity(effectiveCity, 0, false);
      } else {
        setRefreshing(false);
      }
    }
  };
  
  const renderFooter = () => {
      if (loadingMore) {
          return (
              <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color={theme.colors.primary} />
              </View>
          );
      }
      
      if (!hasMore && services.length > 0 && !loading) {
          return (
              <View style={styles.endListFooter}>
                  <View style={styles.footerDivider} />
                  <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
                      You've reached the end! {'\n'}
                      More top-tier services are being onboarded soon.
                  </Text>
                  <Ionicons name="sparkles-outline" size={16} color={theme.colors.primary} style={{ marginTop: 8 }} />
              </View>
          );
      }
      
      return <View style={{ height: 20 }} />;
  };

  const handleSearch = () => {
    setShowSearchModal(true);
  };

  const handleFilterApply = async (date: string, slotId: number, city: string, activityId?: number) => {
    setLoading(true);
    // Reset pagination for filtered view (assuming filter API returns all or single page for now)
    setPage(0);
    setHasMore(false); 
    
    console.log('Applying filter - Activity:', activityId);

    try {
      const response = await serviceAPI.searchByAvailability({
        date,
        slotId,
        city: city || '', 
      });
      console.log('Search availability results:', response.data);
      setServices(response.data);
      setIsFilterActive(true);
      setActiveFilterParams({ date, slotId, city: city || '' });
    } catch (error) {
      console.error('Error searching by availability:', error);
      Alert.alert('Error', 'Failed to search services. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setIsFilterActive(false);
    setActiveFilterParams(null);
    setPage(0);
    setHasMore(true);
    
    if (effectiveCity) {
       fetchServicesByCity(effectiveCity, 0, false);
    } else {
       setLoading(false);
       setServices([]);
    }
  };



  const renderServiceCard = ({ item }: { item: Service }) => (
    <ServiceCard
      service={item}
      onPress={() => navigation.navigate('ServiceDetail', { serviceId: item.id })}
    />
  );



  return (
    <ScreenWrapper 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      safeAreaEdges={['left', 'right', 'bottom']}
    >
      <StatusBar barStyle="light-content" />
        
      {/* Search Header */} 
      <GradientHeader 
        title="Explore"
        subtitle={`${effectiveCity || 'Locating'} Venues`}
        showBack={true}
        rightElement={
          <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
            <TouchableOpacity onPress={handleSearch}>
               <Ionicons name="search" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowFilterModal(true)}>
               <Ionicons 
                  name={isFilterActive ? "funnel" : "funnel-outline"} 
                  size={24} 
                  color={isFilterActive ? theme.colors.warning : "#FFFFFF"} // Warning color for active state vs white
                />
            </TouchableOpacity>
          </View>
        }
      />
      
      {/* Removed old Search Header View */}
        
        {loading ? (
          <SkeletonList
              count={4}
              renderItem={() => <ServiceSkeletonCard />}
              contentContainerStyle={styles.list}
          />
        ) : (
          <>
            {/* Filter active check handled in filters generally, simplifying for UI match */}
            
             {/* Search/Floating Filter trigger can be floated or added here if needed, 
                 but matching the UI image, it's cleaner. We can add a search icon in header? */}

            {services.length === 0 ? (
              <EmptyState
                icon="football-outline" 
                title="No Available Services"
                description="Check back later."
              />
            ) : (
              <FlatList
                data={services}
                renderItem={renderServiceCard}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.list}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor="#FFFFFF" 
                  />
                }
              />
            )}
          </>
        )}


      
      {/* Modals remain same */}
      <ServiceSearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        city={effectiveCity || ''}
        onResultPress={(service) => navigation.navigate('ServiceDetail', { serviceId: service.id })}
      />

      <ServiceFilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApply={handleFilterApply}
        initialCity={effectiveCity || ''}
      />

      <CitySelectionModal
        visible={showCityModal}
        onClose={() => setShowCityModal(false)}
        onSelectCity={(city) => setCityManually(city)}
        onUseCurrentLocation={detectAndSetToCurrentCity}
        currentCity={effectiveCity}
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Removed unused search header styles


  list: {
    padding: 16,
    paddingBottom: 40, 
  },

  
  // Existing Styles maintained where needed
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endListFooter: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  footerDivider: {
    width: 60,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)', // Adjusted for dark bg
    borderRadius: 2,
    marginBottom: 20,
  },
  footerText: {
     color: 'rgba(255,255,255,0.7)',
     textAlign: 'center',
  },
  
  activeFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  activeFilterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  clearFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
  clearFilterText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default AllServicesScreen;
