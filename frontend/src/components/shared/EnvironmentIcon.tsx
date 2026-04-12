import {
  Briefcase,
  Plane,
  UtensilsCrossed,
  Building,
  Heart,
  UserCheck,
  ShoppingBag,
  Landmark,
  GraduationCap,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const iconMap: Record<string, LucideIcon> = {
  office: Briefcase,
  airport: Plane,
  restaurant: UtensilsCrossed,
  hotel: Building,
  hospital: Heart,
  job_interview: UserCheck,
  shopping_mall: ShoppingBag,
  bank: Landmark,
  school: GraduationCap,
};

interface EnvironmentIconProps {
  environment: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

export function EnvironmentIcon({
  environment,
  size = 'md',
  className,
}: EnvironmentIconProps): React.ReactElement {
  const Icon = iconMap[environment] ?? Briefcase;
  return <Icon className={cn(sizeMap[size], className)} />;
}
