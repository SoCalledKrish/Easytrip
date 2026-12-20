import type { Metadata } from "next";
import { MyTrips } from "@/components/my-trips";

export const metadata: Metadata = { title: "My trips" };

export default function MyTripsPage() {
  return (
    <div className="wrap pt-10">
      <h1>My trips</h1>
      <MyTrips />
    </div>
  );
}
