import type { Metadata } from "next";
import { ProjectCard } from "@/components/project-card";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Research",
  description: "Research projects in the OmniMerse series."
};

export default function ProjectsPage() {
  return (
    <main>
      <section className="portfolio-hero page-shell">
        <div className="section-label">OMNIMERSE <span /> RESEARCH PORTFOLIO</div>
        <h1>Research,<br /><span>across dimensions.</span></h1>
        <p>
          Explore the projects and research directions that make up the
          OmniMerse series.
        </p>
      </section>
      <section className="portfolio-list">
        <div className="page-shell">
          <div className="portfolio-list-heading">
            <span>SELECTED PROJECTS</span>
            <span>{String(projects.length).padStart(2, "0")} PROJECTS</span>
          </div>
          <div className="project-grid project-grid-page">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
