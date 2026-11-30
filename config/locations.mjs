import { counties } from '../utils/marketplace.mjs';

export const places = [
  ...counties.map(county => ({ slug: county.toLowerCase(), title: county, county })),
  { slug: 'athlone', title: 'Athlone', town: 'Athlone' },
  { slug: 'drogheda', title: 'Drogheda', town: 'Drogheda' },
  { slug: 'dundalk', title: 'Dundalk', town: 'Dundalk', county: 'Louth' },
];

export const locationSources = [
  ['Transport for Ireland', 'https://www.transportforireland.ie/plan-a-journey/', 'Plan public transport journeys and check current timetables.'],
  ['Libraries Ireland', 'https://www.librariesireland.ie/', 'Find a local library through the national directory.'],
  ['HSE', 'https://www.hse.ie/', 'Find official health services and local service information.'],
  ['Residential Tenancies Board', 'https://rtb.ie/data-insights/rtb-research-reports/rtb-esri-rent-index/', 'Compare registered tenancy information in the published tables.'],
];
