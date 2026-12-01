import { discovery, rentalSafetySources, rentIndex } from '../config/discovery.mjs';
import { locationSources } from '../config/locations.mjs';
import { rentalDirectories } from '../config/rentalSources.mjs';
import { arrival, hourlyPay, nationalWage } from '../config/irishLiving.mjs';

const configured = new Map(Object.values(discovery).flatMap(section => section.entries.map(([name, url]) => [url, name])));
for (const [, , , , , guide] of arrival) if (guide) configured.set(guide.video, guide.videoLabel);
for (const [provider, label, url] of rentalDirectories) configured.set(url, provider + ' — ' + label);
for (const [name, url] of rentalSafetySources) configured.set(url, name);
for (const [name, url] of locationSources) if (!configured.has(url)) configured.set(url, name);
configured.set(rentIndex.url, 'RTB quarterly report');
for (const [label, , url] of [...hourlyPay, ...nationalWage]) configured.set(url, label);
const hosts = new Set(['www.daft.ie', 'www.rent.ie', 'www.myhome.ie', 'rtb.ie', 'www.seai.ie', 'finder.eircode.ie', 'threshold.ie', 'www.citizensinformation.ie', 'www.garda.ie', 'jobsireland.ie', 'www.transportforireland.ie', 'www.hse.ie', 'www.gov.ie', 'www.ncirl.ie', 'housinganywhere.com', 'www.spotahome.com', 'lda.ie', 'safeelectric.ie', 'rgi.ie', 'onlinetradesmen.ie', 'www.tradesmen.ie', 'tradesireland.ie', 'www.irishjobs.ie', 'www.jobs.ie', 'www.ccpc.ie']);
hosts.add('www.comreg.ie');
hosts.add('www.cru.ie');
hosts.add('www.librariesireland.ie');
for (const host of ['occu.ie', 'www.nicheliving.com', 'hookemacdonald.ie', 'www.tcd.ie']) hosts.add(host);
for (const host of ['www.youtube.com', 'about.leapcard.ie', 'www.irishimmigration.ie', 'services.mywelfare.ie', 'www.aldi.ie', 'www.lidl.ie', 'www.tesco.ie', 'www.dunnesstoresgrocery.com', 'supervalu.ie', 'jobs.lidl.ie', 'careers.aldirecruitment.ie', 'assets.gov.ie', 'www.workplacerelations.ie']) hosts.add(host);

await Promise.all([...configured].map(async ([href, label]) => {
  const url = new URL(href);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !hosts.has(url.hostname)) {
    console.error(label + ': blocked by source allowlist');
    process.exitCode = 1;
    return;
  }
  try {
    const response = await fetch(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(8000) });
    console.log(label + ': HTTP ' + response.status + (response.status >= 300 && response.status < 400 ? ' (redirect requires manual review)' : ''));
  } catch {
    console.log(label + ': no response within the check window');
  }
}));
