import DashboardLayout from "@/components/DashboardLayout/DashboardLayout";
import MyGarage from "@/components/MyGarage/MyGarage";

export const metadata = { title: "My Garage — Karevo" };

export default function MyGaragePage() {
  return (
    <DashboardLayout activePage="My Garage">
      <MyGarage />
    </DashboardLayout>
  );
}