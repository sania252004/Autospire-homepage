import { Suspense } from "react";
import DashboardLayout from "@/components/DashboardLayout/DashboardLayout";
import MyQuotes from "@/components/MyQuotes/MyQuotes";

export const metadata = { title: "Quotes — Karevo" };

export default function MyQuotesPage() {
  return (
    <DashboardLayout activePage="Quotes">
      <Suspense fallback={null}>
        <MyQuotes />
      </Suspense>
    </DashboardLayout>
  );
}