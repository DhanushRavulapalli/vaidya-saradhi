
'use client';
import { MainLayout } from '@/components/layout/main-layout';
import { DiagnosticTestForm } from "@/components/features/diagnostic-test-form";
import { AppHeader } from '@/components/layout/header';

export default function DiagnosticsPage() {
    return (
        <>
            <AppHeader />
            <MainLayout>
                <div className="mx-auto max-w-2xl">
                    <DiagnosticTestForm />
                </div>
            </MainLayout>
        </>
    );
}
