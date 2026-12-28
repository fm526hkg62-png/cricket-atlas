# Aerial imagery provider: comparison and recommendation

Checked 28 December 2026.

| | Esri ArcGIS Location Platform | MapTiler Cloud Free |
|---|---|---|
| Free each month | 2 million basemap tiles ([pricing](https://location.arcgis.com/pricing/)) | 5,000 map sessions and 100,000 requests ([pricing](https://www.maptiler.com/cloud/pricing/)) |
| Payment details | Pay-as-you-go is off by default and only that needs a payment method ([billing help](https://location.arcgis.com/help/billing/)) | "No credit card needed" ([pricing](https://www.maptiler.com/cloud/pricing/)) |
| Past the free limit | Without pay-as-you-go, a service works only while its free tier lasts; the tier refreshes each billing cycle ([billing help](https://location.arcgis.com/help/billing/)) | Service may be suspended ([terms 2.2](https://www.maptiler.com/terms/cloud/)) |
| Use allowed | No non-commercial limit found on the pages read; the full terms PDF was not read | Free plan is non-commercial use only ([terms 1.2](https://www.maptiler.com/terms/cloud/)) |
| Published sharpness | 0.6 to 1.2 m for most of the world, 0.03 to 0.3 m in contributed areas ([World Imagery](https://doc.arcgis.com/en/data-appliance/latest/imagery-elevation/world-imagery.htm)) | 1 to 2 m worldwide, up to 0.08 m locally ([announcement, 2023](https://www.maptiler.com/news/2023/10/global-high-resolution-satellite-map)) |
| Credit on the map | "Powered by Esri" plus data sources | MapTiler logo and credit |
| Key | Lasts at most one year, then needs renewing ([key tutorial](https://developers.arcgis.com/documentation/security-and-authentication/api-key-authentication/tutorials/create-an-api-key/location-platform/)) | Expiry not checked |

## Sharpness at ten small or remote grounds (Esri)

Resolution and date are what Esri's own citation layer returns at each ground. "Deepest level" is the deepest zoom level at which a real picture, not a blank tile, is served.

| Ground | Resolution | Picture date | Deepest level tested (17 to 19) |
|---|---|---|---|
| Harrup Park, Mackay | 0.46 m | 1 Oct 2025 | 19 |
| Galle | 0.50 m | 10 Feb 2024 | 19 |
| Arnos Vale, St Vincent | 0.34 m | 27 Dec 2025 | 19 |
| Bulawayo Athletic Club | 0.34 m | 24 Jun 2025 | 17 |
| Sheikhupura | 0.31 m | 18 Mar 2025 | 18 |
| Tolerance Oval, Abu Dhabi | 0.34 m | 25 Sep 2025 | 19 |
| Stormont, Belfast | 0.46 m | 2 Apr 2025 | 19 |
| Malahide, Dublin | 0.34 m | 13 May 2025 | 19 |
| Windsor Park, Dominica | 0.31 m | 1 Jan 2026 | 19 |
| Warner Park, St Kitts | 0.31 m | 24 Nov 2025 | 17 |

The playing field is recognisable at all ten (contact sheets: `imagery-test/sheet-level-18.jpg` and `imagery-test/two-grounds-level-17.jpg`). Of the 125 Test grounds with a position so far, 117 have level 19, 4 have level 18 and 4 have only level 17 (Bulawayo Athletic Club, Queens Sports Club, Grenada, Warner Park).

MapTiler was not tested picture by picture, because its tiles need an account key.

## Recommendation

Esri ArcGIS Location Platform. Its published sharpness is better outside the big cities, every ground in the test is clear, and its monthly allowance is larger. Its cost is a key that must be renewed once a year.
