'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildParksPayload,
  estimateTripIntel,
  fallbackParks,
  getNextWeekend,
  type NationalParkTrip,
  type NationalParksPayload,
  type ParkCrowdBand,
  type ParkTrafficSignal,
  type ParkWeather,
  type TripConfidence,
} from '@/lib/nationalParksTrip';
import { getParkReservation, parkReservations } from '@/lib/parkReservations';
import { getParkImage } from '@/lib/parkImages';
import { getParkFacts } from '@/lib/parkFacts';

type DatePreset = 'today' | 'weekend' | 'next-week';

type ApiPayload = NationalParksPayload & {
  mode?: string;
  summary?: Array<{
    parkCode: string;
    intel: ReturnType<typeof estimateTripIntel>;
  }>;
};

const presets: Array<{ id: DatePreset; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'weekend', label: 'Weekend' },
  { id: 'next-week', label: 'Next week' },
];

function selectedDateForPreset(preset: DatePreset): Date {
  const now = new Date();
  if (preset === 'today') return now;
  if (preset === 'weekend') return getNextWeekend(now);
  const nextWeek = getNextWeekend(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  return nextWeek;
}

function bandColor(band: ParkCrowdBand): string {
  if (band === 'slammed') return '#fb7185';
  if (band === 'busy') return '#f59e0b';
  if (band === 'moderate') return '#38bdf8';
  return '#34d399';
}

function bandText(band: ParkCrowdBand): string {
  if (band === 'slammed') return 'text-[#df4e45]';
  if (band === 'busy') return 'text-[#c47a1a]';
  if (band === 'moderate') return 'text-[#2d6f8f]';
  return 'text-[#27704f]';
}

function confidenceCopy(confidence: TripConfidence): string {
  if (confidence === 'high') return 'Solid read';
  if (confidence === 'medium') return 'Decent read';
  return 'Rough estimate';
}

function humaneWeather(weather: ParkWeather): string {
  const sky = weather.label && !/forecast loading/i.test(weather.label) ? `${weather.label}. ` : '';
  const rain =
    weather.precipChance >= 50
      ? `Pack rain gear — ${weather.precipChance}% chance of rain.`
      : weather.precipChance >= 25
        ? `Maybe a passing shower (${weather.precipChance}% rain).`
        : 'Little to no rain expected.';
  return `${sky}High near ${weather.highF}°F, down to ${weather.lowF}°F overnight. ${rain}`;
}

function humaneCamping(openSites: number, totalSites: number): string {
  if (totalSites <= 0) return "Campsite availability isn't posted for this park yet — check Recreation.gov directly.";
  if (openSites <= 0) return 'Campgrounds are full. Plan to stay outside the park or book a cancellation alert.';
  const ratio = openSites / totalSites;
  if (ratio < 0.12) return `Only ${openSites} of ${totalSites} sample sites left — grab one now or line up a backup nearby.`;
  if (ratio < 0.35) return `Filling up: ${openSites} of ${totalSites} sample sites still open. Book soon.`;
  return `Some room left — ${openSites} of ${totalSites} sample sites open.`;
}

function seasonDescriptor(index: number): string {
  if (index >= 0.85) return 'peak';
  if (index >= 0.6) return 'high';
  if (index >= 0.35) return 'shoulder';
  return 'quiet';
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function relativeFreshness(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'unknown';
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
  if (minutes < 90) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function projectPark(park: NationalParkTrip): [number, number] {
  const x = ((park.lon + 125) / 60) * 8 - 4;
  const y = ((park.lat - 24) / 26) * 4.8 - 2.4;
  return [x, y];
}

function signalCoverageScore(park: NationalParkTrip): number {
  const traffic = park.trafficSignals?.length ?? 0;
  const parkingSignals = park.parkingSignals?.length ?? 0;
  const parkingLots = park.parkingLots?.length ?? 0;
  return traffic * 12 + parkingSignals * 16 + Math.min(8, parkingLots);
}

function signalSeverity(signal: ParkTrafficSignal): number {
  if (signal.status === 'road_closed_signal') return 100;
  if (signal.status === 'parking_full_signal') return 90;
  if (signal.status === 'entry_delay_signal') return 80;
  if (signal.status === 'congestion_signal') return 70;
  if (signal.status === 'restriction_signal') return 65;
  if (signal.status === 'parking_limited_signal') return 60;
  if (signal.status === 'reservation_required_signal') return 55;
  if (signal.status === 'live_status_widget_present' || signal.status === 'busy_times_widget_present') return 40;
  if (signal.status === 'parking_available_signal') return 20;
  return 0;
}

function SignalMapScene({
  parks,
  selectedCode,
  bands,
  onSelect,
}: {
  parks: NationalParkTrip[];
  selectedCode: string;
  bands: Record<string, ParkCrowdBand>;
  onSelect?: (code: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const selectedRef = useRef(selectedCode);
  const bandsRef = useRef(bands);
  const onSelectRef = useRef(onSelect);
  const markersRef = useRef<THREE.InstancedMesh | null>(null);

  useEffect(() => {
    selectedRef.current = selectedCode;
    bandsRef.current = bands;
    onSelectRef.current = onSelect;
  }, [selectedCode, bands, onSelect]);

  // Re-color the markers only when crowd bands change — not 60×/second.
  useEffect(() => {
    const markers = markersRef.current;
    if (!markers) return;
    const color = new THREE.Color();
    parks.forEach((park, index) => {
      color.set(bandColor(bands[park.code] ?? 'moderate'));
      markers.setColorAt(index, color);
    });
    if (markers.instanceColor) markers.instanceColor.needsUpdate = true;
  }, [bands, parks]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const canvasElement = canvas;

    const renderer = new THREE.WebGLRenderer({ canvas: canvasElement, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.15, 10.5);

    const parkPositions = parks.map((park) => {
      const [x, y] = projectPark(park);
      return new THREE.Vector3(x, y, 0);
    });

    const pointCount = 1200;
    const positions = new Float32Array(pointCount * 3);
    const colors = new Float32Array(pointCount * 3);
    const color = new THREE.Color();

    for (let index = 0; index < pointCount; index += 1) {
      const x = THREE.MathUtils.randFloatSpread(8.8);
      const y = THREE.MathUtils.randFloatSpread(4.9);
      const z = THREE.MathUtils.randFloatSpread(0.9);
      positions[index * 3] = x;
      positions[index * 3 + 1] = y;
      positions[index * 3 + 2] = z;
      color.set(index % 5 === 0 ? '#2f7d53' : index % 7 === 0 ? '#d05a45' : '#4e79a7');
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        size: 0.018,
        vertexColors: true,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
    );
    scene.add(particles);

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setFromPoints(parkPositions);
    const line = new THREE.Line(
      lineGeometry,
      new THREE.LineBasicMaterial({ color: 0x274332, transparent: true, opacity: 0.16 }),
    );
    scene.add(line);

    const markerGeometry = new THREE.CircleGeometry(0.075, 48);
    const markerMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const markers = new THREE.InstancedMesh(markerGeometry, markerMaterial, parks.length);
    const matrix = new THREE.Matrix4();
    const markerColor = new THREE.Color();

    parkPositions.forEach((position, index) => {
      matrix.makeTranslation(position.x, position.y, position.z);
      markers.setMatrixAt(index, matrix);
      markerColor.set(bandColor(bandsRef.current[parks[index].code] ?? 'moderate'));
      markers.setColorAt(index, markerColor);
    });
    scene.add(markers);
    markersRef.current = markers;

    const pulseGeometry = new THREE.RingGeometry(0.18, 0.22, 80);
    const pulseMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    const selectedPulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
    scene.add(selectedPulse);

    function resize() {
      const parent = canvasElement.parentElement;
      const width = parent?.clientWidth ?? window.innerWidth;
      const height = parent?.clientHeight ?? 460;
      renderer.setSize(width, height, true);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    let frame = 0;
    let animation = 0;
    function render() {
      frame += 0.012;
      particles.rotation.z = Math.sin(frame * 0.45) * 0.025;
      line.rotation.z = Math.sin(frame * 0.24) * 0.018;

      const quaternion = new THREE.Quaternion();
      const scaleVec = new THREE.Vector3();
      parkPositions.forEach((position, index) => {
        const isSelected = parks[index].code === selectedRef.current;
        const scale = isSelected ? 1.75 + Math.sin(frame * 4) * 0.16 : 1 + Math.sin(frame * 2 + index) * 0.07;
        matrix.compose(position, quaternion, scaleVec.set(scale, scale, scale));
        markers.setMatrixAt(index, matrix);
      });
      markers.instanceMatrix.needsUpdate = true;

      const selectedIndex = Math.max(0, parks.findIndex((park) => park.code === selectedRef.current));
      selectedPulse.position.copy(parkPositions[selectedIndex]);
      selectedPulse.scale.setScalar(1.2 + Math.sin(frame * 3) * 0.2);
      pulseMaterial.color.set(bandColor(bandsRef.current[parks[selectedIndex].code] ?? 'moderate'));
      pulseMaterial.opacity = 0.5 + Math.sin(frame * 3) * 0.12;

      renderer.render(scene, camera);
      animation = window.requestAnimationFrame(render);
    }

    resize();
    window.addEventListener('resize', resize);
    render();

    // Make the dots selectable: raycast against the markers, with a forgiving
    // nearest-marker fallback so clicks near a dot still register.
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    function pickPark(event: MouseEvent): string | null {
      const rect = canvasElement.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      pointer.x = (px / rect.width) * 2 - 1;
      pointer.y = -(py / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(markers);
      if (hits.length && hits[0].instanceId != null) return parks[hits[0].instanceId].code;
      let best: string | null = null;
      let bestDist = Infinity;
      for (let i = 0; i < parkPositions.length; i += 1) {
        const projected = parkPositions[i].clone().project(camera);
        const sx = (projected.x * 0.5 + 0.5) * rect.width;
        const sy = (-projected.y * 0.5 + 0.5) * rect.height;
        const dist = Math.hypot(sx - px, sy - py);
        if (dist < bestDist) { bestDist = dist; best = parks[i].code; }
      }
      return bestDist <= 26 ? best : null;
    }
    function handleClick(event: MouseEvent) {
      const code = pickPark(event);
      if (code) onSelectRef.current?.(code);
    }
    function handleMove(event: MouseEvent) {
      canvasElement.style.cursor = pickPark(event) ? 'pointer' : 'default';
    }
    canvasElement.addEventListener('click', handleClick);
    canvasElement.addEventListener('mousemove', handleMove);

    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
      canvasElement.removeEventListener('click', handleClick);
      canvasElement.removeEventListener('mousemove', handleMove);
      particleGeometry.dispose();
      (particles.material as THREE.Material).dispose();
      lineGeometry.dispose();
      (line.material as THREE.Material).dispose();
      markerGeometry.dispose();
      markerMaterial.dispose();
      pulseGeometry.dispose();
      pulseMaterial.dispose();
      renderer.dispose();
    };
  }, [parks]);

  // Absolute + high z-index so the canvas is the top interactive layer: the
  // decorative overlays (polaroid, mountains, labels) are absolutely positioned
  // and would otherwise sit above a static canvas and swallow dot clicks. The
  // canvas is transparent, so those decorations still show through.
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-20 h-full w-full"
      aria-label="Animated national park signal map"
    />
  );
}

function GraniteMountains() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] overflow-hidden opacity-80" aria-hidden="true">
      <div
        className="absolute bottom-0 left-[3%] h-[82%] w-[72%] bg-[#6f7d64]/20"
        style={{ clipPath: 'polygon(0 100%, 18% 54%, 30% 67%, 45% 28%, 58% 56%, 72% 18%, 100% 100%)' }}
      />
      <div
        className="absolute bottom-0 right-[2%] h-[70%] w-[70%] bg-[#a79f8b]/26"
        style={{ clipPath: 'polygon(0 100%, 18% 48%, 35% 62%, 51% 20%, 64% 48%, 79% 35%, 100% 100%)' }}
      />
      <div
        className="absolute bottom-0 left-[18%] h-[54%] w-[56%] bg-[#31553d]/28"
        style={{ clipPath: 'polygon(0 100%, 16% 60%, 32% 72%, 50% 38%, 68% 68%, 82% 54%, 100% 100%)' }}
      />
    </div>
  );
}

function ParkImage({
  park,
  className = '',
  imgClassName = '',
}: {
  park: NationalParkTrip;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  // Prefer the official NPS photo for this exact park; fall back to the bundled
  // image only if it's missing or fails to load.
  const official = getParkImage(park.code);
  const src = official?.url ?? park.imageUrl;
  const alt = official?.alt ?? '';

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <span className={`relative block overflow-hidden bg-[#ded4b7] ${className}`}>
      <span className="absolute inset-0 bg-[linear-gradient(145deg,rgba(47,125,83,0.22),transparent_44%),radial-gradient(circle_at_70%_20%,rgba(223,78,69,0.18),transparent_24%)]" />
      <span className="absolute inset-x-0 bottom-0 h-[55%] bg-[#6f7d64]/25 [clip-path:polygon(0_100%,18%_42%,34%_67%,52%_28%,70%_64%,86%_45%,100%_100%)]" />
      <span className="absolute bottom-5 left-5 text-[0.62rem] font-black uppercase tracking-[0.18em] text-[#1f2a1d]/55">
        {park.code} / {park.state}
      </span>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`relative h-full w-full object-cover ${imgClassName}`}
        />
      ) : null}
    </span>
  );
}

function ParkPhotoSpecimen({ park }: { park: NationalParkTrip }) {
  const credit = getParkImage(park.code)?.credit;
  return (
    <div className="pointer-events-none absolute right-[7%] top-[10%] h-48 w-72 -rotate-2 overflow-hidden border-[12px] border-[#f9f3dc] bg-[#f9f3dc] shadow-[0_22px_70px_rgba(47,55,39,0.28)] sm:h-60 sm:w-96 lg:right-[14%] lg:top-[12%]" aria-hidden="true">
      <ParkImage park={park} className="h-full w-full" />
      {credit ? (
        <span className="absolute bottom-1.5 right-2 z-10 text-[0.55rem] font-semibold tracking-wide text-white/85 [text-shadow:0_1px_2px_rgba(0,0,0,0.65)]">
          {credit}
        </span>
      ) : null}
    </div>
  );
}

function FieldAtlasMark() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-[46%] hidden h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#df4e45] opacity-70 lg:block" aria-hidden="true">
      <div className="absolute -left-10 top-1/2 h-px w-20 bg-[#df4e45]" />
      <div className="absolute -right-10 top-1/2 h-px w-20 bg-[#df4e45]" />
      <div className="absolute left-1/2 top-[-2.6rem] -translate-x-1/2 text-center text-[0.68rem] font-bold uppercase tracking-[0.22em] text-[#1f2a1d]">
        watch window
      </div>
    </div>
  );
}

export default function NationalParksTripPlanner() {
  const [payload, setPayload] = useState<ApiPayload>(() => ({ generatedAt: '', parks: fallbackParks }));
  const [selectedCode, setSelectedCode] = useState(fallbackParks[0].code);
  const [preset, setPreset] = useState<DatePreset>('weekend');
  const [query, setQuery] = useState('');
  const [feedNote, setFeedNote] = useState('Loading live feeds');

  useEffect(() => {
    let isMounted = true;

    async function loadParks() {
      try {
        const response = await fetch('/api/prototype/national-parks', { cache: 'no-store' });
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const nextPayload = (await response.json()) as ApiPayload;
        if (!isMounted) return;
        setPayload({ generatedAt: nextPayload.generatedAt, parks: nextPayload.parks, mode: nextPayload.mode });
        setSelectedCode((current) => nextPayload.parks.find((park) => park.code === current)?.code ?? nextPayload.parks[0].code);
        setFeedNote(
          nextPayload.mode === 'd1-first'
            ? 'Updated from live park feeds'
            : nextPayload.mode === 'verified-snapshot-fallback'
              ? 'Using the latest saved snapshot'
              : 'Using live public APIs',
        );
      } catch {
        if (!isMounted) return;
        setPayload(buildParksPayload());
        setFeedNote('Using built-in estimates');
      }
    }

    loadParks();
    return () => {
      isMounted = false;
    };
  }, []);

  const targetDate = useMemo(() => selectedDateForPreset(preset), [preset]);
  const parksWithIntel = useMemo(
    () =>
      payload.parks
        .map((park) => ({ park, intel: estimateTripIntel(park, targetDate) }))
        .sort((a, b) => {
          const signalDelta = signalCoverageScore(b.park) - signalCoverageScore(a.park);
          if (signalDelta !== 0) return signalDelta;
          return b.intel.score - a.intel.score;
        }),
    [payload.parks, targetDate],
  );
  const filteredParks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return parksWithIntel;
    return parksWithIntel.filter(({ park }) =>
      `${park.name} ${park.state} ${park.region} ${park.primaryActivity}`.toLowerCase().includes(normalized),
    );
  }, [parksWithIntel, query]);
  const selected = parksWithIntel.find(({ park }) => park.code === selectedCode) ?? parksWithIntel[0];
  const selectedPark = selected.park;
  const selectedIntel = selected.intel;
  const reservation = getParkReservation(selectedPark.code);
  const openSites = selectedPark.campgrounds.reduce((sum, campground) => sum + campground.openSites, 0);
  const totalSites = selectedPark.campgrounds.reduce((sum, campground) => sum + campground.totalSites, 0);
  const parkingLots = selectedPark.parkingLots ?? [];
  const constrainedParkingLots = parkingLots.filter((lot) =>
    /full|closed|unavailable|limited|few/i.test(`${lot.liveOccupancy ?? ''} ${lot.statusDescription ?? ''}`),
  );
  const parkingSignals = [...(selectedPark.parkingSignals ?? [])]
    .sort((a, b) => signalSeverity(b) - signalSeverity(a) || b.confidence - a.confidence)
    .slice(0, 2);
  const visibleTrafficSignals = (selectedPark.trafficSignals ?? [])
    .filter((signal) => signal.status !== 'no_explicit_signal_found')
    .sort((a, b) => signalSeverity(b) - signalSeverity(a) || b.confidence - a.confidence)
    .slice(0, 2);
  const primaryTraffic = visibleTrafficSignals[0];
  const primaryParkingSignal = parkingSignals[0];
  const primaryParkingLot = constrainedParkingLots[0] ?? parkingLots.find((lot) => lot.hasLiveStatus) ?? parkingLots[0];
  const bandMap = useMemo(
    () =>
      Object.fromEntries(
        parksWithIntel.map(({ park, intel }) => [park.code, intel.band]),
      ) as Record<string, ParkCrowdBand>,
    [parksWithIntel],
  );

  const constrainedRoad = selectedPark.roads.find((road) => road.status !== 'open');
  const roadsLine = primaryTraffic
    ? primaryTraffic.summary
    : constrainedRoad
      ? `${constrainedRoad.name} is ${constrainedRoad.status} — ${constrainedRoad.note}`
      : 'No road problems reported right now.';
  const roadsShort = primaryTraffic
    ? 'Road alert active'
    : constrainedRoad
      ? `${constrainedRoad.name} ${constrainedRoad.status}`
      : 'Roads clear';
  const parkingLine = primaryParkingSignal
    ? primaryParkingSignal.summary
    : primaryParkingLot && (primaryParkingLot.liveOccupancy || primaryParkingLot.statusDescription)
      ? `${primaryParkingLot.name}: ${primaryParkingLot.liveOccupancy || primaryParkingLot.statusDescription}.`
      : selectedIntel.band === 'slammed' || selectedIntel.band === 'busy'
        ? 'Main lots usually fill by mid-morning — arrive early or ride the shuttle.'
        : 'Parking should be fine if you come early.';
  const weatherLine = humaneWeather(selectedPark.weather);
  const weatherPill = `${selectedPark.weather.highF}°/${selectedPark.weather.lowF}° · ${selectedPark.weather.precipChance}% rain`;
  const campingLine = humaneCamping(openSites, totalSites);
  const campingShort =
    totalSites <= 0
      ? 'camping varies'
      : openSites <= 0
        ? 'campgrounds full'
        : openSites / totalSites < 0.12
          ? 'few sites left'
          : 'sites available';
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(targetDate);
  const targetIsWeekend = targetDate.getDay() === 0 || targetDate.getDay() === 6;
  const seasonWord = seasonDescriptor(selectedPark.monthlyCrowdIndex[targetDate.getMonth()] ?? 0);
  const crowdsLine = `${monthName} is ${seasonWord} season at ${selectedPark.name}${
    targetIsWeekend ? ', and weekends pull the biggest crowds.' : '.'
  }`;
  const whyLine = `${crowdsLine} ${selectedIntel.arrivalWindow}`;
  const facts = getParkFacts(selectedPark.code);
  const planNotes = [
    { label: 'Crowds', value: crowdsLine },
    { label: 'Camping', value: campingLine },
    { label: 'Weather', value: weatherLine },
  ];
  const shelfParks = [
    selected,
    ...filteredParks.filter(({ park }) => park.code !== selectedPark.code),
  ].slice(0, 10);

  return (
    <main className="min-h-screen overflow-hidden bg-[#f4efdc] text-[#1f2a1d]">
      <section className="mx-auto flex min-h-screen max-w-[1540px] flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-start justify-between gap-6 pb-4">
          <div className="max-w-2xl">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#2f7d53]">Your park trip read · {formatDate(targetDate)}</p>
            <h1 className="mt-2 max-w-xl text-xl font-black leading-tight text-[#1f2a1d] sm:text-2xl">
              How busy it&rsquo;ll be, when to arrive, and what to do if it&rsquo;s packed.
            </h1>
          </div>
          <nav className="flex flex-wrap items-center gap-5" aria-label="Forecast date">
            {presets.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPreset(item.id)}
                className={`border-b pb-1 text-sm font-semibold transition ${
                  preset === item.id
                    ? 'border-[#df4e45] text-[#1f2a1d]'
                    : 'border-transparent text-[#6e715f] hover:border-[#a79f8b] hover:text-[#1f2a1d]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        <div className="relative flex-1 overflow-hidden py-7 lg:min-h-[700px]">
          <section className="relative z-10 max-w-[920px] pt-8 lg:pt-16">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-[#706a58]">
              <span>{selectedPark.state}</span>
              <span>{formatDate(targetDate)}</span>
              <span>{confidenceCopy(selectedIntel.confidence)}</span>
            </div>

            <h2 className="mt-6 max-w-5xl text-[clamp(3.2rem,7.6vw,8.6rem)] font-black leading-[0.9] text-[#172016]">
              {selectedPark.name}
              <span className="mt-1 block text-[clamp(2rem,4.6vw,4.8rem)] text-[#9c9280]">is {selectedIntel.crowdPhrase}.</span>
            </h2>

            <div className="mt-9 max-w-4xl">
              <p className="text-[clamp(1.5rem,2.8vw,3.2rem)] font-black leading-tight text-[#214f35]">
                {selectedIntel.bestMove}
              </p>
              <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-[#494434]">{selectedIntel.conditionNote}</p>
              {reservation ? (
                <a
                  href={reservation.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-6 block max-w-2xl border-l-4 border-[#df4e45] pl-4"
                >
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-[#df4e45]">{reservation.label} required</span>
                  <span className="mt-1 block text-base font-semibold leading-7 text-[#1f2a1d]">
                    {reservation.detail} Plan ahead — {reservation.season}.{' '}
                    <span className="underline decoration-[#df4e45]/40 underline-offset-2 group-hover:decoration-[#df4e45]">
                      Reserve &amp; confirm dates on the official page →
                    </span>
                  </span>
                </a>
              ) : null}
            </div>

            <div className="mt-10 max-w-3xl text-sm font-semibold leading-7 text-[#4c4a3f]">
              <span className="font-black text-[#2f7d53]">{weatherPill}</span>
              <span className="px-2 text-[#b2aa95]">/</span>
              <span>{roadsShort}</span>
              <span className="px-2 text-[#b2aa95]">/</span>
              <span>{campingShort}</span>
            </div>

            {facts ? (
              <div className="mt-8 max-w-3xl border-t border-[#e0d8bf] pt-5">
                <p className="text-xs font-black uppercase tracking-[0.22em] text-[#2f7d53]">Good to know</p>
                <p className="mt-2 text-sm font-semibold leading-6 text-[#403c31]">
                  <span className="text-[#1f2a1d]">{facts.hours}</span> · <span className="text-[#1f2a1d]">{facts.fee}</span>
                  {facts.activities.length ? (
                    <> · Good for {facts.activities.join(', ').toLowerCase()}</>
                  ) : null}
                </p>
              </div>
            ) : null}
          </section>

          <section className="relative mt-10 min-h-[460px] overflow-hidden border-y border-[#d8cfb4] bg-[#e8e1c9]/55 lg:absolute lg:inset-y-0 lg:left-[43%] lg:right-0 lg:mt-0 lg:min-h-0 lg:border-l lg:border-y-0">
            <FieldAtlasMark />
            <div className="absolute left-4 top-5 z-10 max-w-56 text-xs font-semibold leading-5 text-[#464538] sm:left-7">
              <span className="block font-black uppercase tracking-[0.22em] text-[#2f7d53]">How busy, at a glance</span>
              {payload.parks.length} parks tracked. The pulsing dot is the one you&rsquo;re reading; color shows how packed each one gets.
            </div>
            <div className="absolute bottom-6 right-6 z-10 max-w-64 text-right text-xs font-semibold leading-5 text-[#6e715f] sm:right-8 lg:right-12">
              <span className={`block text-[clamp(1.3rem,2.4vw,2.4rem)] font-semibold capitalize leading-tight ${bandText(selectedIntel.band)}`}>{selectedIntel.crowdPhrase}</span>
              <span className="mt-1 block font-black uppercase tracking-[0.2em] text-[#1f2a1d]">{selectedPark.name} this {targetIsWeekend ? 'weekend' : 'day'}</span>
            </div>
            <ParkPhotoSpecimen park={selectedPark} />
            <GraniteMountains />
            <SignalMapScene parks={payload.parks} selectedCode={selectedPark.code} bands={bandMap} onSelect={setSelectedCode} />
          </section>
        </div>

        <section className="py-3">
          <div className="mb-3 flex items-center justify-between gap-4 text-xs font-black uppercase tracking-[0.22em] text-[#2f7d53]">
            <span>Pick another park</span>
            <span>{filteredParks.length} to explore</span>
          </div>
          <div className="flex items-stretch gap-5 overflow-x-auto pb-4">
            <label className="flex w-48 shrink-0 items-end">
              <span className="sr-only">Find a park</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find a park"
                className="h-11 w-full rounded-full border border-[#d8cfb4] bg-[#fff9e8] px-4 text-sm font-semibold text-[#1f2a1d] outline-none placeholder:text-[#918a73] focus:border-[#2f7d53]"
              />
            </label>
            {shelfParks.map(({ park, intel }) => (
              <button
                key={park.code}
                type="button"
                onClick={() => setSelectedCode(park.code)}
                className={`group w-52 shrink-0 text-left transition ${
                  park.code === selectedPark.code
                    ? 'text-[#1f2a1d]'
                    : 'text-[#847d68] hover:text-[#1f2a1d]'
                }`}
              >
                <span className={`block h-1 w-16 rounded-full transition ${park.code === selectedPark.code ? 'bg-[#df4e45]' : 'bg-[#d8cfb4] group-hover:bg-[#9c9280]'}`} />
                <ParkImage
                  park={park}
                  className="mt-3 aspect-[4/3] w-full"
                  imgClassName={`transition duration-500 ${
                    park.code === selectedPark.code ? 'scale-105 saturate-110' : 'opacity-80 group-hover:opacity-100'
                  }`}
                />
                <span className="mt-3 block max-w-48 truncate text-sm font-black">{park.name}</span>
                <span className="mt-1 block text-[0.68rem] uppercase tracking-[0.16em] text-[#6e715f]">
                  {park.state} · before {intel.arrivalTime}
                </span>
                <span className={`mt-1 block text-xs font-black capitalize ${park.code === selectedPark.code ? 'text-[#df4e45]' : bandText(intel.band)}`}>
                  {intel.crowdPhrase}
                </span>
                {parkReservations[park.code] ? (
                  <span className="mt-1 block text-[0.6rem] font-black uppercase tracking-[0.16em] text-[#df4e45]">
                    Reservation required
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </section>

        <section className="border-t border-[#d8cfb4] py-7">
          {primaryTraffic || constrainedParkingLots.length > 0 ? (
            <div className="mb-7 max-w-3xl text-sm font-semibold leading-7 text-[#403c31]">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#df4e45]">Heads up before you go</p>
              <p className="mt-2">{[roadsLine, parkingLine].filter(Boolean).join(' ')}</p>
            </div>
          ) : null}
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#2f7d53]">
            If {selectedPark.name} is packed, go here instead
          </p>
          <ul className="mt-3 grid max-w-3xl gap-x-10 gap-y-3 text-sm font-semibold leading-7 text-[#403c31] sm:grid-cols-2">
            {selectedIntel.alternatives.map((alt) => (
              <li key={alt.label} className="border-l-2 border-[#d8cfb4] pl-4">
                <span className="block font-black text-[#1f2a1d]">{alt.label}</span>
                <span className="block font-medium text-[#4c4a3f]">{alt.reason}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#d8cfb4] py-5 text-xs font-semibold text-[#807865]">
          <span className="flex items-center gap-2">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2f7d53] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2f7d53]" />
            </span>
            <span>
              <span className="font-black text-[#2f7d53]">Live data</span> &middot; pulled from official feeds:{' '}
              <span className="text-[#403c31]">NPS</span> alerts &amp; webcams &middot;{' '}
              <span className="text-[#403c31]">NOAA/NWS</span> weather &middot;{' '}
              <span className="text-[#403c31]">Recreation.gov</span> campsite availability &middot; NPS historic visitation
            </span>
          </span>
          <span>{feedNote} &middot; {payload.parks.length} parks</span>
        </footer>
      </section>
    </main>
  );
}
