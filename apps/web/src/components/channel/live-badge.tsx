import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function LiveBadge({ className }: { className?: string }) {
  return (
    <Badge variant="live" className={cn('tracking-wide', className)}>
      LIVE
    </Badge>
  );
}
