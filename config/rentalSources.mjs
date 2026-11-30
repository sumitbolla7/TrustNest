export const rentalDirectories = [
  ['Daft.ie', 'Homes across Ireland', 'https://www.daft.ie/property-for-rent/ireland', 'homes'],
  ['Daft.ie', 'Houses in Dublin', 'https://www.daft.ie/property-for-rent/dublin/houses', 'homes', 'Dublin'],
  ['Rent.ie', 'Homes in Dublin', 'https://www.rent.ie/houses-to-let/dublin/', 'homes', 'Dublin'],
  ['MyHome.ie', 'Residential property', 'https://www.myhome.ie/', 'homes'],
  ['Occu', 'Apartment developments', 'https://occu.ie/', 'homes'],
  ['Niche Living', 'Dublin studios', 'https://www.nicheliving.com/', 'homes', 'Dublin'],
  ['Hooke & MacDonald', 'Letting agent search', 'https://hookemacdonald.ie/', 'homes'],
  ['Daft.ie', 'Rooms and shares in Dublin', 'https://www.daft.ie/sharing/dublin', 'rooms', 'Dublin'],
  ['Rent.ie', 'Rooms and shares in Dublin', 'https://www.rent.ie/rooms-to-rent/dublin/', 'rooms', 'Dublin'],
  ['HousingAnywhere', 'Furnished accommodation in Ireland', 'https://housinganywhere.com/Ireland', 'rooms'],
  ['Spotahome', 'Furnished accommodation in Dublin', 'https://www.spotahome.com/s/dublin', 'rooms', 'Dublin'],
  ['National College of Ireland', 'Dublin residence guide', 'https://www.ncirl.ie/International/Life-at-NCI/Accommodation-in-Dublin', 'students', 'Dublin'],
  ['Trinity College Dublin', 'Student accommodation guidance', 'https://www.tcd.ie/students/orientation/accommodation/index.php', 'students', 'Dublin'],
  ['Land Development Agency', 'Cost rental schemes', 'https://lda.ie/homes/lda-cost-rental', 'homes'],
];

export function rentalDirectoryMatches(filters = {}) {
  const category = filters.student ? 'students' : filters.shared || ['Private Room', 'Shared Accommodation'].includes(filters.propertyType) ? 'rooms' : 'homes';
  const directories = rentalDirectories.filter(([, , , group]) => group === category);
  const matches = directories.filter(([, , , , county]) => !filters.county || !county || county === filters.county);
  return matches.length ? matches : directories;
}
