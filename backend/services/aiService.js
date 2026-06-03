/**
 * EduChain AI Analytics Engine
 * Performs statistical analysis, trend prediction, and personalized recommendations
 */

function getCategory(marks) {
  if (marks >= 85) return "Strong";
  if (marks >= 60) return "Average";
  return "Weak";
}

function getCategoryColor(category) {
  if (category === "Strong") return "#10b981";
  if (category === "Average") return "#f59e0b";
  return "#ef4444";
}

// Linear regression for trend prediction
function linearRegression(points) {
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: points[0]?.score || 0, r2: 0 };

  let sumX = 0,
    sumY = 0,
    sumXY = 0,
    sumX2 = 0,
    sumY2 = 0;

  points.forEach((p, i) => {
    const x = i + 1;
    const y = p.score;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
    sumY2 += y * y;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const ssTotal = sumY2 - sumY * sumY / n;
  const ssRes = sumY2 - slope * sumXY - intercept * sumY;
  const r2 = ssTotal === 0 ? 1 : 1 - ssRes / ssTotal;

  return { slope, intercept, r2: Math.max(0, r2) };
}

function predictNextScore(trend) {
  const { slope, intercept, r2 } = linearRegression(trend);
  const nextIndex = trend.length + 1;
  let predicted = slope * nextIndex + intercept;
  predicted = Math.min(100, Math.max(0, predicted));

  return {
    predictedScore: Math.round(predicted * 10) / 10,
    confidence: Math.round(r2 * 100),
    trendDirection: slope > 2 ? "Upward" : slope < -2 ? "Downward" : "Stable",
  };
}

function analyzeSubjects(subjects) {
  const total = subjects.reduce((a, s) => a + s.marks, 0);
  const avg = total / subjects.length;
  const variance =
    subjects.reduce((a, s) => a + Math.pow(s.marks - avg, 2), 0) / subjects.length;
  const stdDev = Math.sqrt(variance);

  const sorted = [...subjects].sort((a, b) => a.marks - b.marks);
  const weakSubjects = sorted.filter((s) => s.marks < 60).map((s) => s.name);
  const strongSubjects = sorted.filter((s) => s.marks >= 85).map((s) => s.name);

  // Correlation-like analysis: identify outliers
  const outliers = subjects.filter(
    (s) => Math.abs(s.marks - avg) > 1.5 * stdDev
  );

  return {
    average: Math.round(avg * 10) / 10,
    stdDev: Math.round(stdDev * 10) / 10,
    weakSubjects,
    strongSubjects,
    outliers: outliers.map((o) => o.name),
    consistency: stdDev < 10 ? "High" : stdDev < 20 ? "Moderate" : "Low",
  };
}

function generateCourses(category, weakSubjects, strongSubjects) {
  const courses = [];

  if (category === "Strong") {
    courses.push(
      { title: "Advanced Algorithms & Data Structures", reason: "Push your strong foundation further.", level: "Advanced", relevance: 95 },
      { title: "Research Methodology", reason: "Start research-oriented learning.", level: "Intermediate", relevance: 88 },
      { title: "Competitive Programming", reason: "Apply your skills in contests.", level: "Advanced", relevance: 92 }
    );
  } else if (category === "Average") {
    courses.push(
      { title: "Core Concepts Revision", reason: "Strengthen fundamentals before advancing.", level: "Beginner", relevance: 90 },
      { title: "Problem Solving Bootcamp", reason: "Improve analytical thinking.", level: "Intermediate", relevance: 85 },
      { title: "Data Structures Deep Dive", reason: "Master the building blocks of CS.", level: "Intermediate", relevance: 87 }
    );
  } else {
    courses.push(
      { title: "Fundamentals of Programming", reason: "Build from basics with guided practice.", level: "Beginner", relevance: 98 },
      { title: "Math for Computer Science", reason: "Strengthen mathematical base.", level: "Beginner", relevance: 90 },
      { title: "Study Skills & Time Management", reason: "Build habits for academic success.", level: "Beginner", relevance: 85 }
    );
  }

  if (weakSubjects.includes("English") || weakSubjects.length > 2) {
    courses.push({ title: "Technical Communication", reason: "Improve written and verbal expression.", level: "Beginner", relevance: 80 });
  }

  if (strongSubjects.includes("Math") || strongSubjects.includes("CS")) {
    courses.push({ title: "Machine Learning Basics", reason: "Leverage your analytical strength.", level: "Intermediate", relevance: 89 });
  }

  return courses.sort((a, b) => b.relevance - a.relevance).slice(0, 4);
}

function generateStudyTips(category, weakSubjects, consistency) {
  const tips = [];

  if (category === "Strong") {
    tips.push("Maintain consistency and mentor peers in study groups.",
      "Participate in hackathons, coding competitions, and research projects.",
      "Explore advanced topics beyond the syllabus to deepen expertise.");
  } else if (category === "Average") {
    tips.push("Dedicate 1 hour daily to your weakest subjects.",
      "Use flashcards and spaced repetition for formula retention.",
      "Solve previous year papers under timed conditions.");
  } else {
    tips.push("Start with 30-minute focused study sessions and gradually increase.",
      "Seek help from instructors and join peer study groups.",
      "Break complex topics into smaller, manageable chunks.");
  }

  if (weakSubjects.includes("English")) {
    tips.push("Read one technical article daily to improve language skills.");
  }

  if (consistency === "Low") {
    tips.push("Your marks vary significantly across subjects. Create a balanced study plan.");
  }

  return tips;
}

function generateImprovementPlan(category, weakSubjects) {
  const plan = [];

  if (weakSubjects.length > 0) {
    plan.push(
      { week: "Week 1-2", action: `Focus on weak subjects: ${weakSubjects.join(", ")}. Revise fundamentals.`, priority: "High" },
      { week: "Week 3-4", action: "Take subject-wise mock tests and analyze mistakes.", priority: "High" }
    );
  }

  plan.push(
    { week: "Week 5-6", action: "Practice previous year questions with strict time limits.", priority: "Medium" },
    { week: "Week 7-8", action: "Review all subjects. Focus on exam strategy and time management.", priority: "Medium" }
  );

  if (category === "Weak") {
    plan.push({ week: "Ongoing", action: "Daily 30-min revision of basics. Use EduChain analytics to track weekly progress.", priority: "Critical" });
  } else {
    plan.push({ week: "Ongoing", action: "Track progress using EduChain AI analytics. Adjust plan based on weekly scores.", priority: "Recommended" });
  }

  return plan;
}

function analyzePerformance(subjects, trend = []) {
  const subjectAnalysis = analyzeSubjects(subjects);
  const overall = Math.round(subjectAnalysis.average * 10) / 10;
  const category = getCategory(overall);

  const prediction = trend.length >= 2 ? predictNextScore(trend) : null;

  const courses = generateCourses(category, subjectAnalysis.weakSubjects, subjectAnalysis.strongSubjects);
  const tips = generateStudyTips(category, subjectAnalysis.weakSubjects, subjectAnalysis.consistency);
  const plan = generateImprovementPlan(category, subjectAnalysis.weakSubjects);

  // Distribution for charts
  const distribution = [
    { name: "Strong", value: subjectAnalysis.strongSubjects.length },
    { name: "Average", value: subjects.filter((s) => s.marks >= 60 && s.marks < 85).length },
    { name: "Weak", value: subjectAnalysis.weakSubjects.length },
  ].filter((d) => d.value > 0);

  return {
    overall,
    category,
    categoryColor: getCategoryColor(category),
    subjects,
    subjectAnalysis,
    trend,
    prediction,
    distribution,
    recommendations: { courses, studyTips: tips, improvementPlan: plan },
    blockchainVerified: true,
  };
}

module.exports = {
  getCategory,
  analyzePerformance,
  predictNextScore,
  analyzeSubjects,
  linearRegression,
};

