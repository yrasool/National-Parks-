import type { ParkParkingLot, ParkTrafficSignal } from '@/lib/nationalParksTrip';

type VerifiedSnapshot = {
  generatedAt: string;
  trafficSignalsByPark: Record<string, ParkTrafficSignal[]>;
  parkingSignalsByPark: Record<string, ParkTrafficSignal[]>;
  parkingLotsByPark: Record<string, ParkParkingLot[]>;
};

export const nationalParksVerifiedSnapshot: VerifiedSnapshot = {
  "generatedAt": "2026-06-01T03:22:46.959Z",
  "trafficSignalsByPark": {
    "acad": [
      {
        "metric": "parking_pressure",
        "status": "parking_full_signal",
        "confidence": 0.74,
        "summary": "Acadia NPS parking and transportation mentions parking pressure on Use the right-hand lane parking along the Park Loop: \"parking is full\".",
        "observedAt": "2026-05-31 14:17:34",
        "sourceName": "Acadia NPS parking and transportation"
      }
    ],
    "arch": [
      {
        "metric": "parking_pressure",
        "status": "parking_full_signal",
        "confidence": 0.74,
        "summary": "Arches NPS traffic and travel tips mentions parking pressure: \"Parking lots may be full\".",
        "observedAt": "2026-05-31 14:17:48",
        "sourceName": "Arches NPS traffic and travel tips"
      },
      {
        "metric": "entry_delay",
        "status": "entry_delay_signal",
        "confidence": 0.72,
        "summary": "Arches NPS traffic and travel tips mentions entry delays: \"Temporary entry delays\".",
        "observedAt": "2026-05-31 14:17:48",
        "sourceName": "Arches NPS traffic and travel tips"
      },
      {
        "metric": "traffic_congestion",
        "status": "congestion_signal",
        "confidence": 0.62,
        "summary": "Arches NPS traffic and travel tips mentions traffic congestion: \"busy parking\".",
        "observedAt": "2026-05-31 14:17:48",
        "sourceName": "Arches NPS traffic and travel tips"
      }
    ],
    "bibe": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Big Bend National Park NPS conditions mentions road closures on CLOSED due to flooding. Old Maverick Road: \"Road is CLOSED\".",
        "observedAt": "2026-05-31 18:17:37",
        "sourceName": "Big Bend National Park NPS conditions"
      }
    ],
    "blca": [
      {
        "metric": "entry_delay",
        "status": "entry_delay_signal",
        "confidence": 0.72,
        "summary": "Black Canyon Of The Gunnison National Park NPS conditions mentions entry delays: \"long lines at\".",
        "observedAt": "2026-05-31 18:17:38",
        "sourceName": "Black Canyon Of The Gunnison National Park NPS conditions"
      }
    ],
    "brca": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Bryce Canyon National Park NPS conditions mentions road closures near Fairyland Point and the 0.3 mile: \"closed to vehicle\".",
        "observedAt": "2026-05-31 18:17:39",
        "sourceName": "Bryce Canyon National Park NPS conditions"
      }
    ],
    "cany": [
      {
        "metric": "entry_delay",
        "status": "entry_delay_signal",
        "confidence": 0.72,
        "summary": "Canyonlands National Park NPS conditions mentions entry delays: \"long lines at\".",
        "observedAt": "2026-05-31 18:17:39",
        "sourceName": "Canyonlands National Park NPS conditions"
      }
    ],
    "care": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Capitol Reef National Park NPS conditions mentions road closures on Two Wheel Drive: \"Road is closed\".",
        "observedAt": "2026-05-31 18:17:40",
        "sourceName": "Capitol Reef National Park NPS conditions"
      }
    ],
    "crla": [
      {
        "metric": "traffic_congestion",
        "status": "congestion_signal",
        "confidence": 0.62,
        "summary": "Crater Lake National Park NPS conditions mentions traffic congestion on Typically open when East Rim Drive: \"heavy traffic\".",
        "observedAt": "2026-05-31 20:17:35",
        "sourceName": "Crater Lake National Park NPS conditions"
      }
    ],
    "cuva": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Cuyahoga Valley National Park NPS conditions mentions road closures: \"Road closures\".",
        "observedAt": "2026-05-31 20:17:35",
        "sourceName": "Cuyahoga Valley National Park NPS conditions"
      }
    ],
    "deva": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Death Valley National Park NPS conditions mentions road closures on Lower Wildrose Road: \"Roads CLOSED\".",
        "observedAt": "2026-05-31 20:17:36",
        "sourceName": "Death Valley National Park NPS conditions"
      }
    ],
    "glac": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Glacier NPS road status mentions road closures on Bend on the east. Bicycling The Apgar to Logan Pass: \"Road is closed\".",
        "observedAt": "2026-05-31 14:17:51",
        "sourceName": "Glacier NPS road status"
      },
      {
        "metric": "parking_pressure",
        "status": "parking_full_signal",
        "confidence": 0.74,
        "summary": "Glacier NPS road status mentions parking pressure on Glacier's boundaries. Parking: \"Parking is limited\".",
        "observedAt": "2026-05-31 14:17:51",
        "sourceName": "Glacier NPS road status"
      }
    ],
    "grca": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Grand Canyon NPS roads and shuttle conditions mentions road closures on Webcams show current conditions. Road: \"Road closure\".",
        "observedAt": "2026-05-31 16:17:34",
        "sourceName": "Grand Canyon NPS roads and shuttle conditions"
      }
    ],
    "grsm": [
      {
        "metric": "drive_nc_event",
        "status": "road_closed_signal",
        "confidence": 0.92,
        "summary": "N Academy St Both Directions: Construction on N Academy St Both Directions in Cleveland County from US-74 Eastbound to E Main St. All lanes closed.",
        "observedAt": "2026-05-31 14:17:45",
        "sourceName": "DriveNC traffic API"
      },
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Great Smoky Mountains NPS road conditions mentions road closures on Maps Calendar Fees Contact Us Current Road: \"road closures\".",
        "observedAt": "2026-05-31 16:18:21",
        "sourceName": "Great Smoky Mountains NPS road conditions"
      },
      {
        "metric": "drive_nc_message_sign",
        "status": "road_closed_signal",
        "confidence": 0.68,
        "summary": "DMS14-I26-71W: REST\nAREA\nCLOSED",
        "observedAt": "2026-05-31 14:17:45",
        "sourceName": "DriveNC traffic API"
      }
    ],
    "havo": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Hawaiʻi Volcanoes National Park NPS conditions mentions road closures on Upper Palm Trailhead: \"closed to vehicles\".",
        "observedAt": "2026-05-31 22:17:35",
        "sourceName": "Hawaiʻi Volcanoes National Park NPS conditions"
      },
      {
        "metric": "parking_pressure",
        "status": "parking_full_signal",
        "confidence": 0.74,
        "summary": "Hawaiʻi Volcanoes National Park NPS conditions mentions parking pressure on USGS Hawaiian Volcano Observatory. Parking Parking: \"Parking lots can be full\".",
        "observedAt": "2026-05-31 22:17:35",
        "sourceName": "Hawaiʻi Volcanoes National Park NPS conditions"
      }
    ],
    "kefj": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Kenai Fjords National Park NPS conditions mentions road closures on Herman Leirer Road: \"road closure\".",
        "observedAt": "2026-05-31 10:17:36",
        "sourceName": "Kenai Fjords National Park NPS conditions"
      }
    ],
    "lavo": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Lassen Volcanic National Park NPS conditions mentions road closures: \"road closure\".",
        "observedAt": "2026-05-31 10:17:37",
        "sourceName": "Lassen Volcanic National Park NPS conditions"
      }
    ],
    "olym": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Olympic National Park NPS conditions mentions road closures on Olympic Hot Springs Road: \"Road is closed\".",
        "observedAt": "2026-05-30 22:17:40",
        "sourceName": "Olympic National Park NPS conditions"
      }
    ],
    "redw": [
      {
        "metric": "access_restriction",
        "status": "restriction_signal",
        "confidence": 0.68,
        "summary": "Redwood National and State Parks NPS conditions mentions access restrictions on U.S Highway: \"Reservation required\".",
        "observedAt": "2026-05-30 22:17:41",
        "sourceName": "Redwood National and State Parks NPS conditions"
      }
    ],
    "sagu": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Saguaro National Park NPS conditions mentions road closures on Golden Gate Road: \"closed to vehicle\".",
        "observedAt": "2026-05-30 22:17:41",
        "sourceName": "Saguaro National Park NPS conditions"
      }
    ],
    "seki": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Sequoia & Kings Canyon National Parks NPS conditions mentions road closures on There will be construction on Mineral King Road: \"road closures\".",
        "observedAt": "2026-05-30 10:17:40",
        "sourceName": "Sequoia & Kings Canyon National Parks NPS conditions"
      },
      {
        "metric": "traffic_congestion",
        "status": "congestion_signal",
        "confidence": 0.62,
        "summary": "Sequoia & Kings Canyon National Parks NPS conditions mentions traffic congestion on There will be construction on Mineral King Road: \"traffic delays\".",
        "observedAt": "2026-05-30 10:17:40",
        "sourceName": "Sequoia & Kings Canyon National Parks NPS conditions"
      }
    ],
    "voya": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Voyageurs National Park NPS conditions mentions road closures: \"road closure\".",
        "observedAt": "2026-05-31 14:17:34",
        "sourceName": "Voyageurs National Park NPS conditions"
      }
    ],
    "yell": [
      {
        "metric": "road_closure",
        "status": "road_closed_signal",
        "confidence": 0.8,
        "summary": "Yellowstone NPS roads mentions road closures on North Entrance: \"roads are closed\".",
        "observedAt": "2026-05-31 16:18:24",
        "sourceName": "Yellowstone NPS roads"
      },
      {
        "metric": "traffic_congestion",
        "status": "congestion_signal",
        "confidence": 0.62,
        "summary": "Yellowstone NPS roads mentions traffic congestion: \"Traffic Delays\".",
        "observedAt": "2026-05-31 16:18:24",
        "sourceName": "Yellowstone NPS roads"
      }
    ],
    "yose": [
      {
        "metric": "parking_pressure",
        "status": "parking_full_signal",
        "confidence": 0.74,
        "summary": "Yosemite NPS traffic and travel tips mentions parking pressure on Big Oak Flat Entrance: \"parking is full\".",
        "observedAt": "2026-05-31 16:18:26",
        "sourceName": "Yosemite NPS traffic and travel tips"
      },
      {
        "metric": "traffic_congestion",
        "status": "congestion_signal",
        "confidence": 0.62,
        "summary": "Yosemite NPS traffic and travel tips mentions traffic congestion on South Entrance: \"traffic delays\".",
        "observedAt": "2026-05-31 16:18:26",
        "sourceName": "Yosemite NPS traffic and travel tips"
      }
    ],
    "zion": [
      {
        "metric": "traffic_congestion",
        "status": "congestion_signal",
        "confidence": 0.62,
        "summary": "Zion NPS conditions mentions traffic congestion on Zion-Mount Carmel Highway: \"traffic congestion\".",
        "observedAt": "2026-05-31 18:17:36",
        "sourceName": "Zion NPS conditions"
      }
    ]
  },
  "parkingSignalsByPark": {
    "acad": [
      {
        "metric": "timed_entry_pressure_proxy",
        "status": "reservation_required_signal",
        "confidence": 0.6,
        "summary": "Cadillac Summit Road Vehicle Reservations requires vehicle reservations; this is a constrained-parking demand proxy, not a live lot count.",
        "observedAt": "2026-05-31 17:18:16",
        "sourceName": "Recreation.gov timed-entry proxy"
      }
    ],
    "arch": [
      {
        "metric": "parking_pressure",
        "status": "parking_full_signal",
        "confidence": 0.74,
        "summary": "Arches National Park parking page mentions parking pressure: \"Parking lots may be full\".",
        "observedAt": "2026-05-31 17:18:22",
        "sourceName": "NPS parking page"
      },
      {
        "metric": "entry_delay",
        "status": "entry_delay_signal",
        "confidence": 0.72,
        "summary": "Arches National Park parking page mentions entry delays: \"Temporary entry delays\".",
        "observedAt": "2026-05-31 17:18:22",
        "sourceName": "NPS parking page"
      },
      {
        "metric": "traffic_congestion",
        "status": "congestion_signal",
        "confidence": 0.62,
        "summary": "Arches National Park parking page mentions traffic congestion: \"busy parking\".",
        "observedAt": "2026-05-31 17:18:23",
        "sourceName": "NPS parking page"
      }
    ],
    "brca": [
      {
        "metric": "parking_page_widgets",
        "status": "live_status_widget_present",
        "confidence": 0.62,
        "summary": "Bryce Canyon National Park publishes NPS parking lot live-status widgets.",
        "observedAt": "2026-05-31 17:17:50",
        "sourceName": "NPS parking page"
      }
    ],
    "yose": [
      {
        "metric": "parking_pressure",
        "status": "parking_full_signal",
        "confidence": 0.74,
        "summary": "Yosemite National Park parking page mentions parking pressure on Big Oak Flat Entrance: \"parking is full\".",
        "observedAt": "2026-05-31 17:19:03",
        "sourceName": "NPS parking page"
      },
      {
        "metric": "traffic_congestion",
        "status": "congestion_signal",
        "confidence": 0.62,
        "summary": "Yosemite National Park parking page mentions traffic congestion on South Entrance: \"traffic delays\".",
        "observedAt": "2026-05-31 17:19:03",
        "sourceName": "NPS parking page"
      }
    ],
    "zion": [
      {
        "metric": "live_parking_status",
        "status": "parking_available_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports AVAILABLE: Zone B (Switchback Grill to Anasazi Way) (5/31 10:20am).",
        "observedAt": "2026-06-01 01:17:35",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_available_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports AVAILABLE: Zone C (Lion Blvd) (5/31 10:20am).",
        "observedAt": "2026-06-01 01:17:35",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_available_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports AVAILABLE: PUBLIC & PRIVATE LOTS (5/31 10:20am).",
        "observedAt": "2026-06-01 01:17:34",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_full_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports FULL: Zion National Park Visitor Center (5/31 10:20am).",
        "observedAt": "2026-06-01 01:17:34",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_full_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports FULL: Zone A (park to post office) (5/31 10:20am).",
        "observedAt": "2026-06-01 01:17:34",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_available_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports AVAILABLE: Zone B (Switchback Grill to Anasazi Way) (5/30 8:55am).",
        "observedAt": "2026-05-31 13:17:37",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_available_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports AVAILABLE: Zone C (Lion Blvd) (5/30 8:55am).",
        "observedAt": "2026-05-31 13:17:37",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_available_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports AVAILABLE: PUBLIC & PRIVATE LOTS (5/30 8:55am).",
        "observedAt": "2026-05-31 13:17:36",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_available_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports AVAILABLE: Zone A (park to post office) (5/30 8:55am).",
        "observedAt": "2026-05-31 13:17:36",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_full_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports FULL: Zion National Park Visitor Center at 8:21am (5/30 8:55am).",
        "observedAt": "2026-05-31 13:17:36",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_full_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports FULL: Zion National Park Visitor Center (5/30 8:55am).",
        "observedAt": "2026-05-31 13:17:34",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "live_parking_status",
        "status": "parking_full_signal",
        "confidence": 0.82,
        "summary": "UDOT Zion reports FULL: Zone A (park to post office) (5/30 8:55am).",
        "observedAt": "2026-05-31 13:17:34",
        "sourceName": "UDOT Zion parking feed"
      },
      {
        "metric": "parking_pressure",
        "status": "parking_full_signal",
        "confidence": 0.74,
        "summary": "Zion National Park parking page mentions parking pressure on Springdale and riding the shuttle instead. Parking: \"parking lot is full\".",
        "observedAt": "2026-05-31 17:17:42",
        "sourceName": "NPS parking page"
      },
      {
        "metric": "entry_delay",
        "status": "entry_delay_signal",
        "confidence": 0.72,
        "summary": "Zion National Park parking page mentions entry delays on The Pedestrian Entrance: \"long lines at\".",
        "observedAt": "2026-05-31 17:17:42",
        "sourceName": "NPS parking page"
      }
    ]
  },
  "parkingLotsByPark": {
    "acad": [
      {
        "name": "1947 Fire Overlook Parking(P) RT 903",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Yes",
        "hasLiveStatus": true
      },
      {
        "name": "ACADIA DRIVE",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Yes",
        "hasLiveStatus": true
      },
      {
        "name": "ACADIA MOUNTAIN BUS STOP",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Yes",
        "hasLiveStatus": true
      },
      {
        "name": "ALVEY DRIVE",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Yes",
        "hasLiveStatus": true
      },
      {
        "name": "ATTERBURY CIRCLE",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Yes",
        "hasLiveStatus": true
      },
      {
        "name": "BEAR BROOK PICNIC AREA ROAD",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Yes",
        "hasLiveStatus": true
      }
    ],
    "arch": [
      {
        "name": "Devils Garden Parking Lot",
        "totalSpaces": 160,
        "adaSpaces": 8,
        "oversizedSpaces": 10,
        "liveOccupancy": "Busy",
        "waitMinutes": 0,
        "statusDescription": "During the Thankgiving holiday weekend, expect busy parking during the day. We recommending entering the park early in the day or late in the afternoon.",
        "hasLiveStatus": true
      },
      {
        "name": "Wolfe Ranch Parking Lot",
        "totalSpaces": 157,
        "adaSpaces": 5,
        "oversizedSpaces": 28,
        "liveOccupancy": "Very Busy",
        "waitMinutes": 0,
        "statusDescription": "Wolfe Ranch parking is very busy during the Thanksgiving holiday weekend. We recommending entering the park early in the day or late in the afternoon.",
        "hasLiveStatus": true
      },
      {
        "name": "The Windows Section Parking Lot",
        "totalSpaces": 92,
        "adaSpaces": 4,
        "oversizedSpaces": 4,
        "liveOccupancy": "Busy",
        "waitMinutes": 0,
        "hasLiveStatus": true
      },
      {
        "name": "Amphitheater Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Balanced Rock Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Campground Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      }
    ],
    "badl": [
      {
        "name": " ",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": " ",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": " ",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Amphitheater Parking - Rt 909p",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Ancient Hunters Overlook Parking - Rt 921p",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Badlands Wilderness Overlook Parking, Rt 929p",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      }
    ],
    "bibe": [
      {
        "name": "A Desert Grave Interpretive Pullout",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Animal Highways Interpretive Pullout",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Badlands Parking Area",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Basin Amphitheater Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Basin Campground",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Basin Group Campground",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      }
    ],
    "bisc": [
      {
        "name": "HQ Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Visitor Center Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      }
    ],
    "blca": [
      {
        "name": "Balanced Rock View",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Big Island View",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Cedar Point",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Chasm View",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Cross Fissures",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Devils Outlook",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      }
    ],
    "brca": [
      {
        "name": "Sunset Point",
        "totalSpaces": 115,
        "adaSpaces": 0,
        "oversizedSpaces": 7,
        "hasLiveStatus": true
      },
      {
        "name": "Sunrise Point",
        "totalSpaces": 113,
        "adaSpaces": 0,
        "oversizedSpaces": 3,
        "hasLiveStatus": true
      },
      {
        "name": "Rainbow Point",
        "totalSpaces": 56,
        "adaSpaces": 4,
        "oversizedSpaces": 4,
        "hasLiveStatus": true
      },
      {
        "name": "Bryce Point",
        "totalSpaces": 49,
        "adaSpaces": 2,
        "oversizedSpaces": 3,
        "hasLiveStatus": true
      },
      {
        "name": "Inspiration Point",
        "totalSpaces": 36,
        "adaSpaces": 2,
        "oversizedSpaces": 7,
        "hasLiveStatus": true
      },
      {
        "name": "Natural Bridge",
        "totalSpaces": 30,
        "adaSpaces": 0,
        "oversizedSpaces": 9,
        "hasLiveStatus": true
      }
    ],
    "cany": [
      {
        "name": "Aztec Butte Trailhead Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Big Springs Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Buck Canyon Overlook Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Grand View Point Parking Area",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Green River Overlook Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Indian Creek Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      }
    ],
    "dena": [
      {
        "name": "Denali Bus Depot Parking",
        "totalSpaces": 300,
        "adaSpaces": 12,
        "oversizedSpaces": 60,
        "liveOccupancy": "Closed",
        "waitMinutes": 0,
        "statusDescription": "Unexpected closure: This parking lot is closed due to an inexplicable emergency that I can't think up right now due to it being pretty early in the morning right now.",
        "hasLiveStatus": true
      }
    ],
    "ever": [
      {
        "name": "Shark Valley Parking Lot",
        "totalSpaces": 0,
        "adaSpaces": 0,
        "oversizedSpaces": 0,
        "hasLiveStatus": true
      }
    ],
    "yell": [
      {
        "name": "Old Faithful East Parking Lot",
        "totalSpaces": 674,
        "adaSpaces": 11,
        "oversizedSpaces": 32,
        "liveOccupancy": "Closed",
        "waitMinutes": 0,
        "hasLiveStatus": true
      },
      {
        "name": "Canyon Village",
        "totalSpaces": 351,
        "adaSpaces": 14,
        "oversizedSpaces": 19,
        "liveOccupancy": "Closed",
        "waitMinutes": 0,
        "hasLiveStatus": true
      },
      {
        "name": "Old Faithful Central Parking Lot",
        "totalSpaces": 342,
        "adaSpaces": 28,
        "oversizedSpaces": 29,
        "liveOccupancy": "Closed",
        "waitMinutes": 0,
        "hasLiveStatus": true
      },
      {
        "name": "Old Faithful Inn Parking Lot",
        "totalSpaces": 150,
        "adaSpaces": 0,
        "oversizedSpaces": 0,
        "liveOccupancy": "Closed",
        "waitMinutes": 0,
        "hasLiveStatus": true
      },
      {
        "name": "Grand Canyon of the Yellowstone: North Rim Parking Lot",
        "totalSpaces": 139,
        "adaSpaces": 5,
        "oversizedSpaces": 12,
        "liveOccupancy": "Light",
        "waitMinutes": 0,
        "hasLiveStatus": true
      },
      {
        "name": "Grand Canyon of the Yellowstone: Artist Point Parking Lot",
        "totalSpaces": 109,
        "adaSpaces": 5,
        "oversizedSpaces": 9,
        "liveOccupancy": "Closed",
        "waitMinutes": 0,
        "hasLiveStatus": true
      }
    ],
    "yose": [
      {
        "name": "Curry Village (Orchard)",
        "totalSpaces": 487,
        "adaSpaces": 0,
        "oversizedSpaces": 10,
        "liveOccupancy": "Light",
        "waitMinutes": 0,
        "hasLiveStatus": true
      },
      {
        "name": "Yosemite Village",
        "totalSpaces": 348,
        "adaSpaces": 7,
        "oversizedSpaces": 0,
        "hasLiveStatus": true
      },
      {
        "name": "Mariposa Grove Welcome Plaza",
        "totalSpaces": 304,
        "adaSpaces": 10,
        "oversizedSpaces": 14,
        "hasLiveStatus": true
      },
      {
        "name": "Yosemite Falls",
        "totalSpaces": 300,
        "adaSpaces": 9,
        "oversizedSpaces": 24,
        "hasLiveStatus": true
      },
      {
        "name": "Glacier Point",
        "totalSpaces": 195,
        "adaSpaces": 8,
        "oversizedSpaces": 6,
        "hasLiveStatus": true
      },
      {
        "name": "Yosemite Valley Trailhead Parking",
        "totalSpaces": 190,
        "adaSpaces": 0,
        "oversizedSpaces": 0,
        "hasLiveStatus": true
      }
    ],
    "zion": [
      {
        "name": "Big Bend Parking Lot",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Canyon Overlook Trailhead Parking Lot",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Canyon Overlook Trailhead Parking Lot",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Checkerboard Mesa Viewpoint Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "Court of the Patriarchs Parking",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      },
      {
        "name": "East Entrance Station Parking Area",
        "totalSpaces": 0,
        "statusDescription": "Open to public: Unknown",
        "hasLiveStatus": true
      }
    ]
  }
};
