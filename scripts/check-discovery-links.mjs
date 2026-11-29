import { discovery } from '../config/discovery.mjs';

const configured = new Map(Object.values(discovery).flatMap(section => section.entries.map(([name, url]) => [url, name])));
const hosts = new Set(['www.daft.ie', 'www.rent.ie', 'www.myhome.ie', 'rtb.ie', 'www.seai.ie', 'finder.eircode.ie', 'threshold.ie', 'www.citizensinformation.ie', 'www.garda.ie', 'jobsireland.ie', 'www.transportforireland.ie', 'www.hse.ie', 'www.gov.ie', 'www.ncirl.ie']);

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
