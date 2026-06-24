// Curated timed-entry / reservation requirements for the parks that have them.
//
// This is the single most useful "don't get turned away" fact for trip planning,
// and it's something the seasonal crowd model cannot infer. Exact dates and hours
// change every season, so we keep `season` deliberately approximate ("typically …")
// and always link to the official page for the visitor to confirm. Update yearly
// (the parks-data-analyst subagent can re-verify against Recreation.gov / NPS).
//
// Keyed by NPS park code (must match src/lib/seededNationalParks.ts).

export type ReservationKind = 'timed-entry' | 'vehicle' | 'sunrise' | 'permit-hike';

export interface ParkReservation {
  /** Short noun shown as the red label, e.g. "Timed-entry reservation". */
  label: string;
  kind: ReservationKind;
  /** One humane sentence: what it covers and what happens without it. */
  detail: string;
  /** Approximate season/hours — always treat as "verify on official page". */
  season: string;
  /** Official NPS / Recreation.gov page to reserve and confirm dates. */
  url: string;
}

export const parkReservations: Record<string, ParkReservation> = {
  arch: {
    label: 'Timed-entry reservation',
    kind: 'timed-entry',
    detail: 'Arches requires a timed-entry ticket to drive in during peak daytime hours — without one you can be turned away at the gate.',
    season: 'typically April–October, roughly 7 AM–4 PM',
    url: 'https://www.nps.gov/arch/planyourvisit/timed-entry-reservations.htm',
  },
  romo: {
    label: 'Timed-entry permit',
    kind: 'timed-entry',
    detail: 'Rocky Mountain uses timed-entry permits (a park-wide window and a separate Bear Lake Road corridor) to enter during the day.',
    season: 'typically late May–mid-October',
    url: 'https://www.nps.gov/romo/planyourvisit/timed-entry-permit-system.htm',
  },
  glac: {
    label: 'Vehicle reservation',
    kind: 'vehicle',
    detail: 'Glacier requires a vehicle reservation for the Going-to-the-Sun Road (and some other corridors) on top of your entrance pass.',
    season: 'typically summer through early fall',
    url: 'https://www.nps.gov/glac/planyourvisit/vehicle-reservations.htm',
  },
  yose: {
    label: 'Peak-hours reservation',
    kind: 'timed-entry',
    detail: 'Yosemite requires a peak-hours reservation to drive in on the busiest summer days — check before you rely on a same-day entry.',
    season: 'typically summer weekends, holidays, and daily mid-summer',
    url: 'https://www.nps.gov/yose/planyourvisit/reservations.htm',
  },
  mora: {
    label: 'Timed-entry reservation',
    kind: 'timed-entry',
    detail: 'Mount Rainier requires timed-entry reservations for the Paradise and Sunrise corridors during the busy season.',
    season: 'typically late spring–early fall, daytime',
    url: 'https://www.nps.gov/mora/planyourvisit/timed-entry-reservations.htm',
  },
  shen: {
    label: 'Old Rag day-use ticket',
    kind: 'permit-hike',
    detail: 'Shenandoah requires a day-use ticket specifically for the popular Old Rag hike — the rest of the park does not.',
    season: 'typically March–November',
    url: 'https://www.nps.gov/shen/planyourvisit/old-rag-day-use-ticket.htm',
  },
  hale: {
    label: 'Sunrise reservation',
    kind: 'sunrise',
    detail: 'Haleakalā requires a reservation to view sunrise from the summit — daytime entry does not need one.',
    season: 'year-round, roughly 3 AM–7 AM entry',
    url: 'https://www.nps.gov/hale/planyourvisit/sunrise-reservations.htm',
  },
  acad: {
    label: 'Cadillac Summit reservation',
    kind: 'vehicle',
    detail: 'Acadia requires a vehicle reservation to drive up Cadillac Summit Road — the rest of the park is open without one.',
    season: 'typically late May–late October',
    url: 'https://www.nps.gov/acad/planyourvisit/cadillac-summit-road-vehicle-reservations.htm',
  },
  zion: {
    label: 'Angels Landing permit',
    kind: 'permit-hike',
    detail: 'Zion requires a lottery permit for the Angels Landing hike — entry to the park and other trails do not.',
    season: 'year-round, seasonal and day-before lotteries',
    url: 'https://www.nps.gov/zion/planyourvisit/angels-landing-hiking-permits.htm',
  },
};

export function getParkReservation(code: string): ParkReservation | undefined {
  return parkReservations[code.toLowerCase()];
}
