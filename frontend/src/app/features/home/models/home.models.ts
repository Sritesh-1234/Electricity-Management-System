/** Shared types for home page content — easy to extend for new sections */
export interface FeatureItem {
  title: string;
  description: string;
  icon: string;
}

export interface StatItem {
  label: string;
  value: string;
  icon: string;
  suffix?: string;
}

export interface WhyChooseItem {
  title: string;
  description: string;
  icon: string;
}

export interface FutureStoryItem {
  title: string;
  description: string;
  status: 'planned' | 'coming-soon';
}
