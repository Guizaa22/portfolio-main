import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feedback",
  description:
    "Feedback and reviews from people who worked with Mohamed Guizani.",
  alternates: { canonical: "/feedback" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
