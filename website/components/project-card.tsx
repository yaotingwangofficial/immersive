import Link from "next/link";
import { ProjectArtwork } from "@/components/project-artwork";
import type { Project } from "@/lib/projects";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={project.href} className="project-card">
      <ProjectArtwork slug={project.slug} index={project.index} />
      <div className="project-card-info">
        <div>
          <span className="project-card-kicker">{project.index} / {project.category}</span>
          <h3>{project.name}</h3>
          <p>{project.cardDescription}</p>
        </div>
        <span className="project-card-arrow" aria-hidden="true">↗</span>
      </div>
    </Link>
  );
}
