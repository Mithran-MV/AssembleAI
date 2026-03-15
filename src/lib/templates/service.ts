import { paperEvaluationVersions, phase2Templates } from "@/data/phase2";

export function getTemplateGalleryData() {
  return phase2Templates;
}

export function getTemplateVersions(templateId: string) {
  if (templateId === "paper-eval") {
    return paperEvaluationVersions;
  }

  return [];
}

export function duplicateTemplatePreview(templateId: string) {
  const template = phase2Templates.find((item) => item.id === templateId);

  if (!template) {
    return null;
  }

  return {
    ...template,
    id: `${template.id}-copy`,
    name: `${template.name} Copy`,
  };
}
