import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Keyboard,
  StatusBar,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { serviceAPI } from '../../services/api';
import { Service } from '../../types';
import { ScreenWrapper } from '../shared/ScreenWrapper';

interface ServiceSearchModalProps {
  visible: boolean;
  onClose: () => void;
  city: string;
  activity?: string;
  activityName?: string;
  onResultPress: (service: Service) => void;
}

const ServiceSearchModal: React.FC<ServiceSearchModalProps> = ({
  visible,
  onClose,
  city,
  activity,
  activityName,
  onResultPress,
}) => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Service[]>([]);
  const [searching, setSearching] = useState(false);

  const performSearch = useCallback(async (query: string) => {
    if (!query || query.trim().length < 3) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    try {
      const response = await serviceAPI.searchServices(
        query.trim(),
        city || '',
        activity?.toUpperCase()
      );
      setSearchResults(response.data);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, [city, activity]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim().length >= 3) {
        performSearch(searchQuery);
      } else {
        setSearchResults([]);
        setSearching(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, performSearch]);

  const handleClose = () => {
    setSearchQuery('');
    setSearchResults([]);
    onClose();
  };

  const renderSearchResult = ({ item }: { item: Service }) => (
    <TouchableOpacity
      style={[
        styles.searchResultItem,
        { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border },
      ]}
      onPress={() => {
        handleClose();
        onResultPress(item);
      }}
    >
      <Image
        source={{ uri: item.image }}
        style={styles.resultImage}
        defaultSource={require('../../../assets/adaptive-icon.png')}
      />
      <View style={styles.searchResultContent}>
        <View style={styles.nameRow}>
          <Text style={[styles.searchResultName, { color: theme.colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          {item.rating && (
            <View style={[styles.ratingTag, { backgroundColor: theme.colors.primary + '15' }]}>
              <Ionicons name="star" size={12} color="#FBBF24" />
              <Text style={[styles.ratingText, { color: theme.colors.primary }]}>
                {item.rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.searchResultLocationRow}>
          <Ionicons name="location-outline" size={14} color={theme.colors.gray} />
          <Text style={[styles.searchResultLocation, { color: theme.colors.textSecondary }]} numberOfLines={1}>
            {item.location}
          </Text>
        </View>
      </View>
      <View style={[styles.chevronContainer, { backgroundColor: theme.colors.primary + '10' }]}>
        <Ionicons name="chevron-forward" size={16} color={theme.colors.primary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
    <ScreenWrapper 
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        safeAreaEdges={['left', 'right', 'bottom']}
      >
        <StatusBar barStyle="light-content" />
        
        <LinearGradient
          colors={['#1F2937', '#111827']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.titleContainer}>
              <Text style={styles.headerTitle}>
                {activityName ? `Search ${activityName}` : 'Search Venues'}
              </Text>
              <Text style={styles.headerSubtitle}>
                {city || 'Everywhere'}
              </Text>
            </View>
            <View style={{ width: 44 }} />
          </View>
        </LinearGradient>

        <View style={styles.searchSection}>
          <View
            style={[
              styles.searchInputContainer,
              { borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
            ]}
          >
            <Ionicons name="search" size={20} color={theme.colors.primary} />
            <TextInput
              style={[styles.searchInput, { color: theme.colors.text }]}
              placeholder={
                activityName
                  ? `Find ${activityName.toLowerCase()} in your city...`
                  : 'Search for any sports venue...'
              }
              placeholderTextColor={theme.colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus={true}
              returnKeyType="search"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
                <Ionicons name="close-circle" size={20} color={theme.colors.gray} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {searching ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary, marginTop: 16 }]}>
              Finding best venues...
            </Text>
          </View>
        ) : searchQuery.trim().length >= 3 && searchResults.length === 0 ? (
          <View style={styles.centerContainer}>
            <View style={[styles.noResultsIcon, { backgroundColor: theme.colors.surface }]}>
              <Ionicons name="search-outline" size={48} color={theme.colors.gray} />
            </View>
            <Text style={[styles.noResultsText, { color: theme.colors.text }]}>
              No venues found
            </Text>
            <Text style={[styles.noResultsSubtext, { color: theme.colors.textSecondary }]}>
              Try searching with a different name or location
            </Text>
          </View>
        ) : (
          <FlatList
            data={searchResults}
            renderItem={renderSearchResult}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              !searchQuery.trim() ? (
                <View style={styles.initialState}>
                  <Ionicons name="rocket-outline" size={60} color={theme.colors.border} />
                  <Text style={[styles.infoText, { color: theme.colors.textSecondary, marginTop: 16 }]}>
                    Type to explore venues
                  </Text>
                </View>
              ) : null
            }
          />
        )}
      </ScreenWrapper>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: 20,
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginTop: 2,
    fontWeight: '500',
  },
  searchSection: {
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    fontWeight: '500',
  },
  clearButton: {
    padding: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  initialState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  infoText: {
    fontSize: 16,
    fontWeight: '500',
  },
  noResultsIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  noResultsText: {
    fontSize: 20,
    fontWeight: '700',
  },
  noResultsSubtext: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 12,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  resultImage: {
    width: 56,
    height: 56,
    borderRadius: 16,
    marginRight: 14,
  },
  searchResultContent: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  searchResultName: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  ratingTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
  },
  searchResultLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  searchResultLocation: {
    fontSize: 13,
    fontWeight: '500',
  },
  chevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});

export default ServiceSearchModal;
