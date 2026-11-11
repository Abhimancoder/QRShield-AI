/**
 * QRShield AI — Threat Intelligence Service
 */

const trackedIoCs = [
  { ioc: '185.193.125.4', type: 'IP', campaign: 'FedEx Parcel Reschedule Lure', severity: 'Critical', status: 'Active', target: 'Mobile Consumers', firstSeen: '2025-10-28' },
  { ioc: 'secure-pay-cityparking-auth.xyz', type: 'Domain', campaign: 'Operation ParkPhish 2025', severity: 'Critical', status: 'Active', target: 'Municipal Parking', firstSeen: '2025-11-02' },
  { ioc: 'chase-security-restore-access.info', type: 'Domain', campaign: 'Operation BankBait', severity: 'Critical', status: 'Active', target: 'Banking Credentials', firstSeen: '2025-11-04' },
  { ioc: 'tinyurl.com/free-summer-giftcard-claim', type: 'URL', campaign: 'Social Media Giftcard Scam', severity: 'High', status: 'Active', target: 'Retail Consumers', firstSeen: '2025-10-15' },
  { ioc: 'fedx-delivery-reschedule.xyz', type: 'Domain', campaign: 'FedEx Parcel Reschedule Lure', severity: 'Critical', status: 'Active', target: 'Mobile Consumers', firstSeen: '2025-11-07' },
  { ioc: 'update-system-patch.xyz', type: 'Domain', campaign: 'Android Trojan APK Dropper', severity: 'Critical', status: 'Active', target: 'Android Mobile Devices', firstSeen: '2025-11-09' }
];

export const getThreatFeeds = (search = '') => {
  if (!search) return trackedIoCs;
  const term = search.toLowerCase();
  return trackedIoCs.filter(item =>
    item.ioc.toLowerCase().includes(term) ||
    item.campaign.toLowerCase().includes(term) ||
    item.type.toLowerCase().includes(term)
  );
};

export const syncThreatFeeds = async () => {
  return {
    success: true,
    syncedAt: new Date().toISOString(),
    totalSignatures: 42891,
    newIoCsAdded: 14,
    source: 'QRShield Global Quishing Telemetry Network'
  };
};
