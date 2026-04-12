export interface EnvironmentMeta {
  id: string;
  name: string;
  description: string;
  icon: string;
  isFree: boolean;
}

export const ENVIRONMENTS: EnvironmentMeta[] = [
  { id: 'office', name: 'Office', description: 'Workplace conversations and meetings', icon: 'Briefcase', isFree: true },
  { id: 'airport', name: 'Airport', description: 'Travel and immigration scenarios', icon: 'Plane', isFree: true },
  { id: 'restaurant', name: 'Restaurant', description: 'Ordering food and dining out', icon: 'UtensilsCrossed', isFree: false },
  { id: 'hotel', name: 'Hotel', description: 'Check-in, room service, and complaints', icon: 'Building', isFree: false },
  { id: 'hospital', name: 'Hospital', description: 'Medical visits and health topics', icon: 'Heart', isFree: false },
  { id: 'job_interview', name: 'Job Interview', description: 'Professional interview practice', icon: 'UserCheck', isFree: false },
  { id: 'shopping_mall', name: 'Shopping Mall', description: 'Retail conversations and bargaining', icon: 'ShoppingBag', isFree: false },
  { id: 'bank', name: 'Bank', description: 'Banking services and financial terms', icon: 'Landmark', isFree: false },
];

export const FREE_ENVIRONMENTS = ENVIRONMENTS.filter((e) => e.isFree);
export const PREMIUM_ENVIRONMENTS = ENVIRONMENTS.filter((e) => !e.isFree);
