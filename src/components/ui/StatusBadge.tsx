import { getStatusConfig } from '../../utils/statusMaps';
import { cn } from '../../utils/classNames';

interface StatusBadgeProps {
  status: string;
  module?: string;
  className?: string;
}

export const StatusBadge = ({ status, module, className }: StatusBadgeProps) => {
  const config = getStatusConfig(status, module);

  return (
    <span className={cn('badge', config.className, className)}>
      {config.label}
    </span>
  );
};
