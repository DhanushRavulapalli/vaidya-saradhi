
'use client';
import { AppHeader } from '@/components/layout/header';
import { MainLayout } from '@/components/layout/main-layout';

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AppHeader />
      <MainLayout>{children}</MainLayout>
    </>
  );
}
