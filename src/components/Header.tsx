'use client';

import Link from 'next/link';
import { Cake } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-50">
      <div className="container mx-auto flex items-center h-16 px-4">
        <Link href="/" className="flex items-center gap-2 mr-6">
          <Cake className="h-7 w-7 text-primary-foreground" />
          <span className="font-headline text-2xl font-bold text-foreground">PastryLog</span>
        </Link>
      </div>
    </header>
  );
}
