import portfolioData, { achievements, education, skillGroups } from '../config/portfolioData';

export function createResumeText() {
  const data = portfolioData;
  return [
    data.name.toUpperCase(), data.title, `${data.email} | ${data.phone}`,
    `GitHub: ${data.social.github}`, `LinkedIn: ${data.social.linkedin}`,
    '\nSUMMARY', data.bio,
    'Open to full-time AI engineering and full-stack roles, especially early-stage startups where AI is core to the product.',
    '\nEXPERIENCE',
    ...data.workExperience.flatMap((job) => [
      `\n${job.company} | ${job.role}`, `${job.period} | ${job.location}`,
      ...job.highlights.map((point) => `- ${point}`), `Stack: ${job.tech.join(', ')}`,
    ]),
    '\nPROJECTS',
    ...data.projects.flatMap((project) => [
      `\n${project.title}`, project.liveUrl || '', project.description,
      ...(project.details || []).map((point) => `- ${point}`), `Stack: ${project.tech.join(', ')}`,
    ]),
    '\nSKILLS', ...skillGroups.map((group) => `${group.title}: ${group.skills.join(', ')}`),
    '\nEDUCATION', education.degree, education.institute, `${education.location} | ${education.graduation}`,
    `Concentrations: ${education.concentrations}`, `Coursework: ${education.coursework}`,
    '\nCERTIFICATIONS & ACHIEVEMENTS', ...achievements.map((item) => `${item.title}: ${item.detail}`),
  ].join('\n');
}

export function downloadResume() {
  const blob = new Blob([createResumeText()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Manideekshith-Etikala-Resume.txt';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
