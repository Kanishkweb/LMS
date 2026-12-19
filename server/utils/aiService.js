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

function shuffleQuizOptions(quiz = []) {
  return quiz.map((q, qIdx) => {
    if (!Array.isArray(q.options) || q.options.length < 2) return q;
    const correctText = q.options[q.correctIndex] ?? q.options[0];
    const rotated = q.options.map((text, idx) => ({ text, idx }));
    // Deterministic pseudo-random rotation based on question text + index
    const seed =
      (q.question || "").length + qIdx * 3 + (q.concept || "").length;
    for (let i = rotated.length - 1; i > 0; i--) {
      const j = (seed + i * 7) % (i + 1);
      [rotated[i], rotated[j]] = [rotated[j], rotated[i]];
    }
    const newCorrectIndex = rotated.findIndex((o) => o.text === correctText);
    return {
      ...q,
      options: rotated.map((o) => o.text),
      correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    };
  });
}

function extractSentences(text = "") {
  return String(text)
    .replace(/\r/g, " ")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
}

export function searchTranscriptMoments({
  transcript = [],
  chapters = [],
  notesMarkdown = "",
  description = "",
  query = "",
}) {
  const cleaned = String(query || "").trim().toLowerCase();
  if (!cleaned) return [];

  const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);
  const results = [];

  // 1. Search transcript segments (exact phrase ranks highest)
  transcript.forEach((seg) => {
    const textLower = String(seg.text || "").toLowerCase();
    let score = 0;
    if (textLower.includes(cleaned)) score += 10;
    tokens.forEach((tok) => {
      if (textLower.includes(tok)) score += 2;
    });
    if (score > 0) {
      results.push({
        source: "transcript",
        timeSeconds: seg.startSeconds,
        timestampFormatted: formatReadableTime(seg.startSeconds),
        text: seg.text,
        score,
      });
    }
  });

  // 2. Search chapters
  chapters.forEach((ch) => {
    const titleLower = String(ch.title || "").toLowerCase();
    let score = 0;
    if (titleLower.includes(cleaned)) score += 9;
    tokens.forEach((tok) => {
      if (titleLower.includes(tok)) score += 2;
    });
    if (score > 0) {
      results.push({
        source: "chapter",
        timeSeconds: ch.timeSeconds,
        timestampFormatted: formatReadableTime(ch.timeSeconds),
        text: `Chapter: ${ch.title}`,
        score,
      });
    }
  });

  // 3. Search study notes & syllabus description if few hits
  const extraLines = [
    ...extractSentences(notesMarkdown.replace(/[#*`_\[\]]/g, "")),
    ...extractSentences(description),
  ];
  extraLines.forEach((line) => {
    const lower = line.toLowerCase();
    let score = 0;
    if (lower.includes(cleaned)) score += 6;
    tokens.forEach((tok) => {
      if (lower.includes(tok)) score += 1;
    });
    if (score > 0) {
      const isDuplicate = results.some(
        (r) => r.text.toLowerCase() === lower
      );
      if (!isDuplicate) {
        results.push({
          source: "notes",
          timeSeconds: 0,
          timestampFormatted: "Notes",
          text: line,
          score,
        });
      }
    }
  });

  return results.sort((a, b) => b.score - a.score).slice(0, 8);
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
- "quiz": array of 4 objects { "question": string, "options": [4 distinct realistic strings], "correctIndex": number (0-3), "concept": string, "explanation": string }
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
      notesMarkdown:
        aiResult.notesMarkdown || `# ${lectureTitle}\n\n${lectureDescription}`,
      quiz: shuffleQuizOptions(aiResult.quiz),
      flashcards: aiResult.flashcards || [],
      aiPowered: true,
    };
  }

  // Deterministic curriculum synthesis fallback when GEMINI_API_KEY is not configured
  const topicSummary =
    lectureDescription ||
    `core workflows and architecture of ${lectureTitle}`;
  const sentences = extractSentences(topicSummary);
  const firstIdea = sentences[0] || topicSummary;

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
      text: `Welcome to ${lectureTitle} in ${courseTitle}. In this lesson we cover: ${firstIdea}`,
    },
    {
      startSeconds: Math.floor(total * 0.2),
      endSeconds: Math.floor(total * 0.45),
      text: `First, build the right mental model for ${lectureTitle}: separating state, structure, and execution flow keeps ${courseCategory} systems clean and maintainable.`,
    },
    {
      startSeconds: Math.floor(total * 0.45),
      endSeconds: Math.floor(total * 0.7),
      text: `Next, we implement ${lectureTitle} step by step—validating inputs, decomposing responsibilities, and handling real failure paths gracefully.`,
    },
    {
      startSeconds: Math.floor(total * 0.7),
      endSeconds: Math.floor(total * 0.9),
      text: `Common pitfalls to watch for include skipping boundary checks, tight coupling between modules, and ignoring edge cases under production load.`,
    },
    {
      startSeconds: Math.floor(total * 0.9),
      endSeconds: total,
      text: `To lock in mastery of ${lectureTitle}, review your downloadable study notes, search any keyword above, and pass the checkpoint quiz.`,
    },
  ];

  const notesMarkdown = `# ${lectureTitle}

**Course:** ${courseTitle} (${courseCategory})

## Key Takeaways
- **Core Objective:** ${topicSummary}
- **Architecture Principle:** Separate state, structure, and execution flow while validating edge cases early.
- **Practical Application:** Apply this pattern directly inside your ${courseCategory} project checkpoint.

## Common Pitfalls to Avoid
1. Skipping input validation and error boundary handling.
2. Tight coupling between modules without testing failure paths.

## Review Checklist
- [ ] Revisit the ${formatReadableTime(step * 2)} hands-on implementation segment
- [ ] Pass the adaptive quiz (70%+ required to unlock the next lesson)
- [ ] Review spaced-repetition flashcards on Day 1, Day 3, and Day 7
`;

  const rawQuiz = [
    {
      question: `What is the primary objective of "${lectureTitle}"?`,
      options: [
        `Mastering ${lectureTitle} through structured implementation and edge-case handling`,
        "Memorizing definitions without building or testing code",
        "Bypassing input validation and failure handling",
        "Combining all application logic inside a single unmodular file",
      ],
      correctIndex: 0,
      concept: "Core Objective",
      explanation: `"${lectureTitle}" emphasizes structured implementation grounded in real-world edge-case handling.`,
    },
    {
      question: `Why does ${courseTitle} separate state, structure, and execution flow?`,
      options: [
        "To keep systems maintainable, testable, and easier to debug",
        "To intentionally increase bundle size and complexity",
        "To prevent modules from being reused across features",
        "Because browsers fail to execute modular JavaScript",
      ],
      correctIndex: 0,
      concept: "System Architecture",
      explanation: "Clear separation of concerns makes code easier to reason about, test, and evolve safely.",
    },
    {
      question: `Which pitfall should you actively avoid when implementing "${lectureTitle}"?`,
      options: [
        "Skipping boundary checks and ignoring failure paths",
        "Writing clear tests for expected and invalid inputs",
        "Documenting assumptions and interface contracts",
        "Using consistent naming and modular boundaries",
      ],
      correctIndex: 0,
      concept: "Edge Cases & Reliability",
      explanation: "Reliable systems explicitly validate boundaries and handle error paths before production.",
    },
    {
      question: `What is the most effective way to retain "${lectureTitle}" after watching?`,
      options: [
        "Pass the checkpoint quiz and review 1/3/7-day spaced-repetition flashcards",
        "Skip directly to the end without practicing the concept",
        "Disable subtitles and avoid revisiting study notes",
        "Re-read the title once without applying it in a project",
      ],
      correctIndex: 0,
      concept: "Active Retention",
      explanation: "Active recall via checkpoints and spaced repetition prevents forgetting after passive watching.",
    },
  ];

  const flashcards = [
    {
      front: `What is the core mental model taught in "${lectureTitle}"?`,
      back: `Separate state, structure, and execution flow while validating inputs and failure paths (${firstIdea}).`,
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
    quiz: shuffleQuizOptions(rawQuiz),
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
  notesMarkdown = "",
  timestampSeconds = 0,
  question,
}) {
  const ts = Math.max(0, Number(timestampSeconds) || 0);
  const windowStart = Math.max(0, ts - 90);
  const windowEnd = ts + 90;

  // Free keyword/phrase search across entire lecture first (YouTube-style!)
  const matchedMoments = searchTranscriptMoments({
    transcript,
    chapters,
    notesMarkdown,
    description: lectureDescription,
    query: question,
  });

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
      matchedMoments,
      aiPowered: true,
    };
  }

  const bestMatch = matchedMoments[0];
  const answer = bestMatch
    ? `Found a direct match for "${question}" at ${bestMatch.timestampFormatted}:\n\n"${bestMatch.text}"\n\nClick any timestamp pill below to jump straight to that moment in the video.`
    : `Around ${formatReadableTime(ts)} ("${
        activeChapter?.title || lectureTitle
      }"), this segment covers:\n\n${
        relevantSegments.map((s) => s.text).join(" ") || lectureDescription
      }\n\nTry searching a shorter keyword like a topic name, "setup", "pitfall", or "validation" to jump directly to matching moments.`;

  return {
    answer,
    keyTakeaway: `Grounded in "${activeChapter?.title || lectureTitle}" (${
      matchedMoments.length
    } transcript/note match${matchedMoments.length === 1 ? "" : "es"}).`,
    followUpPrompt: `Can you explain in one sentence how "${
      question
    }" connects to ${lectureTitle}?`,
    timestampFormatted: formatReadableTime(ts),
    chapterTitle: activeChapter?.title || lectureTitle,
    citedSegments: relevantSegments,
    matchedMoments,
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
  if (
    aiResult &&
    Array.isArray(aiResult.questions) &&
    aiResult.questions.length > 0
  ) {
    return shuffleQuizOptions(aiResult.questions);
  }

  const rawRemediation = conceptsList.slice(0, 3).map((concept, idx) => ({
    question: `[Remediation #${idx + 1}] In "${lectureTitle}", what is the correct way to apply "${concept}"?`,
    options: [
      `Validate assumptions, keep logic modular, and handle edge cases for ${concept}`,
      `Ignore ${concept} until after production launch`,
      `Hardcode responses instead of designing around ${concept}`,
      `Skip checkpoint verification for ${concept}`,
    ],
    correctIndex: 0,
    concept,
    explanation: `Mastering "${concept}" requires validating assumptions early and applying structured, error-safe patterns.`,
  }));

  return shuffleQuizOptions(rawRemediation);
}

export async function startVivaSession({
  lectureTitle,
  notesMarkdown,
  courseTitle,
}) {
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
  const hasReasoning =
    /(because|so that|prevent|handle|state|validate|flow|error|performance|scale|edge|fail|check)/i.test(
      studentAnswer || ""
    );

  let score = 45;
  if (wordCount >= 12) score += 20;
  if (wordCount >= 25) score += 15;
  if (hasReasoning) score += 15;
  score = Math.min(96, score);

  const feedback =
    wordCount < 10
      ? "Your explanation is quite brief. Elaborate on the underlying mechanism and concrete trade-offs."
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
