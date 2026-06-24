# National Parks crowd predictor — data coverage

_Generated 2026-06-14T03:03:11.763Z from NPS Visitor Use Statistics (monthly Recreation Visits, 1979–present)._

## Headline

Of **62** designated National Parks, **62** have enough real
monthly visitation history to drive a crowd predictor. Weather (NOAA, via lat/lon)
is available for **62/62**.

| Tier | Parks | What it means |
| --- | --- | --- |
| **Strong** | 48 | ≥3 complete years, seasonal shape repeats (r ≥ 0.85). Trustworthy month-by-month. |
| **Good** | 8 | ≥2 solid years, r ≥ 0.70. Reliable seasonal call. |
| **Basic** | 6 | Some monthly data but sparse/noisy. Seasonal-only, lower confidence. |
| **Insufficient** | 0 | <12 months or no recreation-visit rows. Generic guidance only. |

**Seasonal stability** = mean Pearson correlation between each complete year's
normalized 12-month visit curve and the park's multi-year average curve. 1.0 = the
crowd rhythm is identical every year (highly predictable); low = erratic.

## What raises a park's tier

Every forecastable park already gets the seasonal curve + NOAA weather. The live
layers below need API keys, not more public data:

- **Campground scarcity** — `RIDB_API_KEY` (Recreation.gov / RIDB).
- **Alerts, webcams, closures** — `NPS_API_KEY`.
- **Road / parking text signals** — parsed from official + DOT pages (snapshot pipeline).

## Per-park breakdown

| Park | State | Tier | Complete yrs | Yrs of data | Seasonal stability | Peak month | Latest annual visits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Isle Royale | MI | Strong | 47 | 47 | 0.994 | Aug | 29,091 |
| Badlands | SD | Strong | 47 | 47 | 0.993 | Jul | 1,139,361 |
| Glacier | MT | Strong | 47 | 47 | 0.991 | Jul | 3,136,557 |
| Grand Teton | WY | Strong | 47 | 47 | 0.991 | Jul | 3,800,648 |
| Rocky Mountain | CO | Strong | 47 | 47 | 0.989 | Jul | 4,171,431 |
| Yellowstone | ID,MT,WY | Strong | 47 | 47 | 0.989 | Jul | 4,762,988 |
| Mount Rainier | WA | Strong | 47 | 47 | 0.986 | Aug | 1,635,342 |
| Denali | AK | Strong | 47 | 47 | 0.984 | Jul | 543,300 |
| Mesa Verde | CO | Strong | 47 | 47 | 0.984 | Jul | 463,130 |
| Voyageurs | MN | Strong | 47 | 47 | 0.984 | Jul | 206,326 |
| Acadia | ME | Strong | 47 | 47 | 0.982 | Aug | 4,079,318 |
| Great Sand Dunes | CO | Strong | 47 | 47 | 0.982 | Jul | 432,498 |
| Theodore Roosevelt | ND | Strong | 47 | 47 | 0.981 | Jul | 729,893 |
| Kenai Fjords | AK | Strong | 44 | 44 | 0.98 | Jul | 425,369 |
| Wind Cave | SD | Strong | 47 | 47 | 0.98 | Jul | 606,258 |
| Yosemite | CA | Strong | 47 | 47 | 0.979 | Aug | 4,278,413 |
| Crater Lake | OR | Strong | 47 | 47 | 0.977 | Jul | 632,242 |
| Olympic | WA | Strong | 47 | 47 | 0.977 | Aug | 3,584,187 |
| Sequoia & Kings Canyon | CA | Strong | 47 | 47 | 0.977 | Jul | 2,158,128 |
| Bryce Canyon | UT | Strong | 47 | 47 | 0.976 | Jul | 1,967,367 |
| Great Smoky Mountains | NC,TN | Strong | 47 | 47 | 0.975 | Jul | 11,527,939 |
| Shenandoah | VA | Strong | 47 | 47 | 0.974 | Oct | 1,682,152 |
| New River Gorge | WV | Strong | 42 | 42 | 0.973 | Jul | 1,958,440 |
| Arches | UT | Strong | 47 | 47 | 0.97 | Jun | 1,511,740 |
| Glacier Bay | AK | Strong | 47 | 47 | 0.97 | Aug | 740,044 |
| North Cascades | WA | Strong | 47 | 47 | 0.966 | Aug | 46,925 |
| Lassen Volcanic | CA | Strong | 47 | 47 | 0.964 | Jul | 504,777 |
| Capitol Reef | UT | Strong | 47 | 47 | 0.962 | May | 1,388,476 |
| Mammoth Cave | KY | Strong | 47 | 47 | 0.962 | Jul | 660,734 |
| Great Basin | NV | Strong | 47 | 47 | 0.961 | Jul | 161,210 |
| Redwood National and State Parks | CA | Strong | 47 | 47 | 0.961 | Jul | 1,202,480 |
| Black Canyon Of The Gunnison | CO | Strong | 47 | 47 | 0.958 | Jul | 250,086 |
| Zion | UT | Strong | 47 | 47 | 0.958 | Jul | 4,984,525 |
| Canyonlands | UT | Strong | 47 | 47 | 0.957 | May | 796,057 |
| Gates Of The Arctic | AK | Strong | 44 | 44 | 0.955 | Jul | 14,923 |
| Grand Canyon | AZ | Strong | 47 | 47 | 0.955 | Jul | 4,430,653 |
| Indiana Dunes | IN | Strong | 47 | 47 | 0.951 | Jul | 2,629,497 |
| Lake Clark | AK | Strong | 44 | 44 | 0.94 | Aug | 19,778 |
| Petrified Forest | AZ | Strong | 47 | 47 | 0.938 | Jul | 315,951 |
| Wrangell - St Elias | AK | Strong | 44 | 44 | 0.932 | Jul | 108,840 |
| Katmai | AK | Strong | 46 | 46 | 0.931 | Jul | 34,479 |
| Gateway Arch | MO | Strong | 47 | 47 | 0.927 | Jul | 2,209,028 |
| Carlsbad Caverns | NM | Strong | 47 | 47 | 0.921 | Jul | 410,778 |
| Saguaro | AZ | Strong | 47 | 47 | 0.914 | Mar | 847,749 |
| Joshua Tree | CA | Strong | 47 | 47 | 0.912 | Apr | 2,932,644 |
| Everglades | FL | Strong | 47 | 47 | 0.895 | Mar | 778,198 |
| Hot Springs | AR | Strong | 47 | 47 | 0.881 | Jul | 2,494,611 |
| White Sands | NM | Strong | 47 | 47 | 0.879 | Mar | 659,742 |
| Big Bend | TX | Good | 47 | 47 | 0.84 | Mar | 568,104 |
| Channel Islands | CA | Good | 46 | 47 | 0.84 | Aug | 227,186 |
| Virgin Islands | VI | Good | 47 | 47 | 0.836 | Mar | 471,074 |
| Pinnacles | CA | Good | 47 | 47 | 0.805 | Apr | 343,208 |
| Dry Tortugas | FL | Good | 47 | 47 | 0.798 | May | 89,355 |
| Guadalupe Mountains | TX | Good | 47 | 47 | 0.797 | Mar | 206,423 |
| Cuyahoga Valley | OH | Good | 47 | 47 | 0.774 | Jul | 3,025,325 |
| Congaree | SC | Good | 41 | 41 | 0.73 | Mar | 287,833 |
| Kobuk Valley | AK | Basic | 44 | 44 | 0.672 | Jul | 7,786 |
| Biscayne | FL | Basic | 47 | 47 | 0.644 | Jul | 486,567 |
| Death Valley | CA,NV | Basic | 47 | 47 | 0.604 | Apr | 1,320,134 |
| Hawaiʻi Volcanoes | HI | Basic | 47 | 47 | 0.536 | Aug | 1,877,854 |
| Haleakalā | HI | Basic | 47 | 47 | 0.53 | Jul | 853,711 |
| National Park of American Samoa | AS | Basic | 22 | 22 | 0.162 | Nov | 43,258 |
