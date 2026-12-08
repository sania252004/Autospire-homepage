import { Suspense } from "react";
import FindGarages from "@/components/FindGarages/FindGarages";

export const metadata = { title: "Find a Garage — Karevo" };

export default function GaragesPage() {
  return (
    <Suspense fallback={null}>
      <FindGarages />
    </Suspense>
  );
}