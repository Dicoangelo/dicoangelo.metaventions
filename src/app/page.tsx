import type { Metadata } from "next";
import LandingHome from "@/components/LandingHome";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <LandingHome />;
}
