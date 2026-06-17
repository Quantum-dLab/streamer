import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export function ChannelAvatar({
  name,
  live,
  className,
}: {
  name: string;
  live?: boolean;
  className?: string;
}) {
  const initials = name.trim().slice(0, 2).toUpperCase() || '??';

  return (
    <Avatar className={cn('h-9 w-9', live && 'ring-2 ring-live ring-offset-2 ring-offset-background', className)}>
      <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
