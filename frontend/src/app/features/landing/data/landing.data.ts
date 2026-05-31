export interface LandingNavLink {
  label: string;
  fragment: string;
}

export interface LandingFooterLink {
  label: string;
  route?: string;
  fragment?: string;
}

export const LANDING_NAV_LINKS: LandingNavLink[] = [
  { label: 'Home', fragment: 'top' },
  { label: 'Features', fragment: 'features' },
  { label: 'Services', fragment: 'services' },
  { label: 'About', fragment: 'about' },
];

export const LANDING_HERO_HIGHLIGHTS = [
  { icon: 'pi pi-file', label: 'Smart Bill Management' },
  { icon: 'pi pi-wallet', label: 'Secure Online Payments' },
  { icon: 'pi pi-comments', label: 'Complaint Tracking' },
  { icon: 'pi pi-receipt', label: 'Invoice Generation' },
] as const;

export const LANDING_FEATURES = [
  { icon: 'pi pi-file', title: 'Bill Management', description: 'View, track, and manage electricity bills in one place.' },
  { icon: 'pi pi-wallet', title: 'Online Payments', description: 'Pay bills securely with instant payment confirmation.' },
  { icon: 'pi pi-comments', title: 'Complaint Tracking', description: 'Register and track complaints with real-time status updates.' },
  { icon: 'pi pi-receipt', title: 'Invoice Generation', description: 'Download professional invoices after every payment.' },
  { icon: 'pi pi-history', title: 'Bill History', description: 'Access complete billing history with smart filters.' },
  { icon: 'pi pi-shield', title: 'Secure Authentication', description: 'Role-based login with enterprise-grade security.' },
] as const;

export const LANDING_BENEFITS = [
  { icon: 'pi pi-lock', label: 'Secure Platform' },
  { icon: 'pi pi-bolt', label: 'Fast Payments' },
  { icon: 'pi pi-comments', label: 'Complaint Tracking' },
  { icon: 'pi pi-users', label: 'Role Based Access' },
  { icon: 'pi pi-download', label: 'Invoice Downloads' },
  { icon: 'pi pi-sync', label: 'Real-Time Updates' },
] as const;

export const LANDING_ROLES = [
  {
    icon: 'pi pi-user',
    title: 'Customer',
    description: 'Manage bills and complaints',
    accent: 'action-icon-violet',
  },
  {
    icon: 'pi pi-shield',
    title: 'Admin',
    description: 'Manage platform operations',
    accent: 'action-icon-blue',
  },
  {
    icon: 'pi pi-briefcase',
    title: 'SME',
    description: 'Support and complaint management',
    accent: 'action-icon-emerald',
  },
] as const;

export const LANDING_STATS = [
  { value: '50K+', label: 'Customers' },
  { value: '100K+', label: 'Bills Processed' },
  { value: '98%', label: 'Payment Success' },
  { value: '24/7', label: 'Complaint Tracking' },
] as const;

export const LANDING_FOOTER_LINKS: {
  quick: LandingFooterLink[];
  services: LandingFooterLink[];
} = {
  quick: [
    { label: 'Home', fragment: 'top' },
    { label: 'Features', fragment: 'features' },
    { label: 'Login', route: '/login' },
    { label: 'Register', route: '/register' },
  ],
  services: [
    { label: 'Bill Management', fragment: 'features' },
    { label: 'Online Payments', fragment: 'services' },
    { label: 'Complaints', fragment: 'services' },
    { label: 'Invoice Download', fragment: 'services' },
  ],
};

export const LANDING_SOCIAL = [
  { icon: 'pi pi-facebook', label: 'Facebook' },
  { icon: 'pi pi-twitter', label: 'Twitter' },
  { icon: 'pi pi-linkedin', label: 'LinkedIn' },
  { icon: 'pi pi-instagram', label: 'Instagram' },
] as const;
