import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Work experience of Mohamed Guizani: Data & AI internship at Capgemini, electronics at COFAT and renewable energy at Technopole Borj Cedria.",
  alternates: { canonical: "/experience" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
