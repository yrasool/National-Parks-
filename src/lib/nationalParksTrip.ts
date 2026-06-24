export type ParkCrowdBand = 'quiet' | 'moderate' | 'busy' | 'slammed';
export type TripConditionBand = 'good' | 'watch' | 'limited' | 'poor';
export type TripConfidence = 'low' | 'medium' | 'high';
export type AlertSeverity = 'info' | 'watch' | 'closure';
export type RoadStatus = 'open' | 'limited' | 'closed' | 'seasonal';
export type CampgroundStatus = 'available' | 'scarce' | 'sold-out' | 'seasonal';
export type DataFreshness = 'live' | 'fallback';

export interface ParkAlert {
  title: string;
  category: string;
  severity: AlertSeverity;
  updatedAt: string;
}

export interface ParkRoad {
  name: string;
  status: RoadStatus;
  note: string;
}

export interface ParkEntrance {
  name: string;
  strategy: string;
  bestBefore: string;
}

export interface ParkCampground {
  name: string;
  ridbFacilityId?: string;
  status: CampgroundStatus;
  openSites: number;
  totalSites: number;
  availabilityDetail?: string;
}

export interface ParkParkingLot {
  name: string;
  totalSpaces: number;
  adaSpaces?: number;
  oversizedSpaces?: number;
  liveOccupancy?: string;
  waitMinutes?: number;
  statusDescription?: string;
  hasLiveStatus: boolean;
}

export interface ParkWeather {
  label: string;
  highF: number;
  lowF: number;
  precipChance: number;
  windMph: number;
}

export interface ParkTripSource {
  name: string;
  status: DataFreshness;
  detail: string;
  url: string;
}

export interface ParkTrafficSignal {
  metric: string;
  status: string;
  confidence: number;
  summary: string;
  observedAt: string;
  sourceName?: string;
}

export interface ParkSourceFreshness {
  source: string;
  status: DataFreshness | 'failed';
  fetchedAt: string;
  detail: string;
  url?: string;
}

export interface NationalParkTrip {
  code: string;
  name: string;
  state: string;
  region: string;
  lat: number;
  lon: number;
  imageUrl: string;
  imageCredit: string;
  historicAnnualVisits: number;
  monthlyCrowdIndex: number[];
  primaryActivity: string;
  entrances: ParkEntrance[];
  roads: ParkRoad[];
  alerts: ParkAlert[];
  campgrounds: ParkCampground[];
  parkingLots?: ParkParkingLot[];
  weather: ParkWeather;
  webcamsOnline: number;
  sourceStatuses: ParkTripSource[];
  trafficSignals?: ParkTrafficSignal[];
  parkingSignals?: ParkTrafficSignal[];
  sourceFreshness?: ParkSourceFreshness[];
  dataGaps?: string[];
}

export interface ParkTripIntel {
  score: number;
  band: ParkCrowdBand;
  conditionBand: TripConditionBand;
  confidence: TripConfidence;
  headline: string;
  dateLabel: string;
  crowdPhrase: string;
  arrivalWindow: string;
  arrivalTime: string;
  bestEntrance: ParkEntrance;
  hasNamedEntrance: boolean;
  bestMove: string;
  conditionNote: string;
  alternatives: Array<{
    label: string;
    reason: string;
    type: 'timing' | 'entrance' | 'area' | 'nearby' | 'date';
  }>;
  pressureReasons: string[];
  risks: string[];
  tripFriction: number;
  dataGaps?: string[];
}

export interface NationalParksPayload {
  generatedAt: string;
  parks: NationalParkTrip[];
}

const sourceUrls = {
  nps: 'https://www.nps.gov/subjects/developer/get-started.htm',
  recreation: 'https://www.recreation.gov/use-our-data',
  visitation: 'https://home.nps.gov/subjects/socialscience/visitor-use-statistics-dashboard.htm',
  weather: 'https://www.weather.gov/documentation/services-web-api',
};

export const fallbackParks: NationalParkTrip[] = ([
  {
    code: 'yose',
    name: 'Yosemite',
    state: 'CA',
    region: 'Sierra Nevada',
    lat: 37.8651,
    lon: -119.5383,
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Tunnel%20View%2C%20Yosemite%20Valley%2C%20Yosemite%20NP%20-%20Diliff.jpg',
    imageCredit: 'Wikimedia Commons / Diliff',
    historicAnnualVisits: 3897070,
    monthlyCrowdIndex: [0.18, 0.2, 0.34, 0.56, 0.72, 0.94, 1, 0.98, 0.72, 0.52, 0.25, 0.2],
    primaryActivity: 'Valley viewpoints, waterfalls, high-country roads',
    entrances: [
      { name: 'Arch Rock', strategy: 'Use for west-side valley access if you can arrive early.', bestBefore: '7:00 AM' },
      { name: 'Big Oak Flat', strategy: 'Best for avoiding the longest south-gate queue.', bestBefore: '7:15 AM' },
      { name: 'South Entrance', strategy: 'Works for Mariposa Grove first, then valley later.', bestBefore: '6:45 AM' },
      { name: 'Tioga Pass', strategy: 'High-country route when seasonal road access is open.', bestBefore: '8:00 AM' },
    ],
    roads: [
      { name: 'Tioga Road', status: 'seasonal', note: 'High-elevation access changes quickly in spring.' },
      { name: 'Glacier Point Road', status: 'limited', note: 'Expect control points and narrow congestion windows.' },
      { name: 'Yosemite Valley Loop', status: 'open', note: 'Gridlock risk rises late morning.' },
    ],
    alerts: [
      { title: 'Spring waterfall corridors draw peak midday crowds', category: 'Congestion', severity: 'watch', updatedAt: 'Fallback model' },
      { title: 'Carry chains or verify high-country road status', category: 'Roads', severity: 'info', updatedAt: 'Fallback model' },
    ],
    campgrounds: [
      { name: 'Upper Pines', ridbFacilityId: '232447', status: 'sold-out', openSites: 0, totalSites: 238 },
      { name: 'Wawona', ridbFacilityId: '232446', status: 'scarce', openSites: 8, totalSites: 93 },
      { name: 'Hodgdon Meadow', ridbFacilityId: '232451', status: 'scarce', openSites: 10, totalSites: 105 },
    ],
    weather: { label: 'Mild valley day', highF: 71, lowF: 44, precipChance: 15, windMph: 8 },
    webcamsOnline: 4,
    sourceStatuses: [],
  },
  {
    code: 'zion',
    name: 'Zion',
    state: 'UT',
    region: 'Colorado Plateau',
    lat: 37.2982,
    lon: -113.0263,
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Zion%20Canyon%20from%20Angels%20Landing.jpg',
    imageCredit: 'Wikimedia Commons',
    historicAnnualVisits: 4623480,
    monthlyCrowdIndex: [0.32, 0.42, 0.78, 0.95, 0.98, 0.93, 0.86, 0.78, 0.86, 0.82, 0.52, 0.36],
    primaryActivity: 'Canyon shuttle, Narrows conditions, permit hikes',
    entrances: [
      { name: 'South Entrance', strategy: 'Use for shuttle access only before the Springdale wave lands.', bestBefore: '7:30 AM' },
      { name: 'East Entrance', strategy: 'Better scenic approach when the canyon floor is full.', bestBefore: '8:15 AM' },
      { name: 'Kolob Canyons', strategy: 'Quiet fallback when the main canyon is overloaded.', bestBefore: '9:00 AM' },
    ],
    roads: [
      { name: 'Zion Canyon Scenic Drive', status: 'limited', note: 'Shuttle-only season concentrates waits at the visitor center.' },
      { name: 'Zion-Mount Carmel Highway', status: 'open', note: 'Tunnel traffic controls can create short pulses.' },
    ],
    alerts: [
      { title: 'Canyon shuttle queue likely after breakfast', category: 'Transit', severity: 'watch', updatedAt: 'Fallback model' },
      { title: 'Flash-flood risk should be checked before Narrows plans', category: 'Weather', severity: 'info', updatedAt: 'Fallback model' },
    ],
    campgrounds: [
      { name: 'Watchman', ridbFacilityId: '232445', status: 'sold-out', openSites: 0, totalSites: 176 },
      { name: 'South Campground', ridbFacilityId: '272266', status: 'scarce', openSites: 5, totalSites: 117 },
    ],
    weather: { label: 'Warm canyon afternoon', highF: 84, lowF: 55, precipChance: 8, windMph: 11 },
    webcamsOnline: 2,
    sourceStatuses: [],
  },
  {
    code: 'yell',
    name: 'Yellowstone',
    state: 'WY/MT/ID',
    region: 'Greater Yellowstone',
    lat: 44.428,
    lon: -110.5885,
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Grand%20Prismatic%20Spring%20and%20Midway%20Geyser%20Basin%20from%20above.jpg',
    imageCredit: 'Wikimedia Commons',
    historicAnnualVisits: 4501382,
    monthlyCrowdIndex: [0.06, 0.07, 0.12, 0.24, 0.52, 0.92, 1, 0.96, 0.66, 0.32, 0.1, 0.07],
    primaryActivity: 'Geyser basins, wildlife valleys, long scenic loops',
    entrances: [
      { name: 'West Entrance', strategy: 'Fastest to geyser basins, but most queue-prone.', bestBefore: '7:00 AM' },
      { name: 'North Entrance', strategy: 'Good Mammoth and Lamar access with steadier flow.', bestBefore: '7:45 AM' },
      { name: 'East Entrance', strategy: 'Use for lake-first itineraries and fewer gate pulses.', bestBefore: '8:00 AM' },
    ],
    roads: [
      { name: 'Grand Loop Road', status: 'open', note: 'Bison jams can dominate travel time.' },
      { name: 'Dunraven Pass', status: 'seasonal', note: 'Spring shoulder-season status can change by week.' },
      { name: 'Northeast Entrance Road', status: 'open', note: 'Wildlife stops are the main delay source.' },
    ],
    alerts: [
      { title: 'Wildlife pullouts fill quickly in Lamar and Hayden valleys', category: 'Congestion', severity: 'watch', updatedAt: 'Fallback model' },
    ],
    campgrounds: [
      { name: 'Madison', ridbFacilityId: '259305', status: 'scarce', openSites: 16, totalSites: 278 },
      { name: 'Grant Village', ridbFacilityId: '259303', status: 'available', openSites: 92, totalSites: 430 },
      { name: 'Mammoth', ridbFacilityId: '247571', status: 'available', openSites: 44, totalSites: 85 },
    ],
    weather: { label: 'Cool mountain window', highF: 58, lowF: 32, precipChance: 28, windMph: 14 },
    webcamsOnline: 6,
    sourceStatuses: [],
  },
  {
    code: 'grca',
    name: 'Grand Canyon',
    state: 'AZ',
    region: 'Colorado River',
    lat: 36.2679,
    lon: -112.3535,
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Grand%20Canyon%20view%20from%20Pima%20Point%202010.jpg',
    imageCredit: 'Wikimedia Commons / Chensiyuan',
    historicAnnualVisits: 4732101,
    monthlyCrowdIndex: [0.28, 0.36, 0.72, 0.82, 0.86, 0.95, 0.92, 0.78, 0.68, 0.72, 0.48, 0.32],
    primaryActivity: 'South Rim overlooks, shuttles, corridor trails',
    entrances: [
      { name: 'South Entrance', strategy: 'Convenient but most delay-prone after midmorning.', bestBefore: '8:00 AM' },
      { name: 'Desert View', strategy: 'Best scenic alternative when Tusayan backs up.', bestBefore: '9:00 AM' },
      { name: 'North Rim', strategy: 'Seasonal low-crowd alternative when open.', bestBefore: '9:30 AM' },
    ],
    roads: [
      { name: 'Desert View Drive', status: 'open', note: 'Good pressure-release route for east-side viewpoints.' },
      { name: 'Hermit Road', status: 'limited', note: 'Shuttle operations shape access in peak season.' },
      { name: 'North Rim Road', status: 'seasonal', note: 'Seasonal access begins later than South Rim.' },
    ],
    alerts: [
      { title: 'South Rim parking pressure likely by late morning', category: 'Parking', severity: 'watch', updatedAt: 'Fallback model' },
    ],
    campgrounds: [
      { name: 'Mather', ridbFacilityId: '232490', status: 'scarce', openSites: 14, totalSites: 327 },
      { name: 'Desert View', ridbFacilityId: '258825', status: 'available', openSites: 21, totalSites: 49 },
    ],
    weather: { label: 'Dry rim weather', highF: 73, lowF: 39, precipChance: 5, windMph: 13 },
    webcamsOnline: 3,
    sourceStatuses: [],
  },
  {
    code: 'acad',
    name: 'Acadia',
    state: 'ME',
    region: 'Mount Desert Island',
    lat: 44.3386,
    lon: -68.2733,
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Bass%20Harbor%20Head%20Light%20Station%202016.jpg',
    imageCredit: 'Wikimedia Commons / King of Hearts',
    historicAnnualVisits: 3879890,
    monthlyCrowdIndex: [0.06, 0.07, 0.11, 0.24, 0.48, 0.72, 0.96, 1, 0.86, 0.62, 0.2, 0.08],
    primaryActivity: 'Cadillac reservations, coastal roads, carriage roads',
    entrances: [
      { name: 'Hulls Cove', strategy: 'Best for visitor center and loop road before cruise traffic.', bestBefore: '7:45 AM' },
      { name: 'Schooner Head', strategy: 'Useful for Sand Beach and Beehive starts.', bestBefore: '7:15 AM' },
      { name: 'Schoodic', strategy: 'Lower-crowd peninsula fallback with big scenery.', bestBefore: '9:30 AM' },
    ],
    roads: [
      { name: 'Park Loop Road', status: 'open', note: 'One-way sections amplify parking backups.' },
      { name: 'Cadillac Summit Road', status: 'limited', note: 'Vehicle reservations shape access windows.' },
    ],
    alerts: [
      { title: 'Cadillac sunrise access depends on reservation timing', category: 'Permit', severity: 'info', updatedAt: 'Fallback model' },
    ],
    campgrounds: [
      { name: 'Blackwoods', ridbFacilityId: '232508', status: 'scarce', openSites: 12, totalSites: 281 },
      { name: 'Seawall', ridbFacilityId: '234674', status: 'available', openSites: 49, totalSites: 214 },
    ],
    weather: { label: 'Coastal clouds possible', highF: 61, lowF: 45, precipChance: 34, windMph: 16 },
    webcamsOnline: 2,
    sourceStatuses: [],
  },
] satisfies NationalParkTrip[]).map((park) => ({
  ...park,
  sourceStatuses: [
    { name: 'NPS alerts and webcams', status: 'fallback', detail: 'Set NPS_API_KEY to activate live NPS pulls.', url: sourceUrls.nps },
    { name: 'Historic visitation', status: 'fallback', detail: 'Monthly pressure curve modeled from NPS visitor-use patterns.', url: sourceUrls.visitation },
    { name: 'Recreation.gov camping', status: 'fallback', detail: 'Set RIDB_API_KEY to replace sample availability.', url: sourceUrls.recreation },
    { name: 'Weather', status: 'fallback', detail: 'NOAA/NWS forecast refreshes from the Cloudflare route when reachable.', url: sourceUrls.weather },
  ],
}));

export function buildParksPayload(parks: NationalParkTrip[] = fallbackParks): NationalParksPayload {
  return {
    generatedAt: new Date().toISOString(),
    parks,
  };
}

export function getNextWeekend(referenceDate = new Date()): Date {
  const date = new Date(referenceDate);
  const day = date.getDay();
  const daysUntilSaturday = (6 - day + 7) % 7 || 7;
  date.setDate(date.getDate() + daysUntilSaturday);
  date.setHours(9, 0, 0, 0);
  return date;
}

function formatTripDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function crowdPhrase(band: ParkCrowdBand): string {
  if (band === 'slammed') return 'likely slammed';
  if (band === 'busy') return 'likely busy';
  if (band === 'moderate') return 'busy but manageable';
  return 'quiet enough to breathe';
}

function conditionBandFor(park: NationalParkTrip, tripFriction: number): TripConditionBand {
  const hasClosure = park.alerts.some((alert) => alert.severity === 'closure') || park.roads.some((road) => road.status === 'closed');
  const hasTrafficClosure = park.trafficSignals?.some((signal) => signal.status === 'road_closed_signal');
  const hasFullParking =
    park.parkingLots?.some((lot) => /full|closed|unavailable/i.test(`${lot.liveOccupancy ?? ''} ${lot.statusDescription ?? ''}`)) ||
    park.parkingSignals?.some((signal) => signal.status === 'parking_full_signal');
  const hasLimitedRoad = park.roads.some((road) => road.status === 'limited' || road.status === 'seasonal');
  const roughWeather = park.weather.precipChance >= 55 || park.weather.windMph >= 24 || park.weather.highF >= 96 || park.weather.lowF <= 20;

  if (hasClosure || hasTrafficClosure || hasFullParking || tripFriction >= 64) return 'poor';
  if (hasLimitedRoad || roughWeather || tripFriction >= 42) return 'limited';
  if (park.alerts.some((alert) => alert.severity === 'watch') || tripFriction >= 24) return 'watch';
  return 'good';
}

function confidenceFor(park: NationalParkTrip, date: Date): TripConfidence {
  const liveSources = park.sourceStatuses.filter((source) => source.status === 'live').length;
  const freshSources = park.sourceFreshness?.filter((source) => source.status === 'live').length ?? 0;
  const daysAway = Math.abs(date.getTime() - Date.now()) / 86400000;
  if (liveSources >= 3 && freshSources >= 3 && daysAway <= 5) return 'high';
  if ((liveSources >= 1 || freshSources >= 2) && daysAway <= 14) return 'medium';
  return 'low';
}

function conditionNoteFor(park: NationalParkTrip, conditionBand: TripConditionBand): string {
  const trafficClosure = park.trafficSignals?.find((signal) => signal.status === 'road_closed_signal');
  if (trafficClosure) return `${trafficClosure.summary} Treat access as fragile and verify before driving.`;

  const closure = park.alerts.find((alert) => alert.severity === 'closure');
  if (closure) return `${closure.title}. Consider changing the plan before you drive.`;

  const parkingSignal = park.trafficSignals?.find((signal) => signal.status === 'parking_full_signal');
  if (parkingSignal && conditionBand !== 'good') return `${parkingSignal.summary} Build in a backup stop.`;

  const liveParkingSignal = park.parkingSignals?.find((signal) => signal.status === 'parking_full_signal' || signal.status === 'parking_limited_signal');
  if (liveParkingSignal && conditionBand !== 'good') return `${liveParkingSignal.summary} Build in a backup stop.`;

  const parkingLot = park.parkingLots?.find((lot) => /full|closed|unavailable|limited/i.test(`${lot.liveOccupancy ?? ''} ${lot.statusDescription ?? ''}`));
  if (parkingLot && conditionBand !== 'good') {
    return `${parkingLot.name} parking status is ${parkingLot.liveOccupancy || 'limited'}. Build in a backup stop.`;
  }

  const road = park.roads.find((item) => item.status === 'limited' || item.status === 'seasonal' || item.status === 'closed');
  if (road && conditionBand !== 'good') return `${road.name} is ${road.status}; ${road.note}`;

  if (park.weather.precipChance >= 45) {
    return `${park.weather.label}, with a ${park.weather.precipChance}% rain chance. Keep the plan flexible.`;
  }

  if (conditionBand === 'good') return 'Conditions look workable, with no major blocker in the current read.';
  return 'Conditions are workable, but check alerts again before leaving.';
}

function alternativesFor(park: NationalParkTrip, band: ParkCrowdBand, bestEntrance: ParkEntrance): ParkTripIntel['alternatives'] {
  const busy = band === 'slammed' || band === 'busy';
  const alternatives: ParkTripIntel['alternatives'] = [];

  // 1. Timing — tied to how busy this park actually is.
  alternatives.push({
    label: busy ? 'Come at dawn or after 4 PM' : 'A relaxed morning start is fine',
    reason: busy
      ? 'Midday is the crunch here — lots turn over and the light is better at the edges of the day anyway.'
      : `${park.name} isn't at peak pressure for your dates, so you don't have to race the gate.`,
    type: 'timing',
  });

  // 2. Camping — name the campground that actually still has room (live data).
  const openCampground = [...park.campgrounds].filter((c) => c.openSites > 0).sort((a, b) => b.openSites - a.openSites)[0];
  const fullCampground = park.campgrounds.find((c) => c.openSites === 0);
  if (openCampground) {
    alternatives.push({
      label: `Base at ${openCampground.name}`,
      reason: `It still shows ${openCampground.openSites} open ${openCampground.openSites === 1 ? 'site' : 'sites'}${
        fullCampground ? ` while ${fullCampground.name} is full` : ''
      } — lock it in before you drive.`,
      type: 'area',
    });
  }

  // 3. A real blocker to route around — live road status or an active alert.
  const blockedRoad = park.roads.find((road) => road.status !== 'open');
  const closureAlert = park.alerts.find((a) => a.severity === 'closure') ?? park.alerts.find((a) => a.severity === 'watch');
  if (blockedRoad) {
    alternatives.push({
      label: `Plan around ${blockedRoad.name}`,
      reason: `${blockedRoad.name} is ${blockedRoad.status}; ${blockedRoad.note}`,
      type: 'nearby',
    });
  } else if (closureAlert) {
    alternatives.push({
      label: 'Check the active alert first',
      reason: `${closureAlert.title}. Confirm it doesn't hit your plan before you commit.`,
      type: 'nearby',
    });
  }

  // 4. Fallbacks so there are always at least two suggestions.
  const quieterEntrance = park.entrances.find((entrance) => entrance.name !== bestEntrance.name);
  if (alternatives.length < 3 && quieterEntrance) {
    alternatives.push({ label: `Try ${quieterEntrance.name}`, reason: quieterEntrance.strategy, type: 'entrance' });
  }
  if (alternatives.length < 2) {
    alternatives.push({
      label: 'Start from a less-famous corner',
      reason: 'The marquee overlook fills first; a secondary trailhead or viewpoint keeps the day good even when the core is packed.',
      type: 'area',
    });
  }

  return alternatives.slice(0, 3);
}

export function estimateTripIntel(park: NationalParkTrip, date: Date = getNextWeekend()): ParkTripIntel {
  const monthIndex = date.getMonth();
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  const seasonalPressure = park.monthlyCrowdIndex[monthIndex] * 58;
  const annualPressure = Math.min(14, park.historicAnnualVisits / 420000);
  const weekendPressure = isWeekend ? 14 : 4;
  const closurePressure = park.alerts.filter((alert) => alert.severity === 'closure').length * 10;
  const watchPressure = park.alerts.filter((alert) => alert.severity === 'watch').length * 5;
  const limitedRoadPressure = park.roads.filter((road) => road.status === 'limited').length * 6;
  const closedRoadPressure = park.roads.filter((road) => road.status === 'closed').length * 12;
  const totalSites = park.campgrounds.reduce((sum, campground) => sum + campground.totalSites, 0);
  const openSites = park.campgrounds.reduce((sum, campground) => sum + campground.openSites, 0);
  const scarcity = totalSites > 0 ? Math.max(0, 1 - openSites / totalSites) * 12 : 6;
  const totalParkingSpaces = park.parkingLots?.reduce((sum, lot) => sum + lot.totalSpaces, 0) ?? 0;
  const liveParkingLots = park.parkingLots?.filter((lot) => lot.hasLiveStatus).length ?? 0;
  const constrainedParkingLots =
    park.parkingLots?.filter((lot) => /full|closed|unavailable|limited|few/i.test(`${lot.liveOccupancy ?? ''} ${lot.statusDescription ?? ''}`)).length ?? 0;
  const parkingSignalPressure = Math.min(
    18,
    (park.parkingSignals ?? []).reduce((sum, signal) => {
      if (signal.status === 'parking_full_signal') return sum + 10;
      if (signal.status === 'parking_limited_signal') return sum + 7;
      if (signal.status === 'reservation_required_signal') return sum + 5;
      if (signal.status === 'busy_times_widget_present' || signal.status === 'live_status_widget_present') return sum + 2;
      return sum;
    }, 0),
  );
  const smallParkingInventoryPressure =
    totalParkingSpaces > 0 && totalParkingSpaces < 180 && park.monthlyCrowdIndex[monthIndex] >= 0.55 ? 7 : 0;
  const liveParkingPressure = Math.min(14, constrainedParkingLots * 8);
  const weatherFriction = park.weather.precipChance > 45 ? 8 : park.weather.windMph > 18 ? 4 : 0;
  const trafficPressure = Math.min(
    24,
    (park.trafficSignals ?? []).reduce((sum, signal) => {
      if (signal.status === 'road_closed_signal') return sum + 12;
      if (signal.status === 'parking_full_signal') return sum + 10;
      if (signal.status === 'entry_delay_signal') return sum + 8;
      if (signal.status === 'congestion_signal') return sum + 7;
      if (signal.status === 'restriction_signal') return sum + 6;
      return sum;
    }, 0),
  );
  const score = Math.min(
    100,
    Math.round(
      seasonalPressure +
        annualPressure +
        weekendPressure +
        closurePressure +
        watchPressure +
        limitedRoadPressure +
        closedRoadPressure +
        scarcity +
        smallParkingInventoryPressure +
        liveParkingPressure +
        parkingSignalPressure +
        trafficPressure,
    ),
  );
  const tripFriction = Math.min(
    100,
    Math.round(closurePressure + limitedRoadPressure + closedRoadPressure + scarcity + smallParkingInventoryPressure + liveParkingPressure + parkingSignalPressure + weatherFriction + watchPressure + trafficPressure),
  );
  const band = score >= 82 ? 'slammed' : score >= 66 ? 'busy' : score >= 44 ? 'moderate' : 'quiet';
  const conditionBand = conditionBandFor(park, tripFriction);
  const confidence = confidenceFor(park, date);
  const bestEntrance =
    park.entrances.find((entrance) => !entrance.name.toLowerCase().includes('south')) ?? park.entrances[0];
  // A real, named entrance vs. the generic "Main entrance" placeholder.
  const hasNamedEntrance = Boolean(bestEntrance?.name) && !/^main entrance$/i.test(bestEntrance.name);
  // Arrival time scales with how busy THIS park actually is, so it stops reading
  // as a fixed "before 8 AM" for every park. Named entrances keep their own time.
  const arrivalTime = hasNamedEntrance
    ? bestEntrance.bestBefore
    : band === 'slammed'
      ? '7:00 AM'
      : band === 'busy'
        ? '8:00 AM'
        : band === 'moderate'
          ? '9:00 AM'
          : '10:00 AM';
  const arrivalWindow =
    band === 'slammed'
      ? `Arrive before ${arrivalTime}; treat late morning as overflow only.`
      : band === 'busy'
        ? `Aim for ${arrivalTime} or shift the main stop after 3:00 PM.`
        : band === 'moderate'
          ? `Morning is still cleaner; ${arrivalTime} keeps the day easy.`
          : 'You have room to move, but verify alerts before committing.';
  const bestMove = hasNamedEntrance
    ? `Try ${bestEntrance.name} before ${arrivalTime}.`
    : band === 'slammed'
      ? `Be parked before ${arrivalTime} — the main lots fill first.`
      : band === 'busy'
        ? `Arrive before ${arrivalTime}, or come back after 3:00 PM.`
        : band === 'moderate'
          ? `Arrive by ${arrivalTime} for an easy morning.`
          : `No need to race the gate — just check alerts before you go.`;
  const conditionNote = conditionNoteFor(park, conditionBand);
  const dateLabel = formatTripDate(date);
  const readableCrowd = crowdPhrase(band);

  const pressureReasons = [
    `${Math.round(park.monthlyCrowdIndex[monthIndex] * 100)}% seasonal demand index`,
    isWeekend ? 'weekend arrival pattern' : 'weekday arrival pattern',
    `${openSites} of ${totalSites} sample campground sites showing open`,
    totalParkingSpaces > 0
      ? `${totalParkingSpaces} indexed parking spaces across ${park.parkingLots?.length ?? 0} NPS lots`
      : 'no official NPS parking lot inventory indexed yet',
    liveParkingLots > 0 ? `${liveParkingLots} parking lots have live status fields` : 'parking status is capacity/inventory only',
    `${park.parkingSignals?.length ?? 0} live parking/proxy signals`,
    `${park.roads.filter((road) => road.status !== 'open').length} road constraints`,
    `${park.alerts.length} active condition notes`,
    `${park.trafficSignals?.length ?? 0} live traffic text signals`,
  ];
  const dominantTrafficSignal = park.trafficSignals?.find((signal) =>
    ['road_closed_signal', 'parking_full_signal', 'entry_delay_signal', 'congestion_signal', 'restriction_signal'].includes(signal.status),
  );
  const dominantParkingSignal = park.parkingSignals?.find((signal) =>
    ['parking_full_signal', 'parking_limited_signal', 'parking_available_signal', 'reservation_required_signal', 'live_status_widget_present'].includes(signal.status),
  );
  const dominantRoad = park.roads.find((road) => road.status !== 'open');
  const risks = [
    dominantTrafficSignal ? dominantTrafficSignal.summary : null,
    dominantParkingSignal ? dominantParkingSignal.summary : null,
    dominantRoad ? `${dominantRoad.name} is ${dominantRoad.status}; ${dominantRoad.note}` : null,
    park.weather.precipChance >= 35
      ? `${park.weather.label} adds weather uncertainty with ${park.weather.precipChance}% precipitation.`
      : null,
    totalSites > 0 && openSites / totalSites <= 0.15
      ? `Campground scarcity is high: ${openSites} of ${totalSites} sample sites are open.`
      : null,
    park.dataGaps?.length ? `Missing data: ${park.dataGaps.slice(0, 2).join('; ')}.` : null,
  ].filter(Boolean) as string[];

  return {
    score,
    band,
    conditionBand,
    confidence,
    headline: `${park.name} is ${readableCrowd} on ${dateLabel}. ${bestMove}`,
    dateLabel,
    crowdPhrase: readableCrowd,
    arrivalWindow,
    arrivalTime,
    bestEntrance,
    hasNamedEntrance,
    bestMove,
    conditionNote,
    alternatives: alternativesFor(park, band, bestEntrance),
    pressureReasons,
    risks: risks.length ? risks : ['No park-specific blocker is indexed yet; this is mostly a historic demand estimate.'],
    tripFriction,
    dataGaps: park.dataGaps,
  };
}

export function bandTone(band: ParkCrowdBand): string {
  if (band === 'slammed') return 'text-rose-200 bg-rose-500/15 border-rose-300/25';
  if (band === 'busy') return 'text-amber-100 bg-amber-400/15 border-amber-200/25';
  if (band === 'moderate') return 'text-sky-100 bg-sky-400/15 border-sky-200/25';
  return 'text-emerald-100 bg-emerald-400/15 border-emerald-200/25';
}
