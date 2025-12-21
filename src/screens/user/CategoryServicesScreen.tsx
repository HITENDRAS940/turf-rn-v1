import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, StatusBar, Modal, TextInput, Keyboard, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import api, { serviceAPI } from '../../services/api';
import GradientHeader from '../../components/shared/GradientHeader';
import ServiceCard from '../../components/user/ServiceCard';
import { Service, RootStackParamList, PageResponse } from '../../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ServiceSkeletonCard, SkeletonList } from '../../components/shared/Skeletons';
import EmptyState from '../../components/shared/EmptyState';
import { ScreenWrapper } from '../../components/shared/ScreenWrapper';

import ServiceSearchModal from '../../components/user/ServiceSearchModal';

type CategoryServicesRouteProp = RouteProp<RootStackParamList, 'CategoryServices'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CategoryServicesScreen = () => {
  const { theme } = useTheme();
  const route = useRoute<CategoryServicesRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { activityId, activityName, city } = route.params;

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search State
  const [showSearchModal, setShowSearchModal] = useState(false);

  const fetchServices = async (pageNo: number, shouldAppend: boolean = false) => {
    try {
      if (pageNo === 0) setLoading(true);
      else setLoadingMore(true);
      setError(null);

      const response = await api.service.getServicesByActivity(activityId, city, pageNo, 10);
      const data: PageResponse<Service> = response.data;

      if (shouldAppend) {
        setServices(prev => [...prev, ...data.content]);
      } else {
        setServices(data.content);
      }
      
      setHasMore(!data.last);
      setPage(pageNo);
    } catch (err) {
      console.error('Error fetching category services:', err);
      setError('Failed to load services. Please try again.');
    } finally {
      if (pageNo === 0) setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchServices(0);
  }, [activityId, city]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
        fetchServices(page + 1, true);
    }
  };

  const renderItem = ({ item }: { item: Service }) => (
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
      <GradientHeader 
        title={activityName}
        subtitle={`${city} • ${services.length} Services`}
        showBack={true}
        rightElement={
          <TouchableOpacity onPress={() => setShowSearchModal(true)}>
             <Ionicons name="search" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        }
      />

      {/* Reusable Search Modal */}
      <ServiceSearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        city={city}
        activity={activityName?.toUpperCase()}
        activityName={activityName}
        onResultPress={(service) => navigation.navigate('ServiceDetail', { serviceId: service.id })}
      />

      {loading ? (
        <SkeletonList
            count={4}
            renderItem={() => <ServiceSkeletonCard />}
            contentContainerStyle={styles.listContent}
        />
      ) : error ? (
        <View style={styles.centerContainer}>
            <EmptyState
                icon="alert-circle-outline"
                title="Oops!"
                description={error || "Something went wrong"}
            />
            <TouchableOpacity onPress={() => fetchServices(0)} style={{ marginTop: 20, padding: 10 }}>
                <Text style={{ color: theme.colors.primary }}>Try Again</Text>
            </TouchableOpacity>
        </View>
      ) : services.length === 0 ? (
        <View style={styles.centerContainer}>
            <EmptyState
                icon="search-outline"
                title="No Services Found"
                description={`No ${activityName} services found in ${city}.`}
            />
        </View>
      ) : (
        <FlatList
          data={services}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
              </View>
            ) : null
          }
        />
      )}
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default CategoryServicesScreen;
