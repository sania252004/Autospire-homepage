import DashboardLayout from "@/components/DashboardLayout/DashboardLayout";
import HelpSupport from "@/components/HelpSupport/HelpSupport";

export const metadata = { title: "Help & Support — Karevo" };

export default function HelpPage() {
  return (
    <DashboardLayout activePage="Help & Support">
      <HelpSupport />
    </DashboardLayout>
  );
}