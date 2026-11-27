import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Mohamed Guizani, cybersecurity engineering student in Tunis. Open to opportunities in penetration testing, SOC and DevSecOps.",
  alternates: { canonical: "/contact" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
