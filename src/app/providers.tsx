
'use client';

import { ThemeProvider } from '@/components/theme-provider';
import { I18nProvider } from '@/components/i18n-provider';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ActivityProvider } from '@/context/activity-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <I18nProvider>
            <ActivityProvider>
              {children}
            </ActivityProvider>
        </I18nProvider>
      </ThemeProvider>
    </FirebaseClientProvider>
  );
}
