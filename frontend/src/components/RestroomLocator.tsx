import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  ActivityIndicator, Platform, Alert, Dimensions, useColorScheme, Linking
} from 'react-native';
import { 
  MapPin, AlertCircle, ShoppingBag, Hotel, Fuel, Utensils, Coffee, 
  HeartPulse, Train, Plane, Bus, Compass, ArrowLeft, Star, Phone, 
  Clock, Copy, Check, RefreshCw, X, ChevronRight, Navigation
} from 'lucide-react-native';
import * as Location from 'expo-location';
import { api } from '../api';
import { NearbyPlace } from '../types';

let MapView: any = null;
let Marker: any = null;

if (Platform.OS !== 'web') {
  try {
    const Maps = require('react-native-maps');
    MapView = Maps.default || Maps;
    Marker = Maps.Marker;
  } catch (e) {
    console.error('Failed to load react-native-maps', e);
  }
}

// Categories list
const CATEGORIES = [
  'All',
  'Shopping Mall',
  'Hotel',
  'Petrol Station',
  'Restaurant',
  'Cafe',
  'Hospital',
  'Metro Station',
  'Railway Station',
  'Airport',
  'Bus Terminal'
];

export default function RestroomLocator() {
  const systemColorScheme = useColorScheme();
  const isDark = systemColorScheme === 'dark';

  const [permissionStatus, setPermissionStatus] = useState<'undetermined' | 'granted' | 'denied'>('undetermined');
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [places, setPlaces] = useState<NearbyPlace[]>([]);
  const [filteredPlaces, setFilteredPlaces] = useState<NearbyPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeView, setActiveView] = useState<'map_list' | 'details'>('map_list');
  const [detailedPlace, setDetailedPlace] = useState<NearbyPlace | null>(null);
  const [copied, setCopied] = useState(false);

  // Load and check location permissions on mount
  useEffect(() => {
    checkLocationPermission();
  }, []);

  // Reload places when category changes or when location changes
  useEffect(() => {
    if (location) {
      fetchNearbyPlaces();
    }
  }, [activeCategory, location]);

  const checkLocationPermission = async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setPermissionStatus(status as any);
      
      if (status === 'granted') {
        await retrieveLocation();
      } else if (status === 'undetermined') {
        // Automatically ask on first screen enter
        await handleRequestPermission();
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error('Error checking permission status', err);
      setLoading(false);
    }
  };

  const handleRequestPermission = async () => {
    setLoading(true);
    try {
      const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(status as any);
      
      if (status === 'granted') {
        await retrieveLocation();
      } else {
        setLoading(false);
        if (!canAskAgain) {
          Alert.alert(
            'Location Access Needed',
            'GoDiva needs GPS permission to discover nearby washrooms. Please enable it in your device settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() }
            ]
          );
        }
      }
    } catch (err) {
      console.error('Error requesting permission', err);
      setLoading(false);
    }
  };

  const retrieveLocation = async () => {
    try {
      setLoading(true);
      const currentLoc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation({
        latitude: currentLoc.coords.latitude,
        longitude: currentLoc.coords.longitude,
      });
    } catch (err) {
      console.error('Error retrieving coordinates', err);
      // Fallback coordinates (Connaught Place, Delhi) if GPS fails on emulator
      setLocation({
        latitude: 28.6304,
        longitude: 77.2177,
      });
    }
  };

  const fetchNearbyPlaces = async () => {
    if (!location) return;
    try {
      setLoading(true);
      const categoryParam = activeCategory === 'All' ? undefined : activeCategory;
      const data = await api.getRestrooms(location.latitude, location.longitude, 3000, categoryParam);
      setPlaces(data);
      setFilteredPlaces(data);
      setSelectedPlace(null);
    } catch (err) {
      console.error('Error fetching restrooms from server', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlace = async (place: NearbyPlace) => {
    setActiveView('details');
    setLoadingDetails(true);
    setCopied(false);
    try {
      const details = await api.getRestroomDetails(place.id);
      
      // Preserve distance calculated during search
      setDetailedPlace({
        ...details,
        distance: place.distance
      });
    } catch (err) {
      console.error('Failed to load place details', err);
      // Fallback to item details we already have
      setDetailedPlace(place);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleNavigate = (place: NearbyPlace) => {
    const label = encodeURIComponent(place.name);
    const url = Platform.select({
      ios: `maps://app?daddr=${place.lat},${place.lng}&saddr=Current%20Location`,
      android: `google.navigation:q=${place.lat},${place.lng}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`
    });
    
    Linking.openURL(url!).catch(() => {
      const fallbackUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
      Linking.openURL(fallbackUrl);
    });
  };

  const handleCopyAddress = (address: string) => {
    if (Platform.OS === 'web') {
      navigator.clipboard.writeText(address);
    } else {
      // Standard React Native clipboard fallback
      const Clipboard = require('react-native').Clipboard;
      Clipboard.setString(address);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper details mapping
  const getCategoryDetails = (category: string) => {
    switch (category) {
      case 'Shopping Mall':
        return { icon: ShoppingBag, color: '#E17FA0', bg: isDark ? '#4A2534' : '#FFF3F7' };
      case 'Hotel':
        return { icon: Hotel, color: '#4A90E2', bg: isDark ? '#1C314E' : '#EDF5FF' };
      case 'Petrol Station':
        return { icon: Fuel, color: '#F5A623', bg: isDark ? '#4E3A1A' : '#FFF8EE' };
      case 'Restaurant':
        return { icon: Utensils, color: '#E04A5E', bg: isDark ? '#4A2126' : '#FFF1F3' };
      case 'Cafe':
        return { icon: Coffee, color: '#A06A42', bg: isDark ? '#402E23' : '#FAF2EC' };
      case 'Hospital':
        return { icon: HeartPulse, color: '#2CA01C', bg: isDark ? '#193A1B' : '#F1FDF0' };
      case 'Metro Station':
        return { icon: Train, color: '#0097A7', bg: isDark ? '#133B44' : '#F0FBFC' };
      case 'Railway Station':
        return { icon: Train, color: '#7E57C2', bg: isDark ? '#2E2248' : '#F5F0FC' };
      case 'Airport':
        return { icon: Plane, color: '#5C6BC0', bg: isDark ? '#222A4E' : '#F0F2FC' };
      case 'Bus Terminal':
        return { icon: Bus, color: '#78909C', bg: isDark ? '#2E383C' : '#F4F7F8' };
      default:
        return { icon: MapPin, color: '#C7548A', bg: isDark ? '#4A2534' : '#FFF3F7' };
    }
  };

  // Theming colors based on state
  const theme = {
    bg: isDark ? '#1A0C16' : '#FFF3F7',
    cardBg: isDark ? '#2B1A26' : '#ffffff',
    textMain: isDark ? '#FFF0F6' : '#6B3F5E',
    textSub: isDark ? '#D9A7C7' : '#7A3E63',
    border: isDark ? '#4D2F44' : '#FBDCE9',
    accent: isDark ? '#F593B6' : '#E17FA0',
    accentDark: isDark ? '#E17FA0' : '#C7548A',
    inputBg: isDark ? '#3D2437' : '#FFFFFF',
    loader: isDark ? '#F593B6' : '#E17FA0',
  };

  // Render Permission Error Screen
  if (permissionStatus === 'denied') {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={styles.centerContainer}>
          <View style={[styles.alertIconBg, { backgroundColor: theme.border }]}>
            <MapPin size={48} color={theme.accentDark} />
          </View>
          <Text style={[styles.errorHeading, { color: theme.textMain }]}>Location Access Required</Text>
          <Text style={[styles.errorSubtitle, { color: theme.textSub }]}>
            GoDiva utilizes your device's location to scan for nearby establishments (malls, hotels, cafes) that typically offer clean and sanitary restrooms.
          </Text>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: theme.accent }]}
            onPress={handleRequestPermission}
          >
            <RefreshCw size={16} color="#ffffff" style={styles.buttonIcon} />
            <Text style={styles.retryButtonText}>Grant Location Access</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Render Details View
  if (activeView === 'details') {
    const isMock = detailedPlace?.id?.startsWith('mock_');
    const catDetails = getCategoryDetails(detailedPlace?.category || '');
    const CatIcon = catDetails.icon;

    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        {/* Detail Header */}
        <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
          <TouchableOpacity 
            style={[styles.backButton, { borderColor: theme.border }]}
            onPress={() => setActiveView('map_list')}
          >
            <ArrowLeft size={18} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.textMain }]}>Establishment Details</Text>
          <View style={{ width: 34 }} />
        </View>

        {loadingDetails ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.loader} />
            <Text style={[styles.loadingText, { color: theme.textSub }]}>Retrieving details...</Text>
          </View>
        ) : detailedPlace ? (
          <ScrollView contentContainerStyle={styles.detailsScroll}>
            {/* Main Cover Card */}
            <View style={[styles.detailsCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
              <View style={[styles.detailCategoryBadge, { backgroundColor: catDetails.bg }]}>
                <CatIcon size={14} color={catDetails.color} />
                <Text style={[styles.detailCategoryText, { color: catDetails.color }]}>
                  {detailedPlace.category}
                </Text>
              </View>

              <Text style={[styles.detailName, { color: theme.textMain }]}>
                {detailedPlace.name}
              </Text>

              {detailedPlace.rating ? (
                <View style={styles.detailRatingRow}>
                  <View style={styles.starsRow}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star 
                        key={idx} 
                        size={14} 
                        color={idx < Math.round(detailedPlace.rating || 0) ? '#FFC107' : '#E0E0E0'} 
                        fill={idx < Math.round(detailedPlace.rating || 0) ? '#FFC107' : 'none'}
                      />
                    ))}
                  </View>
                  <Text style={[styles.ratingNumber, { color: theme.textMain }]}>
                    {detailedPlace.rating.toFixed(1)}
                  </Text>
                  {detailedPlace.user_ratings_total && (
                    <Text style={[styles.ratingCountText, { color: theme.textSub }]}>
                      ({detailedPlace.user_ratings_total} reviews)
                    </Text>
                  )}
                </View>
              ) : (
                <Text style={[styles.noRatingText, { color: theme.textSub }]}>No ratings available</Text>
              )}

              <View style={styles.distanceMetricRow}>
                <MapPin size={14} color={theme.accentDark} />
                <Text style={[styles.distanceMetricText, { color: theme.accentDark }]}>
                  {detailedPlace.distance || 'Nearby'}
                </Text>
                {detailedPlace.open_now !== undefined && (
                  <View style={[
                    styles.statusIndicator, 
                    { backgroundColor: detailedPlace.open_now ? '#E6FFFA' : '#FFF5F5' }
                  ]}>
                    <Text style={[
                      styles.statusIndicatorText, 
                      { color: detailedPlace.open_now ? '#0D9488' : '#C53030' }
                    ]}>
                      {detailedPlace.open_now ? 'OPEN NOW' : 'CLOSED'}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Address Row Card */}
            <View style={[styles.infoSection, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
              <Text style={[styles.infoSectionLabel, { color: theme.textSub }]}>FULL ADDRESS</Text>
              <Text style={[styles.infoSectionContent, { color: theme.textMain }]}>
                {detailedPlace.address}
              </Text>
              <TouchableOpacity 
                style={[styles.copyButton, { borderColor: theme.border }]}
                onPress={() => handleCopyAddress(detailedPlace.address)}
              >
                {copied ? <Check size={14} color="#0D9488" /> : <Copy size={14} color={theme.textSub} />}
                <Text style={[styles.copyButtonText, { color: copied ? '#0D9488' : theme.textSub }]}>
                  {copied ? 'Copied Address' : 'Copy Address'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Phone Row Card */}
            {detailedPlace.phone_number && (
              <View style={[styles.infoSection, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                <Text style={[styles.infoSectionLabel, { color: theme.textSub }]}>PHONE NUMBER</Text>
                <TouchableOpacity 
                  style={styles.phoneTouch}
                  onPress={() => Linking.openURL(`tel:${detailedPlace.phone_number}`)}
                >
                  <Phone size={16} color={theme.accentDark} />
                  <Text style={[styles.phoneText, { color: theme.accentDark }]}>
                    {detailedPlace.phone_number}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Opening Hours */}
            {detailedPlace.opening_hours && detailedPlace.opening_hours.length > 0 && (
              <View style={[styles.infoSection, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                <View style={styles.hoursHeaderRow}>
                  <Clock size={16} color={theme.textSub} />
                  <Text style={[styles.infoSectionLabel, { color: theme.textSub, marginBottom: 0 }]}>
                    WEEKLY HOURS
                  </Text>
                </View>
                <View style={styles.hoursList}>
                  {detailedPlace.opening_hours.map((line, idx) => (
                    <Text key={idx} style={[styles.hoursLineText, { color: theme.textMain }]}>
                      {line}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            {/* Huge Navigate CTA Button */}
            <TouchableOpacity 
              style={[styles.navigateCtaBtn, { backgroundColor: theme.accentDark }]}
              onPress={() => handleNavigate(detailedPlace)}
            >
              <Compass size={18} color="#ffffff" style={styles.buttonIcon} />
              <Text style={styles.navigateCtaBtnText}>Start Navigation Directions</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        ) : (
          <View style={styles.centerContainer}>
            <Text style={[styles.errorHeading, { color: theme.textMain }]}>Could not load details</Text>
            <TouchableOpacity 
              style={[styles.retryButton, { backgroundColor: theme.accent }]}
              onPress={() => setActiveView('map_list')}
            >
              <Text style={styles.retryButtonText}>Go Back to Map</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  // Bounding map ratios for web relative coordinates mapping
  const renderInteractiveMap = () => {
    const isWeb = Platform.OS === 'web';

    if (isWeb) {
      // Scale lat/lng of results relative to user position on an SVG box
      const userLat = location?.latitude ?? 28.6304;
      const userLng = location?.longitude ?? 77.2177;
      const latDelta = 0.035;
      const lngDelta = 0.035;

      return (
        <View style={[styles.webMapContainer, { borderColor: theme.border }]}>
          {/* Custom Web Grid Map background */}
          <View style={styles.webMapGrid}>
            <View style={[styles.gridLine, styles.gridLineH, { top: '25%', borderColor: theme.border }]} />
            <View style={[styles.gridLine, styles.gridLineH, { top: '50%', borderColor: theme.border }]} />
            <View style={[styles.gridLine, styles.gridLineH, { top: '75%', borderColor: theme.border }]} />
            <View style={[styles.gridLine, styles.gridLineV, { left: '25%', borderColor: theme.border }]} />
            <View style={[styles.gridLine, styles.gridLineV, { left: '50%', borderColor: theme.border }]} />
            <View style={[styles.gridLine, styles.gridLineV, { left: '75%', borderColor: theme.border }]} />

            {/* Compass rose backdrop */}
            <View style={styles.webCompassBackdrop}>
              <Compass size={120} color={isDark ? '#3D2034' : '#FDF0F5'} />
            </View>

            {/* Pulse circle for user location */}
            <View style={[styles.userDotPulse, { left: '50%', top: '50%' }]}>
              <View style={[styles.userPulseBorder, { borderColor: theme.accent }]} />
              <View style={[styles.userDotCenter, { backgroundColor: theme.accent }]} />
            </View>
            <Text style={[styles.userDotLabel, { left: '50%', top: '52%', color: theme.textSub }]}>
              Current Location
            </Text>

            {/* Scaled Place Markers */}
            {filteredPlaces.map((place) => {
              const dx = (place.lng - userLng) / lngDelta;
              const dy = -(place.lat - userLat) / latDelta;

              // Constrain percentage bounds between 10% and 90%
              const left = Math.min(88, Math.max(12, 50 + dx * 100)) + '%';
              const top = Math.min(88, Math.max(12, 50 + dy * 100)) + '%';

              const catDetails = getCategoryDetails(place.category);
              const isSelected = selectedPlace?.id === place.id;

              return (
                <TouchableOpacity
                  key={place.id}
                  style={[
                    styles.webMarker, 
                    { left, top, backgroundColor: isSelected ? theme.accentDark : catDetails.color } as any
                  ]}
                  onPress={() => setSelectedPlace(place)}
                >
                  <MapPin size={12} color="#ffffff" />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Web interactive instructions */}
          <View style={[styles.mapOverlayHint, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.mapOverlayHintText, { color: theme.textSub }]}>
              💻 Interactive web map representation. Run on emulator/device for Google/Apple Maps SDKs.
            </Text>
          </View>
        </View>
      );
    }

    if (MapView) {
      const userLat = location?.latitude ?? 28.6304;
      const userLng = location?.longitude ?? 77.2177;

      return (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: userLat,
            longitude: userLng,
            latitudeDelta: 0.025,
            longitudeDelta: 0.025,
          }}
          showsUserLocation={true}
        >
          {filteredPlaces.map((place) => {
            const catDetails = getCategoryDetails(place.category);
            return (
              <Marker
                key={place.id}
                coordinate={{ latitude: place.lat, longitude: place.lng }}
                pinColor={catDetails.color}
                onPress={() => setSelectedPlace(place)}
              />
            );
          })}
        </MapView>
      );
    }

    return (
      <View style={styles.errorContainer}>
        <AlertCircle size={28} color="#C53030" />
        <Text style={[styles.errorHeading, { color: theme.textMain }]}>Map failed to render</Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
        <MapPin size={20} color={theme.accentDark} />
        <Text style={[styles.title, { color: theme.textMain }]}>Nearby Washrooms</Text>
      </View>

      {/* Category Pills Bar */}
      <View style={[styles.pillsRow, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsScrollContent}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            const catInfo = getCategoryDetails(cat);
            const CatIcon = cat === 'All' ? Compass : catInfo.icon;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.pillButton,
                  { 
                    backgroundColor: isSelected ? theme.accentDark : theme.inputBg,
                    borderColor: isSelected ? theme.accentDark : theme.border 
                  }
                ]}
                onPress={() => setActiveCategory(cat)}
              >
                <CatIcon size={12} color={isSelected ? '#ffffff' : theme.textSub} />
                <Text style={[styles.pillText, { color: isSelected ? '#ffffff' : theme.textMain }]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Map Layout */}
      <View style={styles.mapFrame}>
        {renderInteractiveMap()}

        {/* Selected Marker Quick Details Overlay Sheet */}
        {selectedPlace && (
          <View style={[styles.markerCardOverlay, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <View style={styles.markerCardHeader}>
              <View style={styles.markerCardTitleCol}>
                <View style={styles.categoryBadgeRow}>
                  <View style={[styles.badge, { backgroundColor: getCategoryDetails(selectedPlace.category).bg }]}>
                    <Text style={[styles.badgeText, { color: getCategoryDetails(selectedPlace.category).color }]}>
                      {selectedPlace.category.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={[styles.cardDistance, { color: theme.accentDark }]}>
                    {selectedPlace.distance}
                  </Text>
                </View>
                <Text style={[styles.markerCardName, { color: theme.textMain }]} numberOfLines={1}>
                  {selectedPlace.name}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedPlace(null)}>
                <X size={18} color={theme.textSub} />
              </TouchableOpacity>
            </View>

            {selectedPlace.rating && (
              <View style={styles.overlayRatingRow}>
                <Star size={12} color="#FFC107" fill="#FFC107" />
                <Text style={[styles.overlayRatingText, { color: theme.textMain }]}>
                  {selectedPlace.rating.toFixed(1)} / 5.0
                </Text>
              </View>
            )}

            <View style={styles.markerCardActions}>
              <TouchableOpacity 
                style={[styles.btnOverlayDetails, { borderColor: theme.border }]}
                onPress={() => handleSelectPlace(selectedPlace)}
              >
                <Text style={[styles.btnOverlayDetailsText, { color: theme.textMain }]}>
                  View Details
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.btnOverlayNavigate, { backgroundColor: theme.accentDark }]}
                onPress={() => handleNavigate(selectedPlace)}
              >
                <Navigation size={12} color="#ffffff" style={styles.buttonIcon} />
                <Text style={styles.btnOverlayNavigateText}>Navigate</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Loading overlay for coordinates fetching */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.loader} />
          <Text style={[styles.loadingText, { color: theme.textSub }]}>Scanning nearest establishments...</Text>
        </View>
      ) : (
        /* List Layout Below Map */
        <ScrollView style={styles.listContainer} contentContainerStyle={styles.listContent}>
          <Text style={[styles.listHeader, { color: theme.textMain }]}>
            Nearest Establishments ({filteredPlaces.length})
          </Text>

          {filteredPlaces.length === 0 ? (
            <View style={styles.emptyContainer}>
              <AlertCircle size={32} color={theme.textSub} />
              <Text style={[styles.emptyHeading, { color: theme.textMain }]}>No establishments found</Text>
              <Text style={[styles.emptySubtitle, { color: theme.textSub }]}>
                Try selecting a different category or extending your search radius.
              </Text>
            </View>
          ) : (
            filteredPlaces.map((item) => {
              const catDetails = getCategoryDetails(item.category);
              const CatIcon = catDetails.icon;

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.placeCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
                  onPress={() => handleSelectPlace(item)}
                >
                  <View style={styles.cardHeader}>
                    <View style={[styles.categoryIconCircle, { backgroundColor: catDetails.bg }]}>
                      <CatIcon size={16} color={catDetails.color} />
                    </View>
                    <View style={styles.cardHeaderTitleCol}>
                      <Text style={[styles.placeName, { color: theme.textMain }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View style={styles.cardBadgeRow}>
                        <View style={[styles.badge, { backgroundColor: catDetails.bg }]}>
                          <Text style={[styles.badgeText, { color: catDetails.color }]}>
                            {item.category.toUpperCase()}
                          </Text>
                        </View>
                        {item.open_now !== undefined && (
                          <View style={[
                            styles.badge, 
                            { backgroundColor: item.open_now ? '#E6FFFA' : '#FFF5F5' }
                          ]}>
                            <Text style={[
                              styles.badgeText, 
                              { color: item.open_now ? '#0D9488' : '#C53030' }
                            ]}>
                              {item.open_now ? 'OPEN' : 'CLOSED'}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <ChevronRight size={18} color={theme.textSub} />
                  </View>

                  <View style={styles.cardDetailsRow}>
                    <View style={styles.cardDetailsLeft}>
                      {item.rating && (
                        <View style={styles.ratingRow}>
                          <Star size={12} color="#FFC107" fill="#FFC107" />
                          <Text style={[styles.ratingVal, { color: theme.textMain }]}>
                            {item.rating.toFixed(1)}
                          </Text>
                        </View>
                      )}
                      <Text style={[styles.cardAddressText, { color: theme.textSub }]} numberOfLines={1}>
                        {item.address}
                      </Text>
                    </View>

                    <View style={styles.cardDetailsRight}>
                      <Text style={[styles.placeDistanceText, { color: theme.accentDark }]}>
                        {item.distance}
                      </Text>
                      <TouchableOpacity 
                        style={[styles.btnNavigate, { backgroundColor: theme.accentDark }]}
                        onPress={() => handleNavigate(item)}
                      >
                        <Navigation size={10} color="#ffffff" style={styles.buttonIcon} />
                        <Text style={styles.btnNavigateText}>Directions</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
    borderBottomWidth: 1.5,
  },
  backButton: {
    padding: 8,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    flex: 1,
  },
  pillsRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  pillsScrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  pillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1.5,
    gap: 6,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  mapFrame: {
    height: 240,
    width: '100%',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFill,
  },
  webMapContainer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FAF7FA',
    overflow: 'hidden',
  },
  webMapGrid: {
    flex: 1,
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    borderStyle: 'dashed',
    borderWidth: 0.5,
  },
  gridLineH: {
    left: 0,
    right: 0,
    height: 0,
  },
  gridLineV: {
    top: 0,
    bottom: 0,
    width: 0,
  },
  webCompassBackdrop: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: [{ translateX: -60 }, { translateY: -60 }],
    opacity: 0.8,
  },
  userDotPulse: {
    position: 'absolute',
    width: 14,
    height: 14,
    transform: [{ translateX: -7 }, { translateY: -7 }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPulseBorder: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 99,
    borderWidth: 2,
    opacity: 0.3,
  },
  userDotCenter: {
    width: 10,
    height: 10,
    borderRadius: 99,
  },
  userDotLabel: {
    position: 'absolute',
    fontSize: 8,
    fontWeight: '800',
    width: 100,
    textAlign: 'center',
    transform: [{ translateX: -50 }],
  },
  webMarker: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -10 }, { translateY: -10 }],
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  mapOverlayHint: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  mapOverlayHintText: {
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
  },
  markerCardOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    borderWidth: 1.5,
    borderRadius: 24,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  markerCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  markerCardTitleCol: {
    flex: 1,
    gap: 4,
  },
  categoryBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markerCardName: {
    fontSize: 14,
    fontWeight: '800',
    marginRight: 10,
  },
  cardDistance: {
    fontSize: 11,
    fontWeight: '800',
  },
  overlayRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  overlayRatingText: {
    fontSize: 10,
    fontWeight: '700',
  },
  markerCardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  btnOverlayDetails: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOverlayDetailsText: {
    fontSize: 11,
    fontWeight: '800',
  },
  btnOverlayNavigate: {
    flex: 1.2,
    borderRadius: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnOverlayNavigateText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    gap: 8,
  },
  alertIconBg: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  errorHeading: {
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  retryButton: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    gap: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  buttonIcon: {
    // spacing
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  listHeader: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 12,
  },
  placeCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  categoryIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderTitleCol: {
    flex: 1,
    gap: 2,
  },
  placeName: {
    fontSize: 13,
    fontWeight: '800',
    marginRight: 8,
  },
  cardBadgeRow: {
    flexDirection: 'row',
    gap: 4,
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: '800',
  },
  cardDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 10,
  },
  cardDetailsLeft: {
    flex: 1,
    gap: 4,
    marginRight: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingVal: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardAddressText: {
    fontSize: 11,
  },
  cardDetailsRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  placeDistanceText: {
    fontSize: 12,
    fontWeight: '800',
  },
  btnNavigate: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  btnNavigateText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 6,
  },
  emptyHeading: {
    fontSize: 14,
    fontWeight: '800',
  },
  emptySubtitle: {
    fontSize: 11,
    textAlign: 'center',
  },
  detailsScroll: {
    padding: 16,
  },
  detailsCard: {
    borderRadius: 28,
    borderWidth: 1.5,
    padding: 20,
    marginBottom: 16,
    gap: 12,
  },
  detailCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  detailCategoryText: {
    fontSize: 10,
    fontWeight: '800',
  },
  detailName: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
  },
  detailRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingNumber: {
    fontSize: 12,
    fontWeight: '800',
  },
  ratingCountText: {
    fontSize: 11,
    fontWeight: '600',
  },
  noRatingText: {
    fontSize: 11,
    fontWeight: '700',
  },
  distanceMetricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: '#FFF3F7',
    paddingTop: 12,
    marginTop: 4,
  },
  distanceMetricText: {
    fontSize: 13,
    fontWeight: '800',
  },
  statusIndicator: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusIndicatorText: {
    fontSize: 8,
    fontWeight: '800',
  },
  infoSection: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 12,
    gap: 8,
  },
  infoSectionLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  infoSectionContent: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 8,
    gap: 6,
    marginTop: 4,
  },
  copyButtonText: {
    fontSize: 10,
    fontWeight: '700',
  },
  phoneTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  phoneText: {
    fontSize: 13,
    fontWeight: '800',
  },
  hoursHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  hoursList: {
    gap: 6,
  },
  hoursLineText: {
    fontSize: 11,
    fontWeight: '700',
  },
  navigateCtaBtn: {
    borderRadius: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  navigateCtaBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
});
