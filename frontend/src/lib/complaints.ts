export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved' | 'Reopen';

export interface ComplaintRecord {
  _id: string;
  id: string;
  title: string;
  description: string;
  text: string;
  name: string;
  source: string;
  category: string;
  topic: string;
  sentiment: string;
  confidence: number;
  isVerified: boolean;
  status: ComplaintStatus;
  processingStatus: string;
  location: string;
  state: string | null;
  district: string | null;
  locality: string | null;
  pincode: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  processedAt: string | null;
  processingAttempts: number;
  lastError: string | null;
  resolutionHours: number | null;
  verificationBreakdown?: {
    sourceScore?: number;
    nlpScore?: number;
    imageScore?: number;
    geoScore?: number;
  } | null;
  cv?: {
    imageLabel?: string;
    imageMatchScore?: number;
    imageVerified?: boolean;
    authenticityScore?: number;
  } | null;
  geo?: {
    lat?: number;
    lng?: number;
    geoVerified?: boolean;
  } | null;
  relatedAlerts?: Array<{
    _id: string;
    severity: string;
    message: string;
    createdAt: string;
  }>;
}

export const STATUS_COLORS: Record<ComplaintStatus, string> = {
  Pending: '#f59e0b',
  'In Progress': '#2563eb',
  Resolved: '#22c55e',
  Reopen: '#ef4444',
};

export const TOPIC_LABELS: Record<string, string> = {
  water: 'Water Supply',
  infrastructure: 'Infrastructure',
  electricity: 'Power Infrastructure',
  waste_management: 'Waste Management',
  traffic: 'Traffic Intelligence',
  general: 'General',
};

export const getTopicLabel = (topic: string) =>
  TOPIC_LABELS[topic] ||
  topic
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

export const formatCompactNumber = (value: number) =>
  new Intl.NumberFormat('en-US', {
    notation: value >= 1000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value);

export const formatDate = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleDateString() : 'N/A';

export const formatDateTime = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleString() : 'N/A';

export const hoursToBucket = (hours: number | null): string => {
  if (hours === null) return 'Open';
  if (hours <= 72) return '0 to 3 days';
  if (hours <= 24 * 14) return '4 to 14 days';
  if (hours <= 24 * 30) return '15 to 30 days';
  return '30+ days';
};
