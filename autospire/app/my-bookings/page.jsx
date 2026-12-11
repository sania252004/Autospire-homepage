import DashboardLayout from "@/components/DashboardLayout/DashboardLayout";
import MyBookings from "@/components/MyBookings/MyBookings";

export const metadata = { title: "My Bookings — Karevo" };

export default function MyBookingsPage() {
  return (
    <DashboardLayout activePage="My Bookings">
      <MyBookings />
    </DashboardLayout>
  );
}