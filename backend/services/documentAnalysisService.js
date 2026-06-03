/**
 * Document Analysis Service for EduChain
 * Analyzes document content, extracts keywords, detects duplicates
 */

// Common stop words to filter out
const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "is", "was", "are", "were", "been", "be",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "must", "shall", "can", "need", "dare",
  "ought", "used", "it", "its", "this", "that", "these", "those",
  "i", "you", "he", "she", "we", "they", "what", "which", "who",
  "when", "where", "why", "how", "all", "each", "every", "both",
  "few", "more", "most", "other", "some", "such", "no", "nor", "not",
  "only", "own", "same", "so", "than", "too", "very", "just",
  "also", "now", "here", "there", "then", "once", "if", "because",
  "as", "until", "while", "about", "against", "between", "into",
  "through", "during", "before", "after", "above", "below", "up", "down",
  "student", "date", "name", "certificate", " award", "completed", "course",
]);

// Skill keywords mapping
const SKILL_KEYWORDS = {
  programming: [
    "programming", "coding", "python", "java", "javascript", "c++", "c#",
    "ruby", "golang", "rust", "php", "swift", "kotlin", "typescript",
    "react", "angular", "vue", "node", "express", "django", "flask",
    "spring", "laravel", "code", "algorithm", "data structure",
  ],
  data_science: [
    "machine learning", "deep learning", "ai", "artificial intelligence",
    "data science", "data analysis", "data mining", "statistics",
    "pandas", "numpy", "tensorflow", "pytorch", "keras", "scikit",
    "nlp", "natural language", "computer vision", "neural network",
    "regression", "classification", "clustering", "prediction",
  ],
  web_development: [
    "html", "css", "bootstrap", "tailwind", "sass", "less",
    "rest api", "graphql", "http", "responsive", "frontend",
    "backend", "full stack", "mern", "mean", "jamstack",
  ],
  database: [
    "sql", "mysql", "postgresql", "mongodb", "oracle", "redis",
    "firebase", "database", "dbms", "nosql", "elasticsearch",
  ],
  cloud_devops: [
    "aws", "azure", "gcp", "google cloud", "docker", "kubernetes",
    "k8s", "jenkins", "ci/cd", "devops", "cloud", "terraform",
    "ansible", "puppet", "chef", "linux", "server", "deployment",
  ],
  networking: [
    "network", "security", "cybersecurity", "penetration", "firewall",
    "vpn", "tcp/ip", "dns", "dhcp", "router", "switch", "protocol",
  ],
  management: [
    "project management", "agile", "scrum", "kanban", "jira",
    "team leadership", "stakeholder", "planning", "management",
    "business analysis", "requirements", "documentation",
  ],
  communication: [
    "presentation", "communication", "writing", "report", "documentation",
    "technical writing", "content", "blog", "article",
  ],
  design: [
    "ui", "ux", "design", "figma", "adobe", "photoshop", "illustrator",
    "sketch", "prototyping", "wireframe", "user experience",
  ],
  soft_skills: [
    "leadership", "teamwork", "problem solving", "analytical",
    "communication", "time management", "adaptability",
    "critical thinking", "creativity", "collaboration",
  ],
};

// Category keywords
const CATEGORY_KEYWORDS = {
  technical: [
    "programming", "coding", "software", "development", "engineer",
    "developer", "system", "hardware", "technology", "tech",
  ],
  management: [
    "management", "manager", "business", "executive", "director", "lead",
    "coordinator", "analyst", "consultant", "strategy",
  ],
  creative: [
    "design", "designer", "creative", "artist", "writer", "content",
    "marketing", "media", "video", "animation", "graphics",
  ],
  research: [
    "research", "researcher", "scientist", "investigation", "study",
    "academic", "thesis", "paper", "publication",
  ],
  finance: [
    "finance", "accounting", "banking", "investment", "financial",
    "accountant", "audit", "tax", "budget", "economics",
  ],
  healthcare: [
    "health", "medical", "healthcare", "nurse", "doctor", "pharma",
    "clinical", "patient", "treatment", "therapy",
  ],
  legal: [
    "law", "legal", "lawyer", "attorney", "court", "justice",
    "regulation", "compliance", "contract", "agreement",
  ],
  education: [
    "teacher", "education", "teaching", "instructor", "trainer",
    "faculty", "professor", "tutor", "coach", "school",
  ],
};

/**
 * Extract keywords from text
 * @param {string} text - Input text
 * @param {number} maxKeywords - Maximum keywords to return (default: 20)
 * @returns {Array} Array of keywords with scores
 */
function extractKeywords(text, maxKeywords = 20) {
  if (!text || text.length < 10) {
    return [];
  }

  // Clean and tokenize
  const words = text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);

  // Count word frequencies
  const wordCount = {};
  words.forEach((word) => {
    if (!STOP_WORDS.has(word)) {
      wordCount[word] = (wordCount[word] || 0) + 1;
    }
  });

  // Sort by frequency and get top keywords
  const sorted = Object.entries(wordCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxKeywords)
    .map(([word, count]) => ({
      keyword: word,
      count,
      score: Math.round((count / words.length) * 1000) / 10,
    }));

  return sorted;
}

/**
 * Detect skills mentioned in document
 * @param {string} text - Input text
 * @returns {Object} Detected skills by category
 */
function detectSkills(text) {
  const lowerText = text.toLowerCase();
  const detected = {};

  for (const [category, skills] of Object.entries(SKILL_KEYWORDS)) {
    detected[category] = [];
    skills.forEach((skill) => {
      if (lowerText.includes(skill)) {
        detected[category].push(skill);
      }
    });
    if (detected[category].length === 0) {
      delete detected[category];
    }
  }

  return detected;
}

/**
 * Extract detected category from text
 * @param {string} text - Input text
 * @returns {string} Primary category
 */
function extractCategory(text) {
  const lowerText = text.toLowerCase();
  let maxCount = 0;
  let primaryCategory = "Other";

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let count = 0;
    keywords.forEach((keyword) => {
      if (lowerText.includes(keyword)) {
        count++;
      }
    });
    if (count > maxCount) {
      maxCount = count;
      primaryCategory = category.charAt(0).toUpperCase() + category.slice(1);
    }
  }

  return primaryCategory;
}

/**
 * Check if document content is duplicate
 * @param {string} text - New document text
 * @param {Array} existingTexts - Array of existing document texts
 * @returns {Object} Duplicate detection result
 */
function checkDuplicate(text, existingTexts = []) {
  if (!text || existingTexts.length === 0) {
    return { isDuplicate: false, similarity: 0, matchIds: [] };
  }

  const newTextClean = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  const newLength = newTextClean.length;

  let bestMatch = { id: null, similarity: 0 };

  existingTexts.forEach((existing, index) => {
    const existingClean = existing.toLowerCase().replace(/[^a-z0-9]/g, "");
    
    // Simple similarity calculation (Jaccard-like)
    const longer = newLength > existingClean.length ? newTextClean : existingClean;
    const shorter = newLength > existingClean.length ? existingClean : newTextClean;

    if (shorter.length === 0) return;

    let matches = 0;
    const checkLength = Math.min(50, shorter.length);
    
    for (let i = 0; i < checkLength; i++) {
      if (longer.includes(shorter.substring(i, i + 5))) {
        matches++;
      }
    }

    const similarity = Math.round((matches / checkLength) * 100);
    
    if (similarity > bestMatch.similarity) {
      bestMatch = { id: index, similarity };
    }
  });

  return {
    isDuplicate: bestMatch.similarity > 70,
    similarity: bestMatch.similarity,
    matchIds: bestMatch.similarity > 70 ? [bestMatch.id] : [],
  };
}

/**
 * Analyze document content
 * @param {string} text - Extracted text
 * @returns {Object} Complete analysis result
 */
function analyzeContent(text) {
  if (!text || text.length < 10) {
    return {
      success: false,
      error: "Insufficient text for analysis",
    };
  }

  const keywords = extractKeywords(text);
  const skills = detectSkills(text);
  const category = extractCategory(text);

  // Extract numeric values
  const numericValues = text.match(/\d+(\.\d+)?/g) || [];
  
  // Word count
  const wordCount = text.split(/\s+/).filter((w) => w.length > 0).length;
  const charCount = text.length;

  return {
    success: true,
    analysis: {
      keywords,
      skills,
      category,
      numericValues: numericValues.slice(0, 20),
      stats: {
        wordCount,
        charCount,
        lineCount: text.split("\n").length,
      },
    },
  };
}

/**
 * Analyze document for student recommendations
 * @param {string} text - Extracted text
 * @returns {Object} Student-specific analysis
 */
function analyzeForStudent(text) {
  const lowerText = text.toLowerCase();
  const analysis = analyzeContent(text);

  // Extract marks/grades
  const marks = [];
  
  // CGPA pattern
  const cgpaMatch = text.match(/(?:cgpa|gpa)[\s:]*(\d{1,2}\.?\d{0,2})/i);
  if (cgpaMatch) {
    marks.push({ type: "CGPA", value: parseFloat(cgpaMatch[1]) });
  }
  
  // Percentage pattern
  const percentMatch = text.match(/(\d{1,2})%/g);
  if (percentMatch) {
    percentMatch.forEach((p) => {
      const val = parseInt(p.replace("%", ""));
      if (val > 0 && val <= 100) {
        marks.push({ type: "Percentage", value: val });
      }
    });
  }
  
  // Extract year of passing
  const yearMatch = text.match(/(?:passing|year|passed)[\s:]*(20\d{2})/i);
  const yearOfPassing = yearMatch ? yearMatch[1] : null;

  // Extract skills and categorize
  const technicalSkills = skills.programming || [];
  const dataSkills = skills.data_science || [];
  const softSkills = skills.soft_skills || [];

  return {
    success: true,
    analysis: analysis.analysis,
    studentData: {
      cgpa: marks.find((m) => m.type === "CGPA")?.value || null,
      avgPercentage: marks.length > 0
        ? Math.round(marks.reduce((a, b) => a + b.value, 0) / marks.length)
        : null,
      yearOfPassing,
      skills: {
        technical: technicalSkills,
        data: dataSkills,
        soft: softSkills,
      },
      category: analysis.analysis.category,
    },
  };
}

module.exports = {
  extractKeywords,
  detectSkills,
  extractCategory,
  checkDuplicate,
  analyzeContent,
  analyzeForStudent,
};
