import {
  builderPresetEdges,
  builderPresetNodes,
  recentWorkflows,
  workflowTemplates,
} from "@/data/mock-data";
import type {
  ExecutionTraceStage,
  ReviewQueueItemRecord,
  RubricCriterion,
  WorkflowAsset,
  WorkflowRunRecord,
  WorkflowTemplateRecord,
  WorkflowVersionSnapshot,
} from "@/types/phase2";

const stageTimestamp = (offsetMinutes: number) =>
  new Date(Date.now() - offsetMinutes * 60_000).toISOString();

export const flagshipRubric: RubricCriterion[] = [
  {
    id: "concept-accuracy",
    title: "Concept accuracy",
    description: "Checks whether the answer explains the process correctly and without scientific errors.",
    maxScore: 3,
    weight: 0.3,
    expectedSignals: ["sunlight", "carbon dioxide", "water", "oxygen release"],
  },
  {
    id: "scientific-terminology",
    title: "Scientific terminology",
    description: "Rewards accurate use of biological terminology expected in the answer key.",
    maxScore: 2,
    weight: 0.2,
    expectedSignals: ["chlorophyll", "glucose", "photosynthesis"],
  },
  {
    id: "completeness",
    title: "Completeness",
    description: "Verifies the balanced equation, glucose formation, and end-to-end process coverage.",
    maxScore: 3,
    weight: 0.3,
    expectedSignals: ["balanced equation", "glucose formation", "inputs and outputs"],
  },
  {
    id: "clarity",
    title: "Clarity and structure",
    description: "Rewards a clear and reviewer-friendly explanation structure.",
    maxScore: 2,
    weight: 0.2,
    expectedSignals: ["definition first", "ordered explanation", "clear sentence structure"],
  },
];

export const flagshipRules = [
  "Do not award full marks if the balanced equation is missing.",
  "Flag for review if OCR confidence appears low or handwriting causes material ambiguity.",
  "Prefer concise feedback grounded in rubric evidence, not generic tutoring advice.",
  "Send to HITL review if confidence drops below 0.82 or if rules conflict with rubric scoring.",
];

export const flagshipExpectedAnswer =
  "Photosynthesis is the process by which chlorophyll-containing plants use sunlight to convert carbon dioxide and water into glucose, releasing oxygen. Balanced equation: 6CO2 + 6H2O -> C6H12O6 + 6O2.";

export const workbenchAssets: WorkflowAsset[] = [
  {
    id: "asset-bio-s2",
    name: "biology-answer-sheet-s2.pdf",
    kind: "pdf",
    sizeLabel: "3.2 MB",
    uploadedAt: "8 minutes ago",
    pageCount: 4,
    preview: "Semester 2 biology short-answer script with mixed handwriting quality and teacher annotations.",
  },
  {
    id: "asset-bio-text",
    name: "photosynthesis-sample-answer.txt",
    kind: "text",
    sizeLabel: "1 KB",
    uploadedAt: "42 minutes ago",
    preview: "Typed answer used to test rubric coverage, explanation quality, and expected-answer alignment.",
  },
  {
    id: "asset-docx",
    name: "teacher-marking-notes.docx",
    kind: "docx",
    sizeLabel: "128 KB",
    uploadedAt: "Yesterday",
    preview: "Teacher notes covering score caps, required terminology, moderation policy, and reviewer escalation rules.",
  },
];

export const phase2Templates: WorkflowTemplateRecord[] = workflowTemplates.map((template, index) => ({
  id: template.id,
  name: template.name,
  category: template.category,
  description: template.description,
  version: index === 0 ? "v2.4" : "v1.9",
  versionCount: index === 0 ? 7 : 4,
  audience: template.audience,
  tags: template.nodes,
  highlights: [
    template.metric,
    "Grounded output contract",
    index === 0 ? "HITL-ready evaluator handoff" : "Operational review surfaces",
  ],
  latestChangeNote:
    index === 0
      ? "Added evidence anchors, confidence factors, and reviewer checklist output."
      : "Refined version notes and saved-template affordances for operators.",
}));

export const paperEvaluationVersions: WorkflowVersionSnapshot[] = [
  {
    id: "ver-24",
    label: "v2.4",
    createdAt: "2026-03-15T11:10:00.000Z",
    author: "Assessment Ops",
    note: "Improved output specificity, grounded confidence factors, and reviewer checklist generation.",
    deltaSummary: [
      "Added evidence-anchor aware evaluation output.",
      "Introduced clearer confidence factors and review signals.",
      "Improved review-ready decision packaging.",
    ],
    status: "live",
    snapshot: {
      nodes: builderPresetNodes,
      edges: builderPresetEdges,
    },
  },
  {
    id: "ver-23",
    label: "v2.3",
    createdAt: "2026-03-15T08:20:00.000Z",
    author: "Assessment Ops",
    note: "Added HITL review routing, stronger rubric phrasing, and run trace labels.",
    deltaSummary: [
      "Added review-routing logic.",
      "Improved rubric wording for completeness checks.",
      "Polished trace labels and stage summaries.",
    ],
    status: "draft",
    snapshot: {
      nodes: builderPresetNodes,
      edges: builderPresetEdges,
    },
  },
  {
    id: "ver-22",
    label: "v2.2",
    createdAt: "2026-03-12T11:15:00.000Z",
    author: "Assessment Ops",
    note: "Adjusted terminology weights and tightened rule cap language.",
    deltaSummary: [
      "Raised terminology weighting sensitivity.",
      "Tightened the balanced-equation cap rule.",
    ],
    status: "archived",
    snapshot: {
      nodes: builderPresetNodes.map((node) =>
        node.id === "rules-1"
          ? {
              ...node,
              data: {
                ...node.data,
                config: {
                  ...node.data.config,
                  ruleText:
                    "Do not award above 8/10 if the response omits the balanced equation or glucose formation.",
                },
              },
            }
          : node,
      ),
      edges: builderPresetEdges,
    },
  },
];

function createRunRecord(
  run: Partial<WorkflowRunRecord> &
    Pick<WorkflowRunRecord, "id" | "result" | "trace" | "asset" | "inputText">,
): WorkflowRunRecord {
  return {
    workflowId: "wf-paper-eval",
    workflowName: "Paper Evaluation AI",
    workflowVersion: "v2.4",
    status: run.result.needsHumanReview ? "needs_review" : "completed",
    reviewStatus: run.result.needsHumanReview ? "pending" : "approved",
    createdAt: stageTimestamp(18),
    durationMs: 68_000,
    confidenceScore: run.result.confidence.score,
    source: "fallback",
    ...run,
  };
}

const baseTrace: ExecutionTraceStage[] = [
  {
    id: "input",
    label: "Input received",
    status: "completed",
    summary: "Submission accepted into the evaluation runtime with workflow version v2.4.",
    outputTitle: "Asset registration",
    outputPreview: "biology-answer-sheet-s2.pdf attached with 4 pages and teacher notes context.",
    startedAt: stageTimestamp(18),
    completedAt: stageTimestamp(18),
    durationMs: 2_400,
    warnings: [],
  },
  {
    id: "ocr",
    label: "Extracted text",
    status: "completed",
    summary: "OCR normalized handwriting, reconstructed reading order, and preserved answer segmentation.",
    outputTitle: "Recovered answer text",
    outputPreview: "132 words recovered across 4 answer regions with one low-confidence line flagged for operator visibility.",
    startedAt: stageTimestamp(18),
    completedAt: stageTimestamp(17),
    durationMs: 14_200,
    warnings: ["One margin annotation was ambiguous, but it did not materially change the final score."],
  },
  {
    id: "nlp",
    label: "Structured content",
    status: "completed",
    summary: "The answer was segmented into claims, process steps, and missing curriculum concepts.",
    outputTitle: "Concept map",
    outputPreview: "Matched sunlight, carbon dioxide, water, and oxygen release. Missing explicit glucose formation and balanced equation.",
    startedAt: stageTimestamp(17),
    completedAt: stageTimestamp(17),
    durationMs: 11_300,
    warnings: [],
  },
  {
    id: "rules",
    label: "Rules applied",
    status: "warning",
    summary: "The balanced-equation rule capped the attainable top score below full marks.",
    outputTitle: "Policy decision",
    outputPreview: "Balanced-equation rule triggered. Human review policy remained optional because other evidence stayed stable.",
    startedAt: stageTimestamp(17),
    completedAt: stageTimestamp(17),
    durationMs: 4_700,
    warnings: ["Balanced equation missing."],
  },
  {
    id: "rubric",
    label: "Rubric scoring",
    status: "completed",
    summary: "Criterion-level scoring finished using weighted evaluation rules and matched evidence anchors.",
    outputTitle: "Rubric calculation",
    outputPreview: "6.5/10 total with strongest performance in concept accuracy and the largest deductions in completeness.",
    startedAt: stageTimestamp(17),
    completedAt: stageTimestamp(16),
    durationMs: 7_500,
    warnings: [],
  },
  {
    id: "llm",
    label: "AI evaluation",
    status: "completed",
    summary: "Evaluator summary drafted with rubric-grounded rationale and reviewer-ready notes.",
    outputTitle: "Evaluator summary",
    outputPreview: "Feedback references extracted text, missing concepts, and rule impact rather than generic tutoring language.",
    startedAt: stageTimestamp(16),
    completedAt: stageTimestamp(16),
    durationMs: 18_100,
    warnings: [],
  },
  {
    id: "output",
    label: "Final output",
    status: "completed",
    summary: "Structured result package assembled for reviewer or student export.",
    outputTitle: "Run package",
    outputPreview: "Scorecard, confidence factors, evidence anchors, review posture, and trace are locked to the run.",
    startedAt: stageTimestamp(16),
    completedAt: stageTimestamp(16),
    durationMs: 3_600,
    warnings: [],
  },
];

export const seedRuns: WorkflowRunRecord[] = [
  createRunRecord({
    id: "RUN-2408",
    createdAt: stageTimestamp(16),
    durationMs: 61_800,
    inputText:
      "Photosynthesis is how green plants make food using sunlight. Chlorophyll helps absorb sunlight and oxygen comes out. Carbon dioxide and water are used.",
    asset: workbenchAssets[0],
    result: {
      runId: "RUN-2408",
      workflowId: "wf-paper-eval",
      workflowVersion: "v2.4",
      inputSummary: "Scanned biology answer sheet for a photosynthesis short-answer question.",
      extractedText:
        "Photosynthesis is how green plants make food using sunlight. Chlorophyll helps absorb sunlight and oxygen comes out. Carbon dioxide and water are used.",
      expectedAnswerSummary:
        "A strong answer defines photosynthesis, names chlorophyll, states that glucose is produced, and includes the balanced equation.",
      structuredAnswers: [
        {
          section: "Recovered answer",
          summary:
            "The student explains the process at a high level and names core inputs, but does not provide the equation or explain glucose formation.",
          evidence: [
            "green plants make food using sunlight",
            "chlorophyll helps absorb sunlight",
            "oxygen comes out",
            "carbon dioxide and water are used",
          ],
        },
      ],
      appliedRules: [
        {
          id: "rule-equation",
          rule: flagshipRules[0],
          outcome: "applied",
          impact:
            "The balanced-equation rule reduced the attainable top score because the extracted answer never stated the equation.",
        },
        {
          id: "rule-review",
          rule: flagshipRules[3],
          outcome: "clear",
          impact: "Confidence stayed above the review threshold, so manual review is optional rather than mandatory.",
        },
      ],
      evidenceAnchors: [
        {
          id: "evidence-01",
          label: "Definition phrasing",
          sourceText: "Photosynthesis is how green plants make food using sunlight.",
          stageId: "ocr",
        },
        {
          id: "evidence-02",
          label: "Chlorophyll mention",
          sourceText: "Chlorophyll helps absorb sunlight.",
          stageId: "ocr",
        },
        {
          id: "evidence-03",
          label: "Output mention",
          sourceText: "oxygen comes out.",
          stageId: "ocr",
        },
      ],
      rubric: {
        maxMarks: 10,
        criteria: flagshipRubric,
      },
      scoring: {
        overallScore: 6.5,
        maxMarks: 10,
        criterionScores: [
          {
            criterionId: "concept-accuracy",
            title: "Concept accuracy",
            score: 2.4,
            maxScore: 3,
            rationale:
              "The core biological process is explained correctly and the main inputs are present, but the answer stays high-level rather than fully precise.",
            matchedEvidence: [
              "Photosynthesis is how green plants make food using sunlight.",
              "carbon dioxide and water are used.",
            ],
            missingEvidence: [],
            reasoningSteps: [
              "Confirmed that the answer defines the process rather than listing unrelated facts.",
              "Verified that sunlight, carbon dioxide, and water are all present in the extracted response.",
              "Retained a small deduction because the process is not described with full scientific precision.",
            ],
          },
          {
            criterionId: "scientific-terminology",
            title: "Scientific terminology",
            score: 1.2,
            maxScore: 2,
            rationale:
              "Chlorophyll is used correctly, but the answer never names glucose and does not use the stronger biological phrasing expected in the rubric.",
            matchedEvidence: ["Chlorophyll helps absorb sunlight."],
            missingEvidence: ["glucose"],
            reasoningSteps: [
              "Checked for high-value biological terminology in the extracted answer.",
              "Accepted chlorophyll as direct evidence for terminology coverage.",
              "Reduced the score because glucose was not mentioned explicitly.",
            ],
          },
          {
            criterionId: "completeness",
            title: "Completeness",
            score: 1.5,
            maxScore: 3,
            rationale:
              "The answer includes the process inputs and one output, but it omits both glucose formation and the balanced equation, which are major completeness requirements.",
            matchedEvidence: ["carbon dioxide and water are used.", "oxygen comes out."],
            missingEvidence: ["balanced equation", "glucose formation"],
            reasoningSteps: [
              "Checked whether the answer covered inputs, process, outputs, and the balanced equation.",
              "Accepted the inputs and oxygen output as partial completeness evidence.",
              "Applied a stronger deduction because the answer omitted the balanced equation and glucose formation.",
            ],
          },
          {
            criterionId: "clarity",
            title: "Clarity and structure",
            score: 1.4,
            maxScore: 2,
            rationale:
              "The response is readable and understandable, but it would be easier to grade if it followed a definition-equation-output structure.",
            matchedEvidence: ["Photosynthesis is how green plants make food using sunlight."],
            missingEvidence: ["ordered explanation"],
            reasoningSteps: [
              "Assessed whether a reviewer can follow the answer quickly.",
              "Gave credit for readability and a clear first sentence.",
              "Retained a deduction because the response is not organized in the expected sequence.",
            ],
          },
        ],
      },
      feedback: {
        strengths: [
          "The answer identifies sunlight, carbon dioxide, and water as core parts of the process.",
          "It correctly notes that chlorophyll is involved and that oxygen is released.",
        ],
        weaknesses: [
          "The answer never explains that glucose is the food produced during photosynthesis.",
          "The balanced chemical equation is missing, which prevents a top-band completeness score.",
        ],
        missingConcepts: ["glucose formation", "balanced equation", "ordered explanation"],
        ruleViolations: ["The balanced-equation rule prevented a full-mark result."],
        improvementSuggestions: [
          "Add the balanced equation immediately after the definition.",
          "State explicitly that glucose is produced and is the plant's food.",
          "Use a three-step structure: definition, equation, outputs.",
        ],
        improvementPlan: [
          {
            step: "Memorize and reproduce the balanced equation accurately.",
            whyItMatters: "This is a high-weight completeness signal and directly affects the attainable score.",
          },
          {
            step: "Mention glucose as the produced food when describing the outcome.",
            whyItMatters: "This improves both completeness and scientific terminology.",
          },
        ],
        teacherFacingNotes: [
          "The response demonstrates genuine conceptual understanding, so the score should not fall below the mid band.",
          "The main losses are consistent with the rubric rather than OCR quality.",
        ],
      },
      finalSummary:
        "The answer demonstrates a sound high-level understanding of photosynthesis, but it misses two high-weight rubric requirements: the balanced equation and explicit glucose formation. A 6.5/10 result is justified and stable.",
      evaluatorSummary:
        "Award 6.5/10. The student explains the process correctly in broad terms, but the missing balanced equation and missing glucose detail materially reduce completeness and terminology marks.",
      confidence: {
        score: 0.88,
        label: "medium",
        rationale: "The run is broadly stable, with a few caveats that should remain visible to reviewers.",
        factors: [
          {
            factor: "rubric_coverage",
            effect: "positive",
            detail: "Most core process signals were present in the extracted answer.",
          },
          {
            factor: "high_weight_gaps",
            effect: "negative",
            detail: "Completeness still has two missing high-value rubric anchors.",
          },
        ],
      },
      reviewSignals: [
        {
          id: "signal-rule-impact",
          label: "Rule impact",
          severity: "warning",
          reason: "The balanced-equation rule materially changed the attainable score.",
        },
      ],
      reviewRecommendation: "Auto-release is acceptable, but moderation can spot-check this run if needed.",
      reviewReadyDecision: {
        proposedAction: "approve",
        reviewerChecklist: [
          "Confirm that the balanced equation is not present anywhere else in the script.",
          "Verify that the student-facing feedback is concise and educational.",
        ],
      },
      needsHumanReview: false,
      reviewReason: null,
      timestamps: {
        startedAt: stageTimestamp(18),
        completedAt: stageTimestamp(16),
      },
    },
    trace: baseTrace,
  }),
  createRunRecord({
    id: "RUN-2404",
    createdAt: stageTimestamp(82),
    durationMs: 79_300,
    inputText:
      "Plants use sunlight and chlorophyll. Water and carbon dioxide are taken in. It creates energy and oxygen.",
    asset: {
      ...workbenchAssets[0],
      id: "asset-low-confidence",
      name: "biology-answer-sheet-low-confidence.pdf",
      uploadedAt: "1 hour ago",
      preview: "Low-contrast scan with crossed-out answer lines and inconsistent handwriting.",
    },
    result: {
      runId: "RUN-2404",
      workflowId: "wf-paper-eval",
      workflowVersion: "v2.4",
      inputSummary: "Low-confidence scan for the same photosynthesis rubric with visible extraction ambiguity.",
      extractedText:
        "Plants use sunlight and chlorophyll. Water and carbon dioxide are taken in. It creates energy and oxygen.",
      expectedAnswerSummary:
        "A release-ready answer should define photosynthesis precisely, mention glucose, and include the balanced equation.",
      structuredAnswers: [
        {
          section: "Recovered answer",
          summary:
            "The answer is directionally correct but short, partially ambiguous, and missing several rubric anchors.",
          evidence: ["sunlight and chlorophyll", "water and carbon dioxide", "oxygen"],
        },
      ],
      appliedRules: [
        {
          id: "rule-equation",
          rule: flagshipRules[0],
          outcome: "applied",
          impact: "Maximum score was reduced because the balanced equation is absent from the recovered answer.",
        },
        {
          id: "rule-review",
          rule: flagshipRules[1],
          outcome: "warning",
          impact: "The run was escalated because OCR ambiguity may have hidden additional evidence near the end of the answer.",
        },
      ],
      evidenceAnchors: [
        {
          id: "evidence-04",
          label: "Input mention",
          sourceText: "Water and carbon dioxide are taken in.",
          stageId: "ocr",
        },
        {
          id: "evidence-05",
          label: "Output mention",
          sourceText: "It creates energy and oxygen.",
          stageId: "ocr",
        },
      ],
      rubric: {
        maxMarks: 10,
        criteria: flagshipRubric,
      },
      scoring: {
        overallScore: 5.2,
        maxMarks: 10,
        criterionScores: [
          {
            criterionId: "concept-accuracy",
            title: "Concept accuracy",
            score: 2.0,
            maxScore: 3,
            rationale:
              "The process direction is mostly correct, but the phrase 'creates energy' is scientifically loose compared with the expected answer.",
            matchedEvidence: ["Plants use sunlight and chlorophyll.", "Water and carbon dioxide are taken in."],
            missingEvidence: ["precise process definition"],
            reasoningSteps: [
              "Confirmed that the answer stays on the expected topic.",
              "Accepted sunlight, chlorophyll, carbon dioxide, and water as partial concept evidence.",
              "Reduced the score because the wording is imprecise and the full process definition is missing.",
            ],
          },
          {
            criterionId: "scientific-terminology",
            title: "Scientific terminology",
            score: 0.9,
            maxScore: 2,
            rationale:
              "Chlorophyll is present, but glucose is missing and the phrase 'creates energy' is weaker than the expected scientific language.",
            matchedEvidence: ["sunlight and chlorophyll"],
            missingEvidence: ["glucose", "photosynthesis"],
            reasoningSteps: [
              "Checked whether the response used the expected scientific terms from the rubric.",
              "Accepted chlorophyll as partial terminology coverage.",
              "Reduced the score because glucose and stronger biological phrasing were absent.",
            ],
          },
          {
            criterionId: "completeness",
            title: "Completeness",
            score: 1.1,
            maxScore: 3,
            rationale:
              "The answer captures some inputs and outputs, but it does not include the balanced equation or explain glucose formation. OCR ambiguity also makes the end of the answer less reliable.",
            matchedEvidence: ["Water and carbon dioxide are taken in.", "oxygen."],
            missingEvidence: ["balanced equation", "glucose formation"],
            reasoningSteps: [
              "Looked for the balanced equation, glucose formation, and end-to-end process coverage.",
              "Accepted inputs and oxygen as partial completeness signals.",
              "Applied a larger deduction because the highest-value completeness requirements were absent and OCR was uncertain.",
            ],
          },
          {
            criterionId: "clarity",
            title: "Clarity and structure",
            score: 1.2,
            maxScore: 2,
            rationale:
              "The answer is readable, but it is very short and not organized in a structure that supports confident automated release.",
            matchedEvidence: ["Plants use sunlight and chlorophyll."],
            missingEvidence: ["ordered explanation", "definition first"],
            reasoningSteps: [
              "Assessed whether the answer could be reviewed quickly and confidently.",
              "Gave partial credit for readability.",
              "Reduced the score because the response is too short and poorly structured for a stronger clarity band.",
            ],
          },
        ],
      },
      feedback: {
        strengths: [
          "The answer names several important ingredients of photosynthesis.",
          "It still recognizes oxygen as an output, which supports partial concept credit.",
        ],
        weaknesses: [
          "The phrase 'creates energy' is too imprecise compared with the expected biological language.",
          "The answer is too brief and ambiguous to satisfy the completeness criteria confidently.",
        ],
        missingConcepts: ["balanced equation", "glucose formation", "precise process definition"],
        ruleViolations: [
          "Low OCR certainty triggered review routing.",
          "The balanced-equation rule prevented a higher final score.",
        ],
        improvementSuggestions: [
          "Write a clear definition before listing the inputs and outputs.",
          "Add the balanced equation exactly as taught.",
          "Use glucose instead of 'energy' to describe the produced food.",
        ],
        improvementPlan: [
          {
            step: "Rewrite the answer using definition, equation, and outputs as separate lines.",
            whyItMatters: "This improves both clarity and completeness at the same time.",
          },
          {
            step: "Use precise scientific terminology such as glucose and photosynthesis.",
            whyItMatters: "Terminology marks are currently limited by vague wording.",
          },
        ],
        teacherFacingNotes: [
          "A reviewer should verify whether OCR missed any handwritten equation fragment.",
          "The current score is plausible, but the extraction ambiguity makes auto-release risky.",
        ],
      },
      finalSummary:
        "The answer is plausible but under-specified, and the scan quality leaves enough ambiguity that automated release would be risky. The result should move to human review.",
      evaluatorSummary:
        "Provisionally assign 5.2/10. The student shows partial understanding, but the missing equation, missing glucose detail, and OCR ambiguity justify moderation before release.",
      confidence: {
        score: 0.74,
        label: "needs_review",
        rationale: "The run still carries enough ambiguity and missing evidence that a reviewer should confirm the result.",
        factors: [
          {
            factor: "extraction_ambiguity",
            effect: "negative",
            detail: "Low-contrast handwriting reduced confidence in the recovered final line.",
          },
          {
            factor: "high_weight_gaps",
            effect: "negative",
            detail: "Completeness and terminology both remain under-supported by the extracted answer.",
          },
        ],
      },
      reviewSignals: [
        {
          id: "signal-ocr-ambiguity",
          label: "Extraction ambiguity",
          severity: "warning",
          reason: "OCR ambiguity affects whether the balanced equation was present.",
        },
        {
          id: "signal-confidence-threshold",
          label: "Confidence threshold",
          severity: "critical",
          reason: "The confidence score fell below the configured release threshold for this workflow.",
        },
        {
          id: "signal-rubric-gaps",
          label: "Rubric evidence gap",
          severity: "critical",
          reason:
            "Completeness score is below threshold while concept accuracy remained partially intact, suggesting the result still needs reviewer confirmation.",
        },
      ],
      reviewRecommendation: "Send this run to the HITL queue before the result is released.",
      reviewReadyDecision: {
        proposedAction: "revise",
        reviewerChecklist: [
          "Compare the extracted text against the original scan around the final answer line.",
          "Confirm whether any part of the balanced equation was missed by OCR.",
          "Revise the score only if the original script contains additional evidence.",
        ],
      },
      needsHumanReview: true,
      reviewReason: "OCR ambiguity affects whether the balanced equation was present.",
      timestamps: {
        startedAt: stageTimestamp(84),
        completedAt: stageTimestamp(82),
      },
    },
    trace: baseTrace.map((stage) =>
      stage.id === "ocr"
        ? {
            ...stage,
            status: "warning",
            outputPreview: "Recovered 96 words with 3 ambiguous phrases and one unreadable margin line.",
            warnings: ["Handwriting overlap around the final sentence.", "Equation region confidence dropped below 0.8."],
          }
        : stage.id === "output"
          ? {
              ...stage,
              status: "warning",
              outputPreview: "Review package created with critical review signals and manual decision required.",
              warnings: ["Auto-release blocked by review policy."],
            }
          : stage,
    ),
  }),
];

export const seedReviewQueue: ReviewQueueItemRecord[] = seedRuns
  .filter((run) => run.result.needsHumanReview)
  .map((run, index) => ({
    id: `REV-${410 + index}`,
    runId: run.id,
    workflowName: run.workflowName,
    workflowVersion: run.workflowVersion,
    studentLabel: index === 0 ? "A. Krishnan" : "Moderation batch item",
    submittedAt: run.createdAt,
    priority: run.confidenceScore < 0.78 ? "high" : "medium",
    confidenceScore: run.confidenceScore,
    scoreLabel: `${run.result.scoring.overallScore}/${run.result.scoring.maxMarks}`,
    reason: run.result.reviewReason ?? "Manual review requested.",
    extractedPreview: run.result.extractedText,
    flagCategory: "low_confidence",
    recommendedAction: run.result.reviewReadyDecision.proposedAction,
    lastUpdatedAt: run.createdAt,
    status: "pending",
  }));

export const followUpPromptSuggestions = [
  "Why was this answer given 6.5/10?",
  "Show the rubric breakdown.",
  "Which concepts were missing?",
  "How can the student improve?",
  "Compare this with the expected answer.",
  "Should this run go to human review?",
];

export const savedWorkflowOptions = recentWorkflows.map((workflow, index) => ({
  id: workflow.id,
  name: workflow.name,
  summary: workflow.description,
  version: index === 0 ? "v2.4" : "v1.9",
  lastRunAt: index === 0 ? "8 minutes ago" : workflow.updatedAt,
  reviewPolicy:
    index === 0
      ? "Escalate below 0.82 confidence, on OCR ambiguity, or when high-weight rubric evidence remains incomplete."
      : "Queue only when policy and extraction disagree.",
}));
