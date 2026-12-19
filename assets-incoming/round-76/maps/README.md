# SPFI Round 76: administrative map layers

- `israel-districts.geojson`: the six OpenStreetMap district relations tagged with an Israeli ISO 3166-2 district code. Join on `iso_3166_2` or `cbs_district_code`.
- `israel-local-authorities.topojson`: 257 local-authority polygons in the source extract, covering all 235 CBS authorities in its six district classes plus 22 of 24 authorities in the separately reported statistical area 7. Filter `coverage_group` when drawing the six-district map. Join on `cbs_authority_code` (string); `osm_relation_id` links back to the original map feature. Two authorities straddle CBS district memberships; their single district field is null.

Source: [Geofabrik Israel and Palestine OpenStreetMap extract, 18 December 2026](https://download.geofabrik.de/asia/israel-and-palestine.html). © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Database derivative distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). SPFI selected and simplified the geometries; authority codes/types were checked against [CBS public locality data](https://www.cbs.gov.il/he/publications/doclib/2019/ishuvim/bycode2025.xlsx).

The TopoJSON object is `local_authorities`. Render both files in WGS84 (longitude, latitude). Keep visible OpenStreetMap attribution. These are simplified administrative graphics, not a map of sovereign borders, statutory parcel lines, or official planning geometry. The six district polygons do not define the coverage of the additional local-authority group.
