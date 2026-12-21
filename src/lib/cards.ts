import type { PhotoData, ProjectContent } from './content';
import { contentFile, getAreas, getAudiences, getProjectHref, getSiteContent } from './content';

export interface CardData {
  href: string;
  title: string;
  text: string;
  image?: PhotoData;
  context?: { document: string; field: string };
  meta?: string;
}

export const areaCards = (): CardData[] => getAreas().map(({ key, href, label, summary, image }) => ({
  href, title: label, text: summary, image, context: { document: contentFile(key), field: 'hero.image' },
}));

export const audienceCards = (): CardData[] => getAudiences().map(({ href, label, summary }) => ({
  href, title: label, text: summary,
}));

export const projectCards = (projects: ProjectContent[]): CardData[] => {
  const { ui } = getSiteContent();
  return projects.map((project) => ({
    href: getProjectHref(project),
    title: project.title,
    text: project.summary,
    meta: [ui.kinds[project.kind], project.status].filter(Boolean).join(' · '),
    image: project.image,
    context: { document: contentFile(`progetti/${project.slug}`), field: 'image' },
  }));
};
