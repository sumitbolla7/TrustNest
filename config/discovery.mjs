export const externalSources = [
  ['Daft.ie', 'https://www.daft.ie/homes-to-rent', 'Commercial provider', 'Search houses and apartments to rent in Ireland.'],
  ['Rent.ie', 'https://www.rent.ie/', 'Commercial provider', 'Search rentals, house shares and short lets.'],
  ['MyHome.ie', 'https://www.myhome.ie/', 'Commercial provider', 'Use the Rent menu to browse residential listings.'],
];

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
  external: { title: 'Explore external listings', summary: 'Browse rentals on the original providers. TrustNest does not import their listings or photographs.', entries: externalSources },
  resources: { title: 'Irish resources', summary: 'Go directly to the organisation responsible for each resource.', entries: resources },
  insights: { title: 'Rental market insights', summary: 'See reporting periods and publication dates on the original source.', entries: [['RTB data insights', 'https://rtb.ie/data-insights/', 'Housing regulator', 'Find RTB and ESRI rent reports and published datasets.'], resources[1]] },
  jobs: { title: 'Irish jobs directory', summary: 'Search and apply on the original recruitment site.', entries: [resources[8], ['Department of Transport careers', 'https://www.gov.ie/en/department-of-transport/organisation-information/careers-with-the-department-of-transport/', 'Government employer', 'Find recruitment information and links to public-sector vacancies.']] },
  students: { title: 'Student accommodation centre', summary: 'Find shared rentals and go directly to the college and public-service resources.', entries: [['National College of Ireland', 'https://www.ncirl.ie/Students/International/Accommodation', 'College guidance', 'Read NCI accommodation guidance for international students.'], resources[9], resources[7]] },
  services: { title: 'Local services resources', summary: 'Find official guidance and contractor resources alongside the TrustNest directory.', entries: [resources[3], resources[11]] },
};
