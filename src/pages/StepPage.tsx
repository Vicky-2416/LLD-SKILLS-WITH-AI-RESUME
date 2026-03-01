import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
  TopBar,
  ContextHeader,
  PageShell,
  Card,
  Button,
  TextArea,
  Input,
  ProofFooter,
  type ProofState,
} from "../design-system";
import { STEPS } from "../data/steps";

const initialProof: ProofState = {
  ui: { checked: false, note: "" },
  logic: { checked: false, note: "" },
  test: { checked: false, note: "" },
  deploy: { checked: false, note: "" },
};

type Education = {
  school: string;
  degree: string;
  field: string;
  graduationYear: string;
};

type ExperienceEntry = {
  id: string;
  role: string;
  company: string;
  duration: string;
  bullets: string;
};

type ProjectEntry = {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
};

type ResumeLinks = {
  github: string;
  linkedin: string;
  website: string;
};

type SkillCategory = "technical" | "soft" | "tools";

type SkillGroups = Record<SkillCategory, string[]>;

type ResumeBuilderData = {
  name: string;
  contact: string;
  summary: string;
  education: Education;
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  skills: SkillGroups;
  links: ResumeLinks;
};

type ResumeTemplate = "classic" | "modern" | "minimal";

type StepPageProps = {
  stepId: string;
};

const STORAGE_KEY = "resumeBuilderData";
const TEMPLATE_STORAGE_KEY = "resumeBuilderTemplate";
const SKILL_CATEGORY_LABELS: Record<SkillCategory, string> = {
  technical: "Technical Skills",
  soft: "Soft Skills",
  tools: "Tools & Technologies",
};
const SUGGESTED_SKILLS: SkillGroups = {
  technical: ["TypeScript", "React", "Node.js", "PostgreSQL", "GraphQL"],
  soft: ["Team Leadership", "Problem Solving"],
  tools: ["Git", "Docker", "AWS"],
};
const ACTION_VERBS = [
  "built",
  "developed",
  "designed",
  "implemented",
  "led",
  "improved",
  "created",
  "optimized",
  "automated",
];

const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const createEmptyProject = (): ProjectEntry => ({
  id: createId(),
  title: "",
  description: "",
  techStack: [],
  liveUrl: "",
  githubUrl: "",
});

const createEmptySkillGroups = (): SkillGroups => ({
  technical: [],
  soft: [],
  tools: [],
});

const defaultResumeData: ResumeBuilderData = {
  name: "",
  contact: "",
  summary: "",
  education: {
    school: "",
    degree: "",
    field: "",
    graduationYear: "",
  },
  experience: [
    {
      id: createId(),
      role: "",
      company: "",
      duration: "",
      bullets: "",
    },
  ],
  projects: [
    createEmptyProject(),
  ],
  skills: createEmptySkillGroups(),
  links: {
    github: "",
    linkedin: "",
    website: "",
  },
};

type StoredProjectEntry = {
  id?: string;
  title?: string;
  description?: string;
  liveUrl?: string;
  githubUrl?: string;
  name?: string;
  bullets?: string;
  techStack?: string[] | string;
};

type StoredSkillGroups = Partial<Record<SkillCategory, string[]>>;

type StoredResumeBuilderData = Partial<Omit<ResumeBuilderData, "skills" | "projects">> & {
  skills?: SkillGroups | StoredSkillGroups | string;
  projects?: StoredProjectEntry[];
};

const normalizeStoredData = (raw: unknown): ResumeBuilderData => {
  const data = (raw ?? {}) as StoredResumeBuilderData;

  const normalizedExperience = Array.isArray(data.experience)
    ? data.experience.map((entry) => ({
        id: entry?.id || createId(),
        role: entry?.role || "",
        company: entry?.company || "",
        duration: entry?.duration || "",
        bullets: entry?.bullets || "",
      }))
    : defaultResumeData.experience;

  const normalizedProjects = Array.isArray(data.projects)
    ? data.projects.map((entry: StoredProjectEntry) => ({
        id: entry?.id || createId(),
        title: entry?.title || entry?.name || "",
        description: entry?.description || "",
        techStack: Array.isArray(entry?.techStack)
          ? entry.techStack.map((item: string) => item.trim()).filter(Boolean)
          : typeof entry?.techStack === "string"
            ? entry.techStack
                .split(/[,\n]/)
                .map((item: string) => item.trim())
                .filter(Boolean)
            : [],
        liveUrl: entry?.liveUrl || "",
        githubUrl: entry?.githubUrl || "",
      }))
    : defaultResumeData.projects;

  const oldSkills =
    typeof data.skills === "string"
      ? data.skills
          .split(/[,\n]/)
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  const normalizedSkills: SkillGroups =
    data.skills && typeof data.skills === "object" && !Array.isArray(data.skills)
      ? {
          technical: Array.isArray(data.skills.technical)
            ? data.skills.technical.map((item: string) => item.trim()).filter(Boolean)
            : [],
          soft: Array.isArray(data.skills.soft)
            ? data.skills.soft.map((item: string) => item.trim()).filter(Boolean)
            : [],
          tools: Array.isArray(data.skills.tools)
            ? data.skills.tools.map((item: string) => item.trim()).filter(Boolean)
            : [],
        }
      : { technical: oldSkills, soft: [], tools: [] };

  return {
    name: data.name || "",
    contact: data.contact || "",
    summary: data.summary || "",
    education: {
      school: data.education?.school || "",
      degree: data.education?.degree || "",
      field: data.education?.field || "",
      graduationYear: data.education?.graduationYear || "",
    },
    experience:
      normalizedExperience.length > 0 ? normalizedExperience : defaultResumeData.experience,
    projects:
      normalizedProjects.length > 0 ? normalizedProjects : defaultResumeData.projects,
    skills: normalizedSkills,
    links: {
      github: data.links?.github || "",
      linkedin: data.links?.linkedin || "",
      website: data.links?.website || "",
    },
  };
};

const splitBullets = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

const hasEntryContent = (values: string[]) => values.some((value) => value.trim() !== "");

const hasCompleteEducation = (education: Education) =>
  Object.values(education).every((value) => value.trim() !== "");

const hasNumberInImpactText = (entries: string[]) => {
  const matcher = /\b\d+(?:[.,]\d+)?\s*(?:%|x|k|m|b)?\b/i;
  return entries.some((entry) => matcher.test(entry));
};

const startsWithActionVerb = (bullet: string) => {
  const firstWord = bullet
    .trim()
    .replace(/^[-*•\s]+/, "")
    .split(/\s+/)[0]
    ?.replace(/[^\w]/g, "")
    .toLowerCase();
  return firstWord ? ACTION_VERBS.includes(firstWord) : true;
};

const hasNumericIndicator = (bullet: string) => /(\d|%|\b[xX]\b|\b[kK]\b)/.test(bullet);

const addUniqueTag = (existing: string[], value: string) => {
  const normalized = value.trim();
  if (!normalized) return existing;
  if (existing.some((item) => item.toLowerCase() === normalized.toLowerCase())) return existing;
  return [...existing, normalized];
};

type TagInputProps = {
  label: string;
  placeholder: string;
  tags: string[];
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
};

const TagInput: React.FC<TagInputProps> = ({
  label,
  placeholder,
  tags,
  onAdd,
  onRemove,
}) => {
  const [input, setInput] = useState("");

  const commitInput = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setInput("");
  };

  return (
    <div className="kn-tag-input">
      <label className="kn-label">{label}</label>
      <div className="kn-tag-input__box">
        {tags.map((tag) => (
          <span key={tag} className="kn-tag-chip">
            {tag}
            <button
              type="button"
              className="kn-tag-chip__remove"
              aria-label={`Remove ${tag}`}
              onClick={() => onRemove(tag)}
            >
              x
            </button>
          </span>
        ))}
        <input
          className="kn-tag-input__field"
          value={input}
          placeholder={placeholder}
          onChange={(e) => setInput(e.target.value)}
          onBlur={commitInput}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitInput();
            }
          }}
        />
      </div>
    </div>
  );
};

const LinkIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="kn-link-icon">
    <path
      d="M10.6 13.4a1 1 0 0 0 1.4 1.4l4.6-4.6a3 3 0 1 0-4.2-4.2l-1.7 1.7a1 1 0 1 0 1.4 1.4l1.7-1.7a1 1 0 1 1 1.4 1.4z"
      fill="currentColor"
    />
    <path
      d="M13.4 10.6a1 1 0 0 0-1.4-1.4l-4.6 4.6a3 3 0 1 0 4.2 4.2l1.7-1.7a1 1 0 0 0-1.4-1.4l-1.7 1.7a1 1 0 1 1-1.4-1.4z"
      fill="currentColor"
    />
  </svg>
);

const getTemplateFromStorage = (): ResumeTemplate => {
  const saved = localStorage.getItem(TEMPLATE_STORAGE_KEY);
  if (saved === "classic" || saved === "modern" || saved === "minimal") {
    return saved;
  }
  return "classic";
};

export const StepPage: React.FC<StepPageProps> = ({ stepId }) => {
  const navigate = useNavigate();

  const stepIndex = STEPS.findIndex((s) => s.id === stepId);
  const step = STEPS[stepIndex];

  if (!step) {
    return <Navigate to="/rb/01-problem" replace />;
  }

  useEffect(() => {
    for (let i = 0; i < stepIndex; i++) {
      const pastArtifact = localStorage.getItem(`rb_step_${i + 1}_artifact`);
      if (!pastArtifact || pastArtifact.trim() === "") {
        navigate(STEPS[i].path, { replace: true });
        break;
      }
    }
  }, [stepIndex, navigate]);

  const [proof, setProof] = useState<ProofState>(initialProof);
  const [template, setTemplate] = useState<ResumeTemplate>(getTemplateFromStorage);
  const [exportWarning, setExportWarning] = useState("");
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeBuilderData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? normalizeStoredData(JSON.parse(saved)) : defaultResumeData;
    } catch {
      return defaultResumeData;
    }
  });
  const [expandedProjectIds, setExpandedProjectIds] = useState<string[]>([]);
  const [projectExpansionReady, setProjectExpansionReady] = useState(false);

  useEffect(() => {
    const projectIds = resumeData.projects.map((entry) => entry.id);
    if (!projectExpansionReady) {
      setExpandedProjectIds(projectIds);
      setProjectExpansionReady(true);
      return;
    }
    setExpandedProjectIds((prev) => prev.filter((id) => projectIds.includes(id)));
  }, [resumeData.projects, projectExpansionReady]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
  }, [resumeData]);

  useEffect(() => {
    localStorage.setItem(TEMPLATE_STORAGE_KEY, template);
  }, [template]);

  const summaryWords = useMemo(() => countWords(resumeData.summary), [resumeData.summary]);
  const allSkillItems = useMemo(
    () => [
      ...resumeData.skills.technical,
      ...resumeData.skills.soft,
      ...resumeData.skills.tools,
    ],
    [resumeData.skills]
  );

  const nonEmptyExperience = useMemo(
    () =>
      resumeData.experience.filter((entry) =>
        hasEntryContent([entry.role, entry.company, entry.duration, entry.bullets])
      ),
    [resumeData.experience]
  );

  const nonEmptyProjects = useMemo(
    () =>
      resumeData.projects.filter((entry) =>
        hasEntryContent([entry.title, entry.description, entry.liveUrl, entry.githubUrl]) ||
        entry.techStack.length > 0
      ),
    [resumeData.projects]
  );

  const hasProfessionalLink =
    resumeData.links.github.trim() !== "" || resumeData.links.linkedin.trim() !== "";

  const impactText = [...resumeData.experience.map((entry) => entry.bullets)];
  const measurableImpact = hasNumberInImpactText(impactText);
  const educationComplete = hasCompleteEducation(resumeData.education);

  const atsScore = useMemo(() => {
    let score = 0;
    if (summaryWords >= 40 && summaryWords <= 120) score += 15;
    if (nonEmptyProjects.length >= 2) score += 10;
    if (nonEmptyExperience.length >= 1) score += 10;
    if (allSkillItems.length >= 8) score += 10;
    if (hasProfessionalLink) score += 10;
    if (measurableImpact) score += 15;
    if (educationComplete) score += 10;
    return Math.min(score, 100);
  }, [
    summaryWords,
    nonEmptyProjects.length,
    nonEmptyExperience.length,
    allSkillItems.length,
    hasProfessionalLink,
    measurableImpact,
    educationComplete,
  ]);

  const suggestions = useMemo(() => {
    const items: string[] = [];
    if (!(summaryWords >= 40 && summaryWords <= 120)) {
      items.push("Write a stronger summary (40-120 words).");
    }
    if (nonEmptyProjects.length < 2) {
      items.push("Add at least 2 projects.");
    }
    if (!measurableImpact) {
      items.push("Add measurable impact (numbers) in bullets.");
    }
    if (allSkillItems.length < 8) {
      items.push("Add more skills (target 8+).");
    }
    if (nonEmptyExperience.length < 1) {
      items.push("Add at least 1 experience entry.");
    }
    if (!hasProfessionalLink) {
      items.push("Add GitHub or LinkedIn link.");
    }
    if (!educationComplete) {
      items.push("Complete education details.");
    }
    return items.slice(0, 3);
  }, [
    summaryWords,
    nonEmptyProjects.length,
    measurableImpact,
    allSkillItems.length,
    nonEmptyExperience.length,
    hasProfessionalLink,
    educationComplete,
  ]);

  const topImprovements = useMemo(() => {
    const items: string[] = [];
    if (nonEmptyProjects.length < 2) {
      items.push("Add at least one more project to showcase breadth.");
    }
    if (!measurableImpact) {
      items.push("Add measurable impact (numbers) in your bullets.");
    }
    if (summaryWords < 40) {
      items.push("Expand your summary to at least 40 words.");
    }
    if (allSkillItems.length < 8) {
      items.push("Expand skills to at least 8 relevant items.");
    }
    if (nonEmptyExperience.length < 1) {
      items.push("Add internship, freelance, or project-based experience.");
    }
    return items.slice(0, 3);
  }, [
    nonEmptyProjects.length,
    measurableImpact,
    summaryWords,
    allSkillItems.length,
    nonEmptyExperience.length,
  ]);

  const hasMeaningfulContent =
    resumeData.name.trim() !== "" ||
    resumeData.contact.trim() !== "" ||
    resumeData.summary.trim() !== "" ||
    nonEmptyExperience.length > 0 ||
    nonEmptyProjects.length > 0 ||
    allSkillItems.length > 0 ||
    hasEntryContent([
      resumeData.education.school,
      resumeData.education.degree,
      resumeData.education.field,
      resumeData.education.graduationYear,
      resumeData.links.github,
      resumeData.links.linkedin,
      resumeData.links.website,
    ]);

  const stepNumber = stepIndex + 1;
  const storageKey = `rb_step_${stepNumber}_artifact`;

  useEffect(() => {
    localStorage.setItem(storageKey, hasMeaningfulContent ? "resume-data-present" : "");
  }, [storageKey, hasMeaningfulContent]);

  const updateSummary = (summary: string) => {
    setResumeData((prev) => ({ ...prev, summary }));
  };

  const updateName = (name: string) => {
    setResumeData((prev) => ({ ...prev, name }));
  };

  const updateContact = (contact: string) => {
    setResumeData((prev) => ({ ...prev, contact }));
  };

  const updateEducation = (field: keyof Education, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      education: { ...prev.education, [field]: value },
    }));
  };

  const updateExperience = (
    id: string,
    field: keyof Omit<ExperienceEntry, "id">,
    value: string
  ) => {
    setResumeData((prev) => ({
      ...prev,
      experience: prev.experience.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      ),
    }));
  };

  const addExperience = () => {
    setResumeData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { id: createId(), role: "", company: "", duration: "", bullets: "" },
      ],
    }));
  };

  const removeExperience = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      experience: prev.experience.filter((entry) => entry.id !== id),
    }));
  };

  const updateProject = (
    id: string,
    field: keyof Omit<ProjectEntry, "id">,
    value: string | string[]
  ) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      ),
    }));
  };

  const addProject = () => {
    const project = createEmptyProject();
    setResumeData((prev) => ({
      ...prev,
      projects: [...prev.projects, project],
    }));
    setExpandedProjectIds((prev) => [...prev, project.id]);
  };

  const removeProject = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.filter((entry) => entry.id !== id),
    }));
    setExpandedProjectIds((prev) => prev.filter((item) => item !== id));
  };

  const toggleProjectExpansion = (id: string) => {
    setExpandedProjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addProjectTechTag = (id: string, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((entry) =>
        entry.id === id ? { ...entry, techStack: addUniqueTag(entry.techStack, value) } : entry
      ),
    }));
  };

  const removeProjectTechTag = (id: string, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              techStack: entry.techStack.filter((tag) => tag !== value),
            }
          : entry
      ),
    }));
  };

  const addSkill = (category: SkillCategory, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: addUniqueTag(prev.skills[category], value),
      },
    }));
  };

  const removeSkill = (category: SkillCategory, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: prev.skills[category].filter((item) => item !== value),
      },
    }));
  };

  const handleSuggestSkills = async () => {
    setSuggestLoading(true);
    await new Promise((resolve) => {
      window.setTimeout(resolve, 1000);
    });
    setResumeData((prev) => ({
      ...prev,
      skills: {
        technical: SUGGESTED_SKILLS.technical.reduce(
          (acc, skill) => addUniqueTag(acc, skill),
          prev.skills.technical
        ),
        soft: SUGGESTED_SKILLS.soft.reduce((acc, skill) => addUniqueTag(acc, skill), prev.skills.soft),
        tools: SUGGESTED_SKILLS.tools.reduce((acc, skill) => addUniqueTag(acc, skill), prev.skills.tools),
      },
    }));
    setSuggestLoading(false);
  };

  const updateLinks = (field: keyof ResumeLinks, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      links: { ...prev.links, [field]: value },
    }));
  };

  const renderBulletGuidance = (bulletsText: string, keyPrefix: string) => {
    const bulletLines = splitBullets(bulletsText);
    if (bulletLines.length === 0) return null;

    return (
      <div className="kn-bullet-guidance">
        {bulletLines.map((bullet, index) => {
          const lineSuggestions: string[] = [];
          if (!startsWithActionVerb(bullet)) {
            lineSuggestions.push("Start with a strong action verb.");
          }
          if (!hasNumericIndicator(bullet)) {
            lineSuggestions.push("Add measurable impact (numbers).");
          }
          if (lineSuggestions.length === 0) return null;

          return (
            <p key={`${keyPrefix}-${index}`} className="kn-bullet-guidance__item">
              Bullet {index + 1}: {lineSuggestions.join(" ")}
            </p>
          );
        })}
      </div>
    );
  };

  const getExportCompletenessWarning = () => {
    const missingName = resumeData.name.trim() === "";
    const missingCoreExperience = nonEmptyProjects.length === 0 && nonEmptyExperience.length === 0;
    if (missingName || missingCoreExperience) {
      return "Your resume may look incomplete.";
    }
    return "";
  };

  const buildPlainTextResume = () => {
    const lines: string[] = [];
    const pushSection = (title: string, body: string[]) => {
      lines.push(title);
      if (body.length === 0) {
        lines.push("Not provided");
      } else {
        lines.push(...body);
      }
      lines.push("");
    };

    const educationLine = [
      resumeData.education.degree,
      resumeData.education.field ? `in ${resumeData.education.field}` : "",
      resumeData.education.school ? `- ${resumeData.education.school}` : "",
      resumeData.education.graduationYear ? `(${resumeData.education.graduationYear})` : "",
    ]
      .filter(Boolean)
      .join(" ");

    pushSection("Name", resumeData.name.trim() ? [resumeData.name.trim()] : []);
    pushSection("Contact", resumeData.contact.trim() ? [resumeData.contact.trim()] : []);
    pushSection("Summary", resumeData.summary.trim() ? [resumeData.summary.trim()] : []);
    pushSection("Education", educationLine ? [educationLine] : []);

    pushSection(
      "Experience",
      nonEmptyExperience.flatMap((entry) => {
        const title = [entry.role, entry.company].filter(Boolean).join(", ") || "Experience Entry";
        const meta = entry.duration ? [entry.duration] : [];
        const bullets = splitBullets(entry.bullets).map((bullet) => `- ${bullet}`);
        return [title, ...meta, ...bullets, ""].filter(Boolean);
      })
    );

    pushSection(
      "Projects",
      nonEmptyProjects.flatMap((entry) => {
        const title = entry.title || "Project";
        const desc = entry.description ? [entry.description] : [];
        const techStack =
          entry.techStack.length > 0 ? [`Tech Stack: ${entry.techStack.join(", ")}`] : [];
        const links = [entry.liveUrl, entry.githubUrl]
          .map((link) => link.trim())
          .filter(Boolean);
        return [title, ...desc, ...techStack, ...links, ""].filter(Boolean);
      })
    );

    pushSection(
      "Skills",
      (Object.keys(SKILL_CATEGORY_LABELS) as SkillCategory[]).flatMap((category) =>
        resumeData.skills[category].length > 0
          ? [`${SKILL_CATEGORY_LABELS[category]}: ${resumeData.skills[category].join(", ")}`]
          : []
      )
    );

    const links = [resumeData.links.github, resumeData.links.linkedin, resumeData.links.website]
      .map((link) => link.trim())
      .filter(Boolean);
    pushSection("Links", links);

    return lines.join("\n").trim();
  };

  const handlePrintExport = () => {
    setExportWarning(getExportCompletenessWarning());
    window.print();
  };

  const handleCopyAsText = async () => {
    setExportWarning(getExportCompletenessWarning());
    const plainText = buildPlainTextResume();
    try {
      await navigator.clipboard.writeText(plainText);
    } catch {
      const helper = document.createElement("textarea");
      helper.value = plainText;
      helper.setAttribute("readonly", "true");
      helper.style.position = "absolute";
      helper.style.left = "-9999px";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
    }
  };

  const handleNext = () => {
    if (!hasMeaningfulContent) return;
    if (stepIndex === STEPS.length - 1) {
      navigate("/rb/proof");
    } else {
      navigate(STEPS[stepIndex + 1].path);
    }
  };

  return (
    <div className="kn-app">
      <TopBar
        projectName="AI Resume Builder"
        centerText={`Project 3 - Step ${stepNumber} of ${STEPS.length}`}
        status={hasMeaningfulContent ? "shipped" : "in-progress"}
      />

      <ContextHeader
        title={step.title}
        subtitle="Build your resume with live preview and ATS readiness feedback."
      />

      <PageShell
        primary={
          <div className="kn-stack kn-stack--24">
            <Card className="kn-editor-card">
              <div className="kn-stack kn-stack--24">
                <div>
                  <h2 className="kn-heading-secondary">Resume Content</h2>
                  <p className="kn-body">All fields auto-save locally as you type.</p>
                  <div className="kn-template-tabs" role="tablist" aria-label="Builder templates">
                    {(["classic", "modern", "minimal"] as ResumeTemplate[]).map((option) => (
                      <button
                        key={`builder-${option}`}
                        type="button"
                        role="tab"
                        aria-selected={template === option}
                        className={`kn-template-tab ${template === option ? "is-active" : ""}`}
                        onClick={() => setTemplate(option)}
                      >
                        {option[0].toUpperCase() + option.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <section className="kn-stack kn-stack--16">
                  <h3 className="kn-heading-tertiary">Basics</h3>
                  <div className="kn-resume-grid">
                    <Input
                      placeholder="Full Name"
                      value={resumeData.name}
                      onChange={(e) => updateName(e.target.value)}
                    />
                    <Input
                      placeholder="Contact (Email • Phone • Location)"
                      value={resumeData.contact}
                      onChange={(e) => updateContact(e.target.value)}
                    />
                  </div>
                </section>

                <section className="kn-stack kn-stack--16">
                  <label className="kn-label">Summary</label>
                  <TextArea
                    rows={5}
                    placeholder="Write a concise professional summary..."
                    value={resumeData.summary}
                    onChange={(e) => updateSummary(e.target.value)}
                  />
                  <p className="kn-body-small">Word count: {summaryWords}</p>
                </section>

                <section className="kn-stack kn-stack--16">
                  <h3 className="kn-heading-tertiary">Education</h3>
                  <div className="kn-resume-grid">
                    <Input
                      placeholder="School"
                      value={resumeData.education.school}
                      onChange={(e) => updateEducation("school", e.target.value)}
                    />
                    <Input
                      placeholder="Degree"
                      value={resumeData.education.degree}
                      onChange={(e) => updateEducation("degree", e.target.value)}
                    />
                    <Input
                      placeholder="Field of Study"
                      value={resumeData.education.field}
                      onChange={(e) => updateEducation("field", e.target.value)}
                    />
                    <Input
                      placeholder="Graduation Year"
                      value={resumeData.education.graduationYear}
                      onChange={(e) => updateEducation("graduationYear", e.target.value)}
                    />
                  </div>
                </section>

                <section className="kn-stack kn-stack--16">
                  <div className="kn-section-head">
                    <h3 className="kn-heading-tertiary">Experience</h3>
                    <Button type="button" variant="secondary" onClick={addExperience}>
                      Add Experience
                    </Button>
                  </div>
                  {resumeData.experience.map((entry) => (
                    <div key={entry.id} className="kn-entry-card">
                      <div className="kn-resume-grid">
                        <Input
                          placeholder="Role"
                          value={entry.role}
                          onChange={(e) => updateExperience(entry.id, "role", e.target.value)}
                        />
                        <Input
                          placeholder="Company"
                          value={entry.company}
                          onChange={(e) => updateExperience(entry.id, "company", e.target.value)}
                        />
                        <Input
                          placeholder="Duration"
                          value={entry.duration}
                          onChange={(e) => updateExperience(entry.id, "duration", e.target.value)}
                        />
                      </div>
                      <TextArea
                        rows={3}
                        placeholder="Bullets (one per line)"
                        value={entry.bullets}
                        onChange={(e) => updateExperience(entry.id, "bullets", e.target.value)}
                      />
                      {renderBulletGuidance(entry.bullets, `${entry.id}-exp`)}
                      <div className="kn-button-row">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => removeExperience(entry.id)}
                          disabled={resumeData.experience.length === 1}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </section>

                <section className="kn-stack kn-stack--16">
                  <div className="kn-section-head">
                    <h3 className="kn-heading-tertiary">Projects</h3>
                    <Button type="button" variant="secondary" onClick={addProject}>
                      Add Project
                    </Button>
                  </div>
                  {resumeData.projects.map((entry) => (
                    <div key={entry.id} className="kn-entry-card">
                      <div className="kn-accordion-header">
                        <button
                          type="button"
                          className="kn-accordion-trigger"
                          onClick={() => toggleProjectExpansion(entry.id)}
                          aria-expanded={expandedProjectIds.includes(entry.id)}
                        >
                          {entry.title.trim() || "Untitled Project"}
                        </button>
                        <div className="kn-button-row">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => removeProject(entry.id)}
                            disabled={resumeData.projects.length === 1}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                      {expandedProjectIds.includes(entry.id) && (
                        <div className="kn-stack kn-stack--12">
                          <Input
                            placeholder="Project Title"
                            value={entry.title}
                            onChange={(e) => updateProject(entry.id, "title", e.target.value)}
                          />
                          <label className="kn-label">Description</label>
                          <TextArea
                            rows={4}
                            maxLength={200}
                            placeholder="What was built and why it matters..."
                            value={entry.description}
                            onChange={(e) =>
                              updateProject(entry.id, "description", e.target.value)
                            }
                          />
                          <p className="kn-body-small">
                            {entry.description.length}/200 characters
                          </p>
                          <TagInput
                            label="Tech Stack"
                            placeholder="Type a technology and press Enter"
                            tags={entry.techStack}
                            onAdd={(value) => addProjectTechTag(entry.id, value)}
                            onRemove={(value) => removeProjectTechTag(entry.id, value)}
                          />
                          <div className="kn-resume-grid">
                            <Input
                              placeholder="Live URL (optional)"
                              value={entry.liveUrl}
                              onChange={(e) => updateProject(entry.id, "liveUrl", e.target.value)}
                            />
                            <Input
                              placeholder="GitHub URL (optional)"
                              value={entry.githubUrl}
                              onChange={(e) =>
                                updateProject(entry.id, "githubUrl", e.target.value)
                              }
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </section>

                <section className="kn-stack kn-stack--16">
                  <div className="kn-section-head">
                    <h3 className="kn-heading-tertiary">Skills</h3>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleSuggestSkills}
                      disabled={suggestLoading}
                    >
                      {suggestLoading ? "Suggesting..." : "✨ Suggest Skills"}
                    </Button>
                  </div>
                  {(Object.keys(SKILL_CATEGORY_LABELS) as SkillCategory[]).map((category) => (
                    <TagInput
                      key={category}
                      label={`${SKILL_CATEGORY_LABELS[category]} (${resumeData.skills[category].length})`}
                      placeholder="Type a skill and press Enter"
                      tags={resumeData.skills[category]}
                      onAdd={(value) => addSkill(category, value)}
                      onRemove={(value) => removeSkill(category, value)}
                    />
                  ))}
                </section>

                <section className="kn-stack kn-stack--16">
                  <h3 className="kn-heading-tertiary">Links</h3>
                  <div className="kn-resume-grid">
                    <Input
                      placeholder="GitHub URL"
                      value={resumeData.links.github}
                      onChange={(e) => updateLinks("github", e.target.value)}
                    />
                    <Input
                      placeholder="LinkedIn URL"
                      value={resumeData.links.linkedin}
                      onChange={(e) => updateLinks("linkedin", e.target.value)}
                    />
                    <Input
                      placeholder="Portfolio URL"
                      value={resumeData.links.website}
                      onChange={(e) => updateLinks("website", e.target.value)}
                    />
                  </div>
                </section>
              </div>
            </Card>

            <Card className="kn-preview-card">
              <div className="kn-stack kn-stack--16">
                <h2 className="kn-heading-secondary">Live Preview</h2>
                <div className="kn-template-tabs" role="tablist" aria-label="Preview templates">
                  {(["classic", "modern", "minimal"] as ResumeTemplate[]).map((option) => (
                    <button
                      key={`preview-${option}`}
                      type="button"
                      role="tab"
                      aria-selected={template === option}
                      className={`kn-template-tab ${template === option ? "is-active" : ""}`}
                      onClick={() => setTemplate(option)}
                    >
                      {option[0].toUpperCase() + option.slice(1)}
                    </button>
                  ))}
                </div>
                <div className="kn-button-row kn-export-actions">
                  <Button type="button" variant="secondary" onClick={handlePrintExport}>
                    Print / Save as PDF
                  </Button>
                  <Button type="button" onClick={handleCopyAsText}>
                    Copy Resume as Text
                  </Button>
                </div>
                {exportWarning && <p className="kn-export-warning">{exportWarning}</p>}
                <div className={`kn-preview kn-preview--${template}`}>
                  {(resumeData.name.trim() !== "" || resumeData.contact.trim() !== "") && (
                    <section className="kn-preview-section kn-preview-section--identity">
                      {resumeData.name.trim() !== "" && (
                        <h2 className="kn-preview-name">{resumeData.name.trim()}</h2>
                      )}
                      {resumeData.contact.trim() !== "" && (
                        <p className="kn-preview-contact">{resumeData.contact.trim()}</p>
                      )}
                    </section>
                  )}

                  {resumeData.summary.trim() !== "" && (
                    <section className="kn-preview-section">
                      <h3>Summary</h3>
                      <p>{resumeData.summary}</p>
                    </section>
                  )}

                  {hasEntryContent([
                    resumeData.education.school,
                    resumeData.education.degree,
                    resumeData.education.field,
                    resumeData.education.graduationYear,
                  ]) && (
                    <section className="kn-preview-section">
                      <h3>Education</h3>
                      <p>
                        {resumeData.education.degree && <span>{resumeData.education.degree}</span>}
                        {resumeData.education.field && (
                          <span>
                            {resumeData.education.degree ? " in " : ""}
                            {resumeData.education.field}
                          </span>
                        )}
                        {(resumeData.education.degree || resumeData.education.field) &&
                        resumeData.education.school
                          ? <span> - </span>
                          : null}
                        {resumeData.education.school && <span>{resumeData.education.school}</span>}
                        {resumeData.education.graduationYear && (
                          <span> ({resumeData.education.graduationYear})</span>
                        )}
                      </p>
                    </section>
                  )}

                  {nonEmptyExperience.length > 0 && (
                    <section className="kn-preview-section">
                      <h3>Experience</h3>
                      {nonEmptyExperience.map((entry) => (
                        <article key={entry.id} className="kn-preview-item">
                          <h4>
                            {entry.role || "Role"}
                            {entry.company ? `, ${entry.company}` : ""}
                          </h4>
                          {entry.duration && <p className="kn-preview-meta">{entry.duration}</p>}
                          {splitBullets(entry.bullets).length > 0 && (
                            <ul>
                              {splitBullets(entry.bullets).map((bullet, idx) => (
                                <li key={`${entry.id}-exp-${idx}`}>{bullet}</li>
                              ))}
                            </ul>
                          )}
                        </article>
                      ))}
                    </section>
                  )}

                  {nonEmptyProjects.length > 0 && (
                    <section className="kn-preview-section">
                      <h3>Projects</h3>
                      <div className="kn-preview-project-grid">
                        {nonEmptyProjects.map((entry) => (
                          <article key={entry.id} className="kn-preview-project-card">
                            <h4>{entry.title || "Project"}</h4>
                            {entry.description && <p>{entry.description}</p>}
                            {entry.techStack.length > 0 && (
                              <div className="kn-preview-pill-wrap">
                                {entry.techStack.map((tag) => (
                                  <span key={`${entry.id}-${tag}`} className="kn-preview-pill">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            {(entry.liveUrl.trim() !== "" || entry.githubUrl.trim() !== "") && (
                              <div className="kn-preview-link-row">
                                {entry.liveUrl.trim() !== "" && (
                                  <a
                                    className="kn-preview-link"
                                    href={entry.liveUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    <LinkIcon />
                                    Live
                                  </a>
                                )}
                                {entry.githubUrl.trim() !== "" && (
                                  <a
                                    className="kn-preview-link"
                                    href={entry.githubUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    <LinkIcon />
                                    GitHub
                                  </a>
                                )}
                              </div>
                            )}
                          </article>
                        ))}
                      </div>
                    </section>
                  )}

                  {allSkillItems.length > 0 && (
                    <section className="kn-preview-section">
                      <h3>Skills</h3>
                      <div className="kn-preview-skills-group">
                        {(Object.keys(SKILL_CATEGORY_LABELS) as SkillCategory[]).map((category) =>
                          resumeData.skills[category].length > 0 ? (
                            <div key={category} className="kn-preview-skill-category">
                              <p className="kn-preview-skill-label">{SKILL_CATEGORY_LABELS[category]}</p>
                              <div className="kn-preview-pill-wrap">
                                {resumeData.skills[category].map((skill) => (
                                  <span
                                    key={`${category}-${skill}`}
                                    className="kn-preview-pill kn-preview-pill--skill"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ) : null
                        )}
                      </div>
                    </section>
                  )}

                  {(resumeData.links.github.trim() !== "" ||
                    resumeData.links.linkedin.trim() !== "" ||
                    resumeData.links.website.trim() !== "") && (
                    <section className="kn-preview-section">
                      <h3>Links</h3>
                      <ul>
                        {resumeData.links.github.trim() !== "" && (
                          <li>{resumeData.links.github}</li>
                        )}
                        {resumeData.links.linkedin.trim() !== "" && (
                          <li>{resumeData.links.linkedin}</li>
                        )}
                        {resumeData.links.website.trim() !== "" && (
                          <li>{resumeData.links.website}</li>
                        )}
                      </ul>
                    </section>
                  )}
                </div>
              </div>
            </Card>

            <div style={{ display: "flex", justifyContent: "flex-end" }} className="kn-next-row">
              <Button onClick={handleNext} disabled={!hasMeaningfulContent}>
                {stepIndex === STEPS.length - 1 ? "Go to Proof Page" : "Next Step"}
              </Button>
            </div>
          </div>
        }
        secondary={
          <Card>
            <div className="kn-stack kn-stack--24">
              <section className="kn-stack kn-stack--16">
                <h3 className="kn-heading-tertiary">ATS Readiness Score</h3>
                <div className="kn-score-meter" aria-label="ATS Readiness Score">
                  <div className="kn-score-meter__fill" style={{ width: `${atsScore}%` }} />
                </div>
                <div className="kn-score-value">{atsScore}/100</div>
              </section>

              <section className="kn-stack kn-stack--16">
                <h3 className="kn-heading-tertiary">Top 3 Improvements</h3>
                {topImprovements.length > 0 ? (
                  <ul className="kn-suggestion-list">
                    {topImprovements.map((item, index) => (
                      <li key={`${item}-${index}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="kn-body-small">No high-priority improvements detected.</p>
                )}
              </section>

              <section className="kn-stack kn-stack--16">
                <h3 className="kn-heading-tertiary">Suggestions</h3>
                {suggestions.length > 0 ? (
                  <ul className="kn-suggestion-list">
                    {suggestions.map((item, index) => (
                      <li key={`${item}-${index}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="kn-body-small">
                    Strong baseline. Keep refining wording and impact metrics.
                  </p>
                )}
              </section>
            </div>
          </Card>
        }
      />

      <ProofFooter proof={proof} onChange={setProof} />
    </div>
  );
};
