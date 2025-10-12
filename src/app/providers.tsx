
'use client';

import { ThemeProvider } from '@/components/theme-provider';
import { I18nProvider } from '@/components/i18n-provider';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ActivityProvider } from '@/context/activity-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <I18nProvider>
        <FirebaseClientProvider>
          <ActivityProvider>
            {children}
          </ActivityProvider>
        </FirebaseClientProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
