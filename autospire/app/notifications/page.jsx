import DashboardLayout from "@/components/DashboardLayout/DashboardLayout";
import Notifications from "@/components/Notifications/Notifications";

export const metadata = { title: "Notifications — Karevo" };

export default function NotificationsPage() {
  return (
    <DashboardLayout activePage="Notifications">
      <Notifications />
    </DashboardLayout>
  );
}