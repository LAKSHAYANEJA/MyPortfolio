import { ProjectCard } from '../components/ProjectCard';
import { SectionShell } from '../components/SectionShell';
import { PROJECTS } from '../data/projects';

export function ProjectsSection() {
  return (
    <SectionShell
      id="projects"
      index="02"
      eyebrow="Selected Work"
      title="Featured Projects"
      description="Two primary engineering projects representing backend reliability, full-stack product execution, and architecture designed around real user workflows."
      fullWidthContent
    >
      <div className="space-y-20">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </SectionShell>
  );
}
