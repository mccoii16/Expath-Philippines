import {
  Briefcase,
  Calendar,
  Compass,
  Heart,
  HelpCircle,
  PlaneTakeoff,
  ShieldAlert,
} from 'lucide-react';
import type { VisaFinderIconKey } from '../../lib/visaFinderQuestions';

interface VisaFinderIconProps {
  icon: VisaFinderIconKey;
  size?: number;
  className?: string;
}

export function VisaFinderIcon({
  icon,
  size = 18,
  className = '',
}: VisaFinderIconProps) {
  switch (icon) {
    case 'compass':
      return <Compass size={size} className={className} aria-hidden="true" />;
    case 'heart':
      return <Heart size={size} className={className} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase size={size} className={className} aria-hidden="true" />;
    case 'calendar':
      return <Calendar size={size} className={className} aria-hidden="true" />;
    case 'shield-alert':
      return <ShieldAlert size={size} className={className} aria-hidden="true" />;
    case 'plane-takeoff':
      return <PlaneTakeoff size={size} className={className} aria-hidden="true" />;
    case 'help-circle':
    default:
      return <HelpCircle size={size} className={className} aria-hidden="true" />;
  }
}
