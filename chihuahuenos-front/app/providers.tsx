'use client';
import { NextUIProvider } from '@nextui-org/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextUIProvider>
      <div className="light text-foreground bg-background min-h-screen">
        {children}
      </div>
    </NextUIProvider>
  );
}