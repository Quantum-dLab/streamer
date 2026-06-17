'use client';

import { Search, Tv } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';

export function TopNav() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const q = String(data.get('q') ?? '').trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-border bg-background px-4">
      <Link href="/" className="flex items-center gap-2 text-lg font-bold text-primary">
        <Tv className="h-5 w-5" />
        <span>StreamHub</span>
      </Link>

      <form onSubmit={handleSubmit} className="relative max-w-md flex-1" role="search">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          name="q"
          type="search"
          placeholder="Search channels"
          defaultValue={searchParams.get('q') ?? ''}
          className="pl-8"
          aria-label="Search channels"
        />
      </form>
    </header>
  );
}
