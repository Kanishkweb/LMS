const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function formatVttTimestamp(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const hrs = String(Math.floor(sec / 3600)).padStart(2, "0");
  const mins = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const secs = String(sec % 60).padStart(2, "0");
  return `${hrs}:${mins}:${secs}.000`;
}

export function formatReadableTime(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(sec / 60)).padStart(2, "0");
  const secs = String(sec % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export function buildVttFromTranscript(transcript = []) {
  const lines = ["WEBVTT", ""];
  transcript.forEach((seg, idx) => {
    lines.push(String(idx + 1));
    lines.push(
      `${formatVttTimestamp(seg.startSeconds)} --> ${formatVttTimestamp(
        seg.endSeconds
      )}`
    );
    lines.push(seg.text);
    lines.push("");
  });
  return lines.join("\n");
}

async function callGeminiJSON(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.35,
          },
        }),
      }
    );

    if (!response.ok) return null;
    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

export async function runUploadPipeline({
  courseTitle = "Course",
  courseCategory = "Technology",
  lectureTitle = "Lesson",
  lectureDescription = "",
  durationSeconds = 360,
}) {
  const total = Math.max(120, Math.round(durationSeconds || 360));
  const step = Math.floor(total / 4);

  const prompt = `You are an instructional designer generating structured learning assets for a video lecture.
Course: ${courseTitle} (${courseCategory})
Lecture Title: ${lectureTitle}
Description: ${lectureDescription}
Estimated Duration Seconds: ${total}

Return strict JSON with keys:
- "chapters": array of 4 objects { "timeSeconds": number, "title": string }
- "transcript": array of 5 objects { "startSeconds": number, "endSeconds": number, "text": string }
- "notesMarkdown": concise markdown study notes with headings, bullet takeaways, and common pitfalls
- "quiz": array of 4 objects { "question": string, "options": [4 strings], "correctIndex": number (0-3), "concept": string, "explanation": string }
- "flashcards": array of 3 objects { "front": string, "back": string }`;

  const aiResult = await callGeminiJSON(prompt);

  if (
    aiResult &&
    Array.isArray(aiResult.chapters) &&
    Array.isArray(aiResult.transcript) &&
    Array.isArray(aiResult.quiz)
  ) {
    return {
      chapters: aiResult.chapters,
      transcript: aiResult.transcript,
      subtitlesVtt: buildVttFromTranscript(aiResult.transcript),
      notesMarkdown: aiResult.notesMarkdown || `# ${lectureTitle}\n\n${lectureDescription}`,
      quiz: aiResult.quiz,
      flashcards: aiResult.flashcards || [],
      aiPowered: true,
    };
  }

  // Deterministic curriculum synthesis fallback when GEMINI_API_KEY is not configured
  const topicSummary = lectureDescription || `core workflows and architecture of ${lectureTitle}`;
  const chapters = [
    { timeSeconds: 0, title: `Introduction to ${lectureTitle}` },
    { timeSeconds: step, title: "Core Mental Model & Setup" },
    { timeSeconds: step * 2, title: "Hands-On Implementation" },
    { timeSeconds: step * 3, title: "Edge Cases & Best Practices" },
  ];

  const transcript = [
    {
      startSeconds: 0,
      endSeconds: Math.floor(total * 0.2),
      text: `Welcome to ${lectureTitle} in ${courseTitle}. In this module we break down ${topicSummary}.`,
    },
    {
      startSeconds: Math.floor(total * 0.2),
      endSeconds: Math.floor(total * 0.45),
      text: `First, understand the foundational mental model behind ${lectureTitle}: separating state, structure, and execution flow keeps systems maintainable.`,
    },
    {
      startSeconds: Math.floor(total * 0.45),
      endSeconds: Math.floor(total * 0.7),
      text: `Next, we walk step-by-step through practical implementation patterns in ${courseCategory}, validating inputs and handling failure paths cleanly.`,
    },
    {
      startSeconds: Math.floor(total * 0.7),
      endSeconds: Math.floor(total * 0.9),
      text: `Watch out for common pitfalls such as skipping boundary checks, tight coupling, or ignoring performance bottlenecks under load.`,
    },
    {
      startSeconds: Math.floor(total * 0.9),
      endSeconds: total,
      text: `To wrap up ${lectureTitle}, review the downloadable study notes and complete the checkpoint assessment before advancing.`,
    },
  ];

  const notesMarkdown = `# ${lectureTitle}

**Course:** ${courseTitle} (${courseCategory})

## Key Takeaways
- **Core Objective:** ${topicSummary}
- **Architecture Principle:** Separate concerns clearly and validate edge cases early.
- **Practical Application:** Apply the pattern demonstrated in the hands-on walkthrough to your own mini-project.

## Common Pitfalls to Avoid
1. Skipping input validation and error boundary handling.
2. Relying on passive watching without testing concepts in code.

## Review Checklist
- [ ] Revisit the ${formatReadableTime(step * 2)} implementation segment
- [ ] Complete the post-lecture adaptive quiz (70%+ required)
- [ ] Review spaced-repetition flashcards on Day 1, Day 3, and Day 7
`;

  const quiz = [
    {
      question: `What is the primary goal of "${lectureTitle}"?`,
      options: [
        `Mastering ${lectureTitle} with structured implementation and edge-case handling`,
        "Memorizing syntax without building real components",
        "Bypassing validation and error boundaries",
        "Avoiding modular architecture altogether",
      ],
      correctIndex: 0,
      concept: "Core Objective",
      explanation: `${lectureTitle} focuses on structured implementation and clean handling of real-world edge cases.`,
    },
    {
      question: `Why does ${courseTitle} emphasize separating state, structure, and execution flow?`,
      options: [
        "To increase bundle size intentionally",
        "To keep systems maintainable, testable, and easier to debug",
        "To prevent code reuse across modules",
        "Because browsers cannot parse modular code",
      ],
      correctIndex: 1,
      concept: "System Architecture",
      explanation: "Clear separation of concerns makes modules easier to test, debug, and evolve safely.",
    },
    {
      question: `Which pitfall is explicitly highlighted in ${lectureTitle}?`,
      options: [
        "Writing descriptive tests",
        "Documenting assumptions",
        "Skipping boundary checks and ignoring failure paths",
        "Using consistent naming conventions",
      ],
      correctIndex: 2,
      concept: "Edge Cases & Reliability",
      explanation: "Production reliability depends on explicit boundary validation and resilient error paths.",
    },
    {
      question: `What is the recommended way to retain concepts after watching ${lectureTitle}?`,
      options: [
        "Never revisit the material again",
        "Complete the checkpoint quiz and review spaced-repetition flashcards",
        "Skip directly to the final certificate",
        "Disable all subtitles and notes",
      ],
      correctIndex: 1,
      concept: "Active Retention",
      explanation: "Active recall via checkpoints and spaced-repetition flashcards dramatically improves retention.",
    },
  ];

  const flashcards = [
    {
      front: `What is the core mental model taught in "${lectureTitle}"?`,
      back: `Separate state, structure, and execution flow while validating inputs and failure paths (${topicSummary}).`,
    },
    {
      front: `Name two common pitfalls to avoid when implementing ${lectureTitle}.`,
      back: "1) Skipping boundary/input validation. 2) Tight coupling without clear error handling.",
    },
    {
      front: `How does ${lectureTitle} connect to ${courseCategory} projects?`,
      back: `It provides a repeatable blueprint you can apply directly in your ${courseCategory} mini-projects and checkpoints.`,
    },
  ];

  return {
    chapters,
    transcript,
    subtitlesVtt: buildVttFromTranscript(transcript),
    notesMarkdown,
    quiz,
    flashcards,
    aiPowered: false,
  };
}

export async function answerTimestampDoubt({
  courseTitle,
  lectureTitle,
  lectureDescription,
  transcript = [],
  chapters = [],
  timestampSeconds = 0,
  question,
}) {
  const ts = Math.max(0, Number(timestampSeconds) || 0);
  const windowStart = Math.max(0, ts - 90);
  const windowEnd = ts + 90;

  let relevantSegments = transcript.filter(
    (seg) => seg.endSeconds >= windowStart && seg.startSeconds <= windowEnd
  );

  if (relevantSegments.length === 0 && transcript.length > 0) {
    relevantSegments = [transcript[0]];
  }

  const transcriptContext = relevantSegments
    .map(
      (s) =>
        `[${formatReadableTime(s.startSeconds)} - ${formatReadableTime(
          s.endSeconds
        )}] ${s.text}`
    )
    .join("\n");

  const activeChapter = [...chapters]
    .reverse()
    .find((ch) => ch.timeSeconds <= ts);

  const prompt = `You are a strict contextual AI Tutor for an LMS lecture.
Answer the student's doubt grounded ONLY in the lecture transcript window and syllabus below. Do not invent unrelated external facts.
Course: ${courseTitle}
Lecture: ${lectureTitle}
Syllabus Description: ${lectureDescription}
Active Timestamp: ${formatReadableTime(ts)} (${activeChapter?.title || "Main Lesson"})
Transcript Window:
${transcriptContext || "No transcript segments available."}

Student Question: ${question}

Return strict JSON:
{
  "answer": "clear, concise explanation referencing what is happening around this timestamp",
  "keyTakeaway": "one-sentence summary",
  "followUpPrompt": "a short check-for-understanding question"
}`;

  const aiResult = await callGeminiJSON(prompt);

  if (aiResult?.answer) {
    return {
      answer: aiResult.answer,
      keyTakeaway: aiResult.keyTakeaway || "",
      followUpPrompt: aiResult.followUpPrompt || "",
      timestampFormatted: formatReadableTime(ts),
      chapterTitle: activeChapter?.title || lectureTitle,
      citedSegments: relevantSegments,
      aiPowered: true,
    };
  }

  const segmentSummary =
    relevantSegments.map((s) => s.text).join(" ") || lectureDescription;

  return {
    answer: `At ${formatReadableTime(ts)} (during "${
      activeChapter?.title || lectureTitle
    }"), this segment covers: ${segmentSummary}\n\nRegarding your question ("${question}"): focus on how this step ties back to the lecture objective—${
      lectureDescription || lectureTitle
    }. Revisit the segment between ${formatReadableTime(
      windowStart
    )} and ${formatReadableTime(
      windowEnd
    )} and verify each step against the downloadable study notes.`,
    keyTakeaway: `Grounded in ${activeChapter?.title || lectureTitle} around ${formatReadableTime(ts)}.`,
    followUpPrompt: `Can you summarize in one sentence why this concept matters in ${courseTitle}?`,
    timestampFormatted: formatReadableTime(ts),
    chapterTitle: activeChapter?.title || lectureTitle,
    citedSegments: relevantSegments,
    aiPowered: false,
  };
}

export async function generateAdaptiveFollowup({
  lectureTitle,
  missedConcepts = [],
  wrongQuestions = [],
}) {
  const conceptsList =
    missedConcepts.length > 0 ? missedConcepts : ["Core Concept"];

  const prompt = `A student answered some post-lecture quiz questions incorrectly in "${lectureTitle}".
Missed concepts: ${conceptsList.join(", ")}
Questions they missed:
${wrongQuestions.map((q) => `- ${q.question} (Concept: ${q.concept})`).join("\n")}

Generate targeted remediation follow-up MCQs focused specifically on those missed concepts.
Return strict JSON:
{
  "questions": [
    {
      "question": string,
      "options": [4 strings],
      "correctIndex": number (0-3),
      "concept": string,
      "explanation": string
    }
  ]
}`;

  const aiResult = await callGeminiJSON(prompt);
  if (aiResult && Array.isArray(aiResult.questions) && aiResult.questions.length > 0) {
    return aiResult.questions;
  }

  return conceptsList.slice(0, 3).map((concept, idx) => ({
    question: `[Remediation #${idx + 1}] In "${lectureTitle}", how should you apply "${concept}" correctly?`,
    options: [
      `Validate assumptions, structure logic cleanly, and handle edge cases for ${concept}`,
      `Ignore ${concept} until production deployment`,
      `Hardcode values instead of designing around ${concept}`,
      `Skip verification checkpoints for ${concept}`,
    ],
    correctIndex: 0,
    concept,
    explanation: `Mastering "${concept}" requires validating assumptions early and applying structured error-safe patterns.`,
  }));
}

export async function startVivaSession({ lectureTitle, notesMarkdown, courseTitle }) {
  const prompt = `You are conducting a short 2-question AI Viva (mock oral/written assessment) for "${lectureTitle}" in "${courseTitle}".
Notes context: ${notesMarkdown?.slice(0, 800) || lectureTitle}
Return strict JSON:
{
  "question": "A practical open-ended conceptual question testing deep understanding (not trivia)"
}`;

  const aiResult = await callGeminiJSON(prompt);
  return {
    question:
      aiResult?.question ||
      `Explain in your own words how "${lectureTitle}" solves a real-world problem in ${courseTitle}, and describe one failure case you would guard against.`,
    aiPowered: Boolean(aiResult?.question),
  };
}

export async function evaluateVivaAnswer({
  courseTitle,
  lectureTitle,
  notesMarkdown,
  question,
  studentAnswer,
  step = 1,
}) {
  const prompt = `Evaluate a student's viva response for "${lectureTitle}" (${courseTitle}).
Question asked: ${question}
Student answer: ${studentAnswer}
Reference notes: ${notesMarkdown?.slice(0, 800) || lectureTitle}
Current viva step: ${step} of 2.

Score 0-100 based on conceptual accuracy, clarity, and edge-case awareness.
If step < 2, provide a targeted follow-up question probing any weak spot.
Return strict JSON:
{
  "score": number,
  "feedback": string,
  "nextQuestion": string or null
}`;

  const aiResult = await callGeminiJSON(prompt);

  if (aiResult && typeof aiResult.score === "number") {
    return {
      score: Math.min(100, Math.max(0, Math.round(aiResult.score))),
      feedback: aiResult.feedback || "Good response.",
      nextQuestion: step < 2 ? aiResult.nextQuestion : null,
      aiPowered: true,
    };
  }

  const words = (studentAnswer || "").trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const hasReasoning = /(because|so that|prevent|handle|state|validate|flow|error|performance|scale|edge)/i.test(
    studentAnswer || ""
  );

  let score = 45;
  if (wordCount >= 12) score += 20;
  if (wordCount >= 25) score += 15;
  if (hasReasoning) score += 15;
  score = Math.min(96, score);

  const feedback =
    wordCount < 10
      ? "Your explanation is quite brief. Try elaborating on the underlying mechanism and concrete trade-offs."
      : hasReasoning
        ? "Strong conceptual reasoning! You connected the core mechanism to practical reliability and trade-offs."
        : "Solid overview. Adding specific edge cases or causal reasoning ('why' and 'when it fails') will strengthen your answer.";

  const nextQuestion =
    step < 2
      ? `Follow-up: If an unexpected input or failure occurs while applying ${lectureTitle}, how would you detect and recover from it cleanly?`
      : null;

  return {
    score,
    feedback,
    nextQuestion,
    aiPowered: false,
  };
}
