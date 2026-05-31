import {
  FeatureItem,
  FutureStoryItem,
  StatItem,
  WhyChooseItem,
} from '../models/home.models';

/** Central content — update here when adding new features or stats */
export const HOME_HERO = {
  title: 'Voltix',
  tagline:
    'Monitor consumption, manage bills, track smart meters, and resolve complaints — all in one secure platform.',
  primaryCta: 'Get Started',
  secondaryCta: 'Learn More',
};

export const HOME_FEATURES: FeatureItem[] = [
  {
    title: 'Bill Management',
    description: 'View, download, and pay electricity bills online with a clear payment history.',
    icon: 'pi pi-file',
  },
  {
    title: 'Usage Monitoring',
    description: 'Track daily and monthly consumption patterns to control energy usage.',
    icon: 'pi pi-chart-line',
  },
  {
    title: 'Complaint Management',
    description: 'Raise and track service complaints with real-time status updates.',
    icon: 'pi pi-comments',
  },
  {
    title: 'Smart Meter Tracking',
    description: 'Connect smart meters for accurate, automated readings and alerts.',
    icon: 'pi pi-bolt',
  },
  {
    title: 'Consumption Analytics',
    description: 'Visual dashboards and reports to understand electricity usage trends.',
    icon: 'pi pi-chart-bar',
  },
  {
    title: 'Secure User Dashboard',
    description: 'Role-based access with encrypted sessions for consumers and admins.',
    icon: 'pi pi-shield',
  },
];

export const HOME_STATS: StatItem[] = [
  {
    label: 'Active Consumers',
    value: '12,500',
    icon: 'pi pi-users',
    suffix: '+',
  },
  {
    label: 'Bills Processed',
    value: '48,000',
    icon: 'pi pi-wallet',
    suffix: '+',
  },
  {
    label: 'Complaint Resolution Rate',
    value: '94',
    icon: 'pi pi-check-circle',
    suffix: '%',
  },
  {
    label: 'Energy Saved',
    value: '18',
    icon: 'pi pi-sun',
    suffix: '%',
  },
];

export const HOME_WHY_CHOOSE: WhyChooseItem[] = [
  {
    title: 'Built for Utilities',
    description:
      'Designed around real electricity board workflows — billing, metering, and customer support.',
    icon: 'pi pi-building',
  },
  {
    title: 'Simple for Everyone',
    description:
      'Clean interface that consumers and staff can use without heavy training.',
    icon: 'pi pi-heart',
  },
  {
    title: 'Secure & Reliable',
    description:
      'Token-based authentication, centralized API handling, and audit-ready data flow.',
    icon: 'pi pi-lock',
  },
];

export const HOME_FUTURE_STORIES: FutureStoryItem[] = [
  {
    title: 'Online Bill Payment Gateway',
    description: 'Integrated UPI and card payments with instant receipt generation.',
    status: 'coming-soon',
  },
  {
    title: 'AI Usage Predictions',
    description: 'Forecast monthly bills based on historical consumption patterns.',
    status: 'planned',
  },
  {
    title: 'Outage Notifications',
    description: 'SMS and in-app alerts for planned maintenance and power cuts.',
    status: 'planned',
  },
  {
    title: 'Admin Analytics Panel',
    description: 'Board-level dashboards for revenue, complaints, and zone-wise usage.',
    status: 'coming-soon',
  },
];

export const HOME_FOOTER = {
  projectName: 'Voltix',
  tagline: 'Smart energy management for a sustainable future.',
  year: new Date().getFullYear(),
};
