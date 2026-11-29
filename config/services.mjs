export const serviceCategories = ['Plumbing', 'Electrical', 'Cleaning', 'Handyman', 'Moving', 'Internet', 'Maintenance', 'Gardening', 'Locksmith', 'Appliance repair', 'Gas installation', 'Heating', 'Carpentry', 'Painting', 'Pest control', 'Energy', 'Waste collection'];

export function businessWebsite(value) {
  if (typeof value !== 'string' || value.length > 300) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname)) return null;
    return url.href;
  } catch {
    return null;
  }
}
