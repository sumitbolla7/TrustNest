import { arrival, groceries, partTimeSources } from './irishLiving.mjs';

export const externalSources = [
  ['Daft.ie', 'https://www.daft.ie/homes-to-rent', 'Commercial provider', 'Search houses and apartments to rent in Ireland.'],
  ['Rent.ie', 'https://www.rent.ie/', 'Commercial provider', 'Search rentals, house shares and short lets.'],
  ['MyHome.ie', 'https://www.myhome.ie/', 'Commercial provider', 'Use the Rent menu to browse residential listings.'],
  ['HousingAnywhere', 'https://housinganywhere.com/Ireland', 'Rooms and furnished rentals', 'Search Irish accommodation on HousingAnywhere.'],
  ['Spotahome', 'https://www.spotahome.com/s/dublin', 'Monthly rentals', 'Browse furnished rooms and apartments in Dublin.'],
  ['Land Development Agency', 'https://lda.ie/homes/lda-cost-rental', 'Cost rental', 'Check current schemes and application information at the LDA.'],
];

export const rentalSafetySources = [
  ['CCPC rental scam guidance', 'https://www.ccpc.ie/manage-your-money/scams-and-frauds/common-scams/rental-scams/'],
  ['Threshold housing advice', 'https://threshold.ie/'],
];

export const trades = [
  ['Safe Electric', 'https://safeelectric.ie/find-an-electrician/', 'Electrical register', 'Find a registered electrical contractor.'],
  ['Registered Gas Installers', 'https://rgi.ie/', 'Gas installer register', 'Use the installer search to check registration.'],
  ['Onlinetradesmen', 'https://onlinetradesmen.ie/', 'Commercial marketplace', 'Find tradespeople and request quotes directly.'],
  ['Tradesmen.ie', 'https://www.tradesmen.ie/customer_FAQs', 'Commercial marketplace', 'Learn how to post a job and request quotes.', false],
  ['TradesIreland', 'https://tradesireland.ie/find-a-tradesperson', 'Commercial directory', 'Search by trade, town or county.'],
  ['Your Council', 'https://www.gov.ie/en/department-of-housing-local-government-and-heritage/publications/your-council/', 'Government', 'Find local authority services.'],
  ['SEAI registered One Stop Shops', 'https://www.seai.ie/find-grants-and-contractors/find-contractors/registered-one-stop-shops', 'Energy upgrades', 'Search registered retrofit services by county.'],
  ['ComReg broadband guidance', 'https://www.comreg.ie/?p=138641', 'Broadband regulator', 'Find the broadband coverage checker and comparison tools.'],
  ['CRU licensed energy suppliers', 'https://www.cru.ie/en-ie/consumer-information/switch-supplier/energy-suppliers-in-ireland/', 'Energy regulator', 'Check the original list of licensed energy suppliers.'],
];

export const rentIndex = {
  period: 'Q1 2026',
  published: 'September 2026',
  url: 'https://rtb.ie/wp-content/uploads/2026/09/RTB-Rent-Index-Q1-2026.pdf',
  figures: [['Ireland', 1839], ['County Dublin', 2335], ['County Leitrim', 1040]],
};

const resources = [
  ['RTB tenancy registration check', 'https://rtb.ie/check-the-register/', 'Housing regulator', 'Check whether a tenancy is registered.'],
  ['RTB Rent Register', 'https://rtb.ie/rtb-rent-register/', 'Housing regulator', 'Consult published comparable rent information.'],
  ['Residential Tenancies Board', 'https://rtb.ie/', 'Housing regulator', 'Find tenancy and dispute-resolution information.'],
  ['SEAI', 'https://www.seai.ie/', 'Public authority', 'Read about building energy ratings and energy efficiency.'],
  ['Eircode Finder', 'https://finder.eircode.ie/', 'Address lookup', 'Find or check an Eircode.'],
  ['Threshold', 'https://threshold.ie/', 'Charity', 'Access confidential tenancy advice.'],
  ['Citizens Information', 'https://www.citizensinformation.ie/', 'Public information', 'Find information on rights and public services.', false],
  ['An Garda Síochána', 'https://www.garda.ie/en/crime/fraud/i-believe-i-am-the-victim-of-rental-fraud-what-do-i-do-.html', 'Public service', 'Read official guidance on rental fraud.'],
  ['JobsIreland', 'https://jobsireland.ie/', 'Public employment service', 'Search vacancies through the public employment service.'],
  ['Transport for Ireland', 'https://www.transportforireland.ie/', 'Public transport', 'Plan journeys and look up transport information.'],
  ['HSE', 'https://www.hse.ie/', 'Public health service', 'Find health services and information.'],
  ['Government of Ireland', 'https://www.gov.ie/', 'Government', 'Find official public services and departments.', false],
];

export const discovery = {
  arrival: { title: 'Getting started in Ireland', summary: 'Apply for a Leap Card, book your first immigration registration and find out how to get a PPS Number.', entries: arrival },
  groceries: { title: 'Compare grocery costs', summary: 'Start with Aldi and Lidl own-brand basics, then price the same basket at Tesco, Dunnes Stores and SuperValu. Pack sizes, promotions and loyalty discounts can change which shop costs least.', entries: groceries },
  external: { title: 'Explore external listings', summary: 'Open reviewed listing links and browse source websites for current rentals.', entries: externalSources },
  resources: { title: 'Irish resources', summary: 'Go directly to the organisation responsible for each resource.', entries: resources },
  insights: { title: 'Rental market insights', summary: 'Compare published registered tenancy rents and follow the source for its methods and reporting periods.', entries: [['RTB/ESRI Rent Index', 'https://rtb.ie/data-insights/rtb-research-reports/rtb-esri-rent-index/', 'Housing regulator', 'Find the latest release and the separate new and existing tenancy datasets.'], resources[1]] },
  jobs: { title: 'Part-time jobs and pay in Ireland', summary: 'Find employer vacancies and check basic hourly pay before applying on the original recruitment site.', entries: [...partTimeSources, resources[8], ['IrishJobs', 'https://www.irishjobs.ie/', 'Commercial job board', 'Search jobs on IrishJobs.', false], ['Jobs.ie', 'https://www.jobs.ie/', 'Commercial job board', 'Search jobs on Jobs.ie.', false], ['Department of Transport careers', 'https://www.gov.ie/en/department-of-transport/organisation-information/careers-with-the-department-of-transport/', 'Government employer', 'Find recruitment information and links to public-sector vacancies.']] },
  students: { title: 'Student accommodation centre', summary: 'Find shared rentals and go directly to the college and public-service resources.', entries: [['National College of Ireland', 'https://www.ncirl.ie/Students/International/Accommodation', 'College guidance', 'Read NCI accommodation guidance for international students.'], resources[9], resources[7]] },
  services: { title: 'Local services resources', summary: 'Find official registers and commercial directories alongside the TrustNest directory.', entries: [...trades, resources[3]] },
};
