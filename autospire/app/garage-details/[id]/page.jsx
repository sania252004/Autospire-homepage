import GarageDetails from "@/components/GarageDetails/GarageDetails";

export const metadata = { title: "Garage Details — Karevo" };

export default async function GarageDetailsRoute({ params }) {
  const { id } = await params;
  return <GarageDetails garageId={id} />;
}