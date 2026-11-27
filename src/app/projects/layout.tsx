import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Security, full-stack and embedded projects by Mohamed Guizani: API penetration testing, a DevSecOps pipeline, a distributed SOC, network hardening and more.",
  alternates: { canonical: "/projects" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
