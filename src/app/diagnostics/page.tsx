import { MainLayout } from '@/components/layout/main-layout';
import { DiagnosticTestForm } from "@/components/features/diagnostic-test-form";

export default function DiagnosticsPage() {
    return (
        <MainLayout>
            <div className="mx-auto max-w-2xl">
                <DiagnosticTestForm />
            </div>
        </MainLayout>
    );
}
