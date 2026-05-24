import React, {useCallback, useRef, useState} from 'react';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import MapView, {
  LatLng,
  MapStyleElement,
  MapType,
  Marker,
  PROVIDER_GOOGLE,
  Region as MapRegion,
} from 'react-native-maps';
import {Screen} from '../../components/Screen';
import {AppButton} from '../../components/Buttons';
import {BodyText, HeaderBlock} from '../../components/TextBits';
import {regions} from '../../data/regions';
import {RegionFact} from '../../types';
import {colors, contentBottomPadding, titleFont} from '../../theme';
import {useAppState} from '../../state/AppStateContext';
import {shareText} from '../../utils/share';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';

const initialRegion: MapRegion = {
  latitude: 48,
  longitude: 16,
  latitudeDelta: 56,
  longitudeDelta: 70,
};

const standardMapType: MapType =
  Platform.OS === 'ios' ? 'mutedStandard' : 'standard';

const darkMapStyle: MapStyleElement[] = [
  {elementType: 'geometry', stylers: [{color: '#071224'}]},
  {elementType: 'labels.text.fill', stylers: [{color: '#7f8fae'}]},
  {elementType: 'labels.text.stroke', stylers: [{color: '#071224'}]},
  {
    featureType: 'administrative.country',
    elementType: 'geometry.stroke',
    stylers: [{color: '#234c8d'}],
  },
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{color: '#0c1a31'}],
  },
  {
    featureType: 'poi',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{color: '#102039'}],
  },
  {
    featureType: 'road',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{color: '#041126'}],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{color: '#3865a4'}],
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function coordinate(region: RegionFact): LatLng {
  return {
    latitude: region.latitude,
    longitude: region.longitude,
  };
}

function markerColor(discovered: boolean, saved: boolean, active: boolean) {
  if (active) {
    return '#2d74ff';
  }

  if (saved) {
    return '#ffdd18';
  }

  return discovered ? '#ff8a00' : '#ff341f';
}

function MapControl({label, onPress}: {label: string; onPress: () => void}) {
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [styles.controlButton, pressed && styles.pressed]}>
      <Text style={styles.controlLabel}>{label}</Text>
    </Pressable>
  );
}

export function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const layout = useResponsiveLayout();
  const [currentRegion, setCurrentRegion] = useState<MapRegion>(initialRegion);
  const [selected, setSelected] = useState<RegionFact | null>(null);
  const [mapType, setMapType] = useState<MapType>(standardMapType);
  const {discoveredRegions, savedFacts, markRegionDiscovered, toggleSavedFact} =
    useAppState();

  const discoveredCount = discoveredRegions.length;
  const selectedSaved = selected ? savedFacts.includes(selected.id) : false;

  const animateTo = useCallback((region: MapRegion, duration = 360) => {
    setCurrentRegion(region);
    mapRef.current?.animateToRegion(region, duration);
  }, []);

  const zoom = useCallback(
    (factor: number) => {
      animateTo({
        ...currentRegion,
        latitudeDelta: clamp(currentRegion.latitudeDelta * factor, 2, 140),
        longitudeDelta: clamp(currentRegion.longitudeDelta * factor, 2, 340),
      });
    },
    [animateTo, currentRegion],
  );

  const openRegion = useCallback(
    (region: RegionFact) => {
      const focusedRegion = {
        latitude: region.latitude,
        longitude: region.longitude,
        latitudeDelta: 18,
        longitudeDelta: 24,
      };

      markRegionDiscovered(region.id);
      setSelected(region);
      animateTo(focusedRegion, 420);
    },
    [animateTo, markRegionDiscovered],
  );

  const resetMap = useCallback(() => {
    setSelected(null);
    animateTo(initialRegion);
  }, [animateTo]);

  const toggleMapType = useCallback(() => {
    setMapType(previous =>
      previous === 'hybrid' ? standardMapType : 'hybrid',
    );
  }, []);

  return (
    <View style={styles.root}>
      <Screen scroll={false} contentStyle={styles.screen}>
        <HeaderBlock
          eyebrow="Discover"
          title="World Fish Map"
          subtitle={`${discoveredCount} / ${regions.length} regions explored`}
        />

        <View style={styles.mapShell}>
          <MapView
            ref={mapRef}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            initialRegion={initialRegion}
            customMapStyle={darkMapStyle}
            mapType={mapType}
            minZoomLevel={2}
            maxZoomLevel={12}
            showsCompass
            showsScale
            showsUserLocation={false}
            showsBuildings={false}
            showsTraffic={false}
            toolbarEnabled={false}
            onRegionChangeComplete={setCurrentRegion}>
            {regions.map(region => {
              const discovered = discoveredRegions.includes(region.id);
              const saved = savedFacts.includes(region.id);
              const active = selected?.id === region.id;
              const color = markerColor(discovered, saved, active);

              return (
                <Marker
                  key={region.id}
                  identifier={region.id}
                  coordinate={coordinate(region)}
                  title={region.name}
                  description={region.subtitle}
                  pinColor={color}
                  tappable
                  stopPropagation
                  zIndex={active ? 20 : saved ? 12 : discovered ? 8 : 4}
                  onPress={() => openRegion(region)}
                  onSelect={() => openRegion(region)}
                />
              );
            })}
          </MapView>

          <View style={styles.controls}>
            <MapControl label="+" onPress={() => zoom(0.55)} />
            <MapControl label="-" onPress={() => zoom(1.55)} />
            <MapControl label="◎" onPress={resetMap} />
            <MapControl
              label={mapType === 'hybrid' ? '🗺️' : '🛰️'}
              onPress={toggleMapType}
            />
          </View>

          <View style={styles.legend}>
            <Text style={styles.legendText}>● New</Text>
            <Text style={[styles.legendText, styles.legendDiscovered]}>
              ● Discovered
            </Text>
            <Text style={[styles.legendText, styles.legendSaved]}>★ Saved</Text>
          </View>
        </View>
      </Screen>

      {selected ? (
        <View
          pointerEvents="box-none"
          style={[styles.centerLayer, layout.tiny && styles.centerLayerTiny]}>
          <View
            style={[styles.factWindow, layout.tiny && styles.factWindowTiny]}>
            <Pressable onPress={() => setSelected(null)} style={styles.close}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
            <View
              style={[styles.windowIcon, layout.tiny && styles.windowIconTiny]}>
              <Text style={styles.windowEmoji}>{selected.emoji}</Text>
            </View>
            <Text style={styles.windowEyebrow}>{selected.continent}</Text>
            <Text
              style={[
                styles.windowTitle,
                layout.tiny && styles.windowTitleTiny,
              ]}>
              {selected.name}
            </Text>
            <BodyText style={styles.windowBody}>{selected.fact}</BodyText>
            <View style={styles.windowActions}>
              <AppButton
                label={selectedSaved ? 'Saved' : 'Save'}
                icon={selectedSaved ? '★' : '♡'}
                variant={selectedSaved ? 'outline' : 'ghost'}
                onPress={() => toggleSavedFact(selected.id)}
                style={styles.windowButton}
              />
              <AppButton
                label="Share"
                icon="🔗"
                variant="ghost"
                onPress={() => shareText(selected.name, selected.fact)}
                style={styles.windowButton}
              />
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  screen: {
    flex: 1,
    paddingBottom: contentBottomPadding,
  },
  mapShell: {
    flex: 1,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgSoft,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  controls: {
    position: 'absolute',
    right: 12,
    top: 12,
    gap: 8,
  },
  controlButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5, 10, 20, 0.86)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    transform: [{scale: 0.96}],
  },
  controlLabel: {
    color: colors.text,
    fontSize: 19,
    lineHeight: 22,
    fontWeight: '900',
  },
  legend: {
    position: 'absolute',
    left: 12,
    right: 66,
    bottom: 12,
    minHeight: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(5, 10, 20, 0.82)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  legendText: {
    color: colors.red,
    fontSize: 12,
    fontWeight: '900',
  },
  legendDiscovered: {
    color: colors.orange,
  },
  legendSaved: {
    color: colors.yellow,
  },
  marker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerCore: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: colors.red,
    shadowOpacity: 0.48,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 0},
    elevation: 6,
  },
  markerCoreActive: {
    transform: [{scale: 1.18}],
    shadowColor: colors.blue,
    shadowOpacity: 0.75,
  },
  markerNeedle: {
    width: 0,
    height: 0,
    marginTop: -2,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  markerDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.text,
  },
  markerText: {
    includeFontPadding: false,
  },
  centerLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: contentBottomPadding,
  },
  centerLayerTiny: {
    paddingHorizontal: 14,
  },
  factWindow: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    backgroundColor: 'rgba(16, 32, 57, 0.96)',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
    shadowColor: colors.blue,
    shadowOpacity: 0.28,
    shadowRadius: 28,
    shadowOffset: {width: 0, height: 14},
    elevation: 14,
  },
  factWindowTiny: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
  },
  close: {
    position: 'absolute',
    right: 16,
    top: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  closeText: {
    color: colors.mutedStrong,
    fontSize: 24,
    lineHeight: 25,
  },
  windowIcon: {
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 52, 31, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 52, 31, 0.42)',
    marginBottom: 15,
  },
  windowIconTiny: {
    width: 46,
    height: 46,
    borderRadius: 17,
    marginBottom: 10,
  },
  windowEmoji: {
    fontSize: 26,
  },
  windowEyebrow: {
    color: colors.red,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 2,
    textTransform: 'uppercase',
    fontWeight: '900',
    paddingRight: 40,
  },
  windowTitle: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 10,
    paddingRight: 30,
  },
  windowTitleTiny: {
    fontSize: 21,
    lineHeight: 26,
    marginTop: 6,
    marginBottom: 6,
  },
  windowBody: {
    color: colors.mutedStrong,
  },
  windowActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  windowButton: {
    flex: 1,
    minHeight: 50,
  },
});
