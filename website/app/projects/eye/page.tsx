import type { Metadata } from "next";
import { ProjectPage } from "@/components/project-page";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "OmniMerse-Eye" };

export default function OmniMerseEyePage() {
  return <ProjectPage project={projects[1]} />;
}
