import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { getProfile, Profile } from '../../services/profile';
import { getSpots, Spot } from '../../services/spots';
import { Coords, getDeviceLocation } from '../../utils/location';
import { DEFAULT_REGION, findRegion } from '../../utils/regions';
import { Button, SkillDropdown, SkillFilter } from '../../ui';
import SpotCard from './components/SpotCard';
import SpotDetailModal from './components/SpotDetailModal';

type ErrorKind = 'no-profile' | 'offline' | 'other';

const ERROR_MESSAGES: Record<ErrorKind, string> = {
  'no-profile': 'Complete your profile to see spots near you.',
  offline: "Can't reach the server.",
  other: 'Something went wrong loading spots.',
};

const SKILL_RANK = { beginner: 0, intermediate: 1, expert: 2 } as const;

// Spots are Southern California only for now. Past this distance we tell the user.
const FAR_AWAY_MILES = 150;

function errorKind(e: unknown, signOut: () => unknown): ErrorKind | null {
  if (e instanceof ApiError) {
    if (e.status === 401) {
      signOut();
      return null;
    }
    if (e.status === 0) return 'offline';
  }
  return 'other';
}

export default function SpotsScreen() {
  const { session, signOut } = useAuth();
  const { height } = useWindowDimensions();
  // The map can be shrunk with the chevron button so the tiles have more room.
  const fullMapHeight = Math.round(height * 0.38);
  const smallMapHeight = Math.round(height * 0.15);
  const mapHeight = useRef(new Animated.Value(fullMapHeight)).current;
  const [mapShrunk, setMapShrunk] = useState(false);

  const mapRef = useRef<MapView>(null);
  // Set after the arrow button flies to the user, so the next spots reload doesn't
  // zoom the map back out to frame the pins.
  const skipFitRef = useRef(false);

  const [profile, setProfile] = useState<Profile | null>(null);
  // Set after the user taps the arrow button. Null means measure from the region center.
  const [deviceCoords, setDeviceCoords] = useState<Coords | null>(null);
  // True while the map is sitting on the user's location. Panning away turns it off.
  const [centered, setCentered] = useState(false);
  const [locating, setLocating] = useState(false);
  const [spots, setSpots] = useState<Spot[]>([]);
  // null means "use my saved skill". Once the user picks something it sticks.
  const [choice, setChoice] = useState<SkillFilter | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const [loading, setLoading] = useState(true);
  const [spotsLoading, setSpotsLoading] = useState(false);
  const [error, setError] = useState<ErrorKind | null>(null);
  const [spotsError, setSpotsError] = useState<ErrorKind | null>(null);
  const [attempt, setAttempt] = useState(0);

  const token = session?.token;
  const filter: SkillFilter = choice ?? profile?.skill ?? 'all';
  const region = profile ? (findRegion(profile.region) ?? DEFAULT_REGION) : null;
  const origin = deviceCoords ?? region?.center ?? null;
  const originLat = origin?.latitude;
  const originLng = origin?.longitude;
  const regionId = region?.id;
  const selectedSpot = spots.find((s) => s.id === selectedId) ?? null;

  // Profile: runs every time the tab is focused, so a region or skill changed in
  // Profile shows up here.
  const load = useCallback(async () => {
    if (!token) return;
    try {
      const prof = await getProfile(token);
      setProfile(prof);
      setError(prof ? null : 'no-profile');
    } catch (e) {
      setError(errorKind(e, signOut));
    } finally {
      setLoading(false);
    }
  }, [token, signOut]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Spots: runs when the origin, region or skill filter changes.
  useEffect(() => {
    if (!token || originLat === undefined || originLng === undefined || !regionId) return;
    let cancelled = false;
    setSpotsLoading(true);
    getSpots(token, {
      latitude: originLat,
      longitude: originLng,
      region: regionId,
      skill: filter === 'all' ? undefined : filter,
    })
      .then((list) => {
        if (cancelled) return;
        setSpots(list);
        setSelectedId(null);
        setSpotsError(null);
      })
      .catch((e) => {
        if (!cancelled) setSpotsError(errorKind(e, signOut));
      })
      .finally(() => {
        if (!cancelled) setSpotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, originLat, originLng, regionId, filter, attempt, signOut]);

  // Frame the nearest spots on the map whenever the list changes.
  useEffect(() => {
    if (!mapReady || spots.length === 0) return;
    if (skipFitRef.current) {
      skipFitRef.current = false;
      return;
    }
    setCentered(false);
    if (spots.length === 1) {
      mapRef.current?.animateToRegion(
        {
          latitude: spots[0].latitude,
          longitude: spots[0].longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        },
        600,
      );
      return;
    }
    mapRef.current?.fitToCoordinates(
      spots.slice(0, 6).map((s) => ({ latitude: s.latitude, longitude: s.longitude })),
      { edgePadding: { top: 50, right: 50, bottom: 50, left: 50 }, animated: true },
    );
  }, [spots, mapReady]);

  const toggleMapSize = () => {
    const shrink = !mapShrunk;
    setMapShrunk(shrink);
    Animated.timing(mapHeight, {
      toValue: shrink ? smallMapHeight : fullMapHeight,
      duration: 250,
      useNativeDriver: false, // height can't use the native driver
    }).start();
  };

  const retry = () => {
    setError(null);
    setSpotsError(null);
    setLoading(true);
    load();
    setAttempt((a) => a + 1);
  };

  // Tapping a card or a pin: fly the map to the pin and open the details popup.
  const selectSpot = (spot: Spot) => {
    setSelectedId(spot.id);
    setCentered(false);
    mapRef.current?.animateToRegion(
      {
        latitude: spot.latitude,
        longitude: spot.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      },
      600,
    );
  };

  // Fly to the user and zoom in close (about a 5 mile view).
  const flyToUser = (coords: Coords) => {
    mapRef.current?.animateToRegion(
      {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      },
      800,
    );
    setCentered(true);
  };

  // The arrow button:
  //  - first tap: read the phone's location and fly there
  //  - after panning away: fly back to the user
  //  - while sitting on the user: switch back to measuring from the region center
  const onLocatePress = async () => {
    if (deviceCoords && centered) {
      setDeviceCoords(null);
      setCentered(false);
      return;
    }
    if (deviceCoords) {
      flyToUser(deviceCoords);
      return;
    }

    setLocating(true);
    const result = await getDeviceLocation();
    setLocating(false);

    if (result.status === 'ok') {
      skipFitRef.current = true; // keep the map on the user when the list reloads
      setDeviceCoords(result.coords);
      flyToUser(result.coords);
    } else if (result.status === 'denied') {
      Alert.alert(
        'Location is off',
        "Allow location access for SurfCoach in your phone's settings to sort spots by where you are.",
        [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
    } else {
      Alert.alert(
        "Couldn't find you",
        'We could not read your location. Make sure location services are on and try again.',
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  const shownError = error ?? spotsError;
  if (shownError || !profile || !region || !origin) {
    const kind: ErrorKind = shownError ?? 'other';
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <Text style={styles.message}>{ERROR_MESSAGES[kind]}</Text>
        {kind !== 'no-profile' && (
          <View style={styles.retry}>
            <Button label="Try again" onPress={retry} />
          </View>
        )}
      </SafeAreaView>
    );
  }

  const farAway = spots.length > 0 && spots[0].distanceMiles > FAR_AWAY_MILES;
  const usingDevice = deviceCoords !== null;
  const arrowOn = usingDevice && centered;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Spots</Text>
        <View style={styles.subRow}>
          <Text style={styles.subtitle} numberOfLines={1}>
            {usingDevice ? 'Near your location' : `Near ${region.name}`}
          </Text>
          <SkillDropdown
            title="Show spots for"
            value={filter}
            mySkill={profile.skill}
            onChange={setChoice}
          />
        </View>
      </View>

      <Animated.View style={[styles.mapWrap, { height: mapHeight }]}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={{
            latitude: origin.latitude,
            longitude: origin.longitude,
            latitudeDelta: 0.6,
            longitudeDelta: 0.6,
          }}
          showsUserLocation={usingDevice}
          showsMyLocationButton={false}
          onMapReady={() => setMapReady(true)}
          // Dragging the map away from the user turns the arrow button off.
          onPanDrag={() => {
            if (centered) setCentered(false);
          }}
        >
          {spots.map((spot) => (
            <Marker
              key={spot.id}
              coordinate={{ latitude: spot.latitude, longitude: spot.longitude }}
              title={spot.name}
              pinColor={spot.id === selectedId ? colors.accent : colors.buttonBg}
              onPress={() => selectSpot(spot)}
            />
          ))}
        </MapView>

        <TouchableOpacity
          style={[styles.locateButton, arrowOn && styles.locateButtonActive]}
          onPress={onLocatePress}
          disabled={locating}
          activeOpacity={0.8}
          accessibilityLabel={arrowOn ? 'Stop using my location' : 'Go to my location'}
        >
          {locating ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : (
            <Ionicons
              name={arrowOn ? 'navigate' : 'navigate-outline'}
              size={22}
              color={arrowOn ? colors.buttonText : colors.accent}
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.sizeButton}
          onPress={toggleMapSize}
          activeOpacity={0.8}
          accessibilityLabel={mapShrunk ? 'Make the map bigger' : 'Make the map smaller'}
        >
          <Ionicons
            name={mapShrunk ? 'chevron-down' : 'chevron-up'}
            size={22}
            color={colors.accent}
          />
        </TouchableOpacity>
      </Animated.View>

      {spotsLoading ? (
        <View style={styles.listLoading}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={spots}
          keyExtractor={(s) => s.id}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            farAway ? (
              <Text style={styles.notice}>
                SurfCoach covers Southern California for now, so these are the spots closest to
                you.
              </Text>
            ) : undefined
          }
          ListEmptyComponent={
            <Text style={styles.message}>No spots for this level yet. Try All levels.</Text>
          }
          renderItem={({ item }) => <SpotCard spot={item} onPress={() => selectSpot(item)} />}
        />
      )}

      <SpotDetailModal
        spot={selectedSpot}
        aboveLevel={
          selectedSpot !== null &&
          SKILL_RANK[selectedSpot.skillLevel] > SKILL_RANK[profile.skill]
        }
        onClose={() => setSelectedId(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { alignItems: 'center', justifyContent: 'center', padding: 24 },

  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 48,
    color: colors.textPrimary,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  subtitle: {
    flex: 1,
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textSecondary,
  },

  // Inset, bordered and rounded so the map doesn't touch the screen edges.
  mapWrap: {
    marginHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.accent,
    overflow: 'hidden',
  },
  locateButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeButton: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locateButtonActive: {
    backgroundColor: colors.accent,
    borderColor: 'transparent',
  },

  list: { flex: 1, marginTop: 12 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  listLoading: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  notice: {
    fontFamily: fonts.text,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  message: {
    fontFamily: fonts.text,
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retry: { marginTop: 20, alignSelf: 'stretch' },
});