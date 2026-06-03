/**
 * Student Recommendation Service for EduChain
 * Analyzes student documents and provides personalized recommendations
 * for jobs, courses, and career paths
 */

// Job categories and their requirements
const JOB_CATEGORIES = {
  software_developer: {
    title: "Software Developer",
    keywords: ["programming", "coding", "python", "java", "javascript", "software", "developer", "engineer"],
    minCGPA: 6.0,
    courses: ["Advanced Programming", "Software Engineering", "System Design"],
    salary: { min: 300000, max: 1200000 },
  },
  web_developer: {
    title: "Web Developer",
    keywords: ["html", "css", "javascript", "react", "angular", "vue", "frontend", "web"],
    minCGPA: 6.0,
    courses: ["Full Stack Development", "React.js", "Node.js"],
    salary: { min: 250000, max: 800000 },
  },
  data_scientist: {
    title: "Data Scientist",
    keywords: ["machine learning", "data science", "ai", "analytics", "pandas", "tensorflow", "python"],
    minCGPA: 7.0,
    courses: ["Machine Learning", "Data Science", "Python for Data"],
    salary: { min: 400000, max: 1500000 },
  },
  ui_ux_designer: {
    title: "UI/UX Designer",
    keywords: ["design", "figma", "ui", "ux", "user experience", "prototype", "wireframe"],
    minCGPA: 5.5,
    courses: ["UI/UX Design", "Figma Masterclass", "User Research"],
    salary: { min: 200000, max: 600000 },
  },
  digital_marketer: {
    title: "Digital Marketer",
    keywords: ["marketing", "seo", "social media", "content", "advertising", "digital"],
    minCGPA: 5.5,
    courses: ["Digital Marketing", "SEO", "Social Media Marketing"],
    salary: { min: 200000, max: 500000 },
  },
  android_developer: {
    title: "Android Developer",
    keywords: ["android", "kotlin", "java", "mobile", "app"],
    minCGPA: 6.0,
    courses: ["Android Development", "Kotlin", "Mobile App Architecture"],
    salary: { min: 300000, max: 900000 },
  },
  cloud_engineer: {
    title: "Cloud Engineer",
    keywords: ["aws", "azure", "cloud", "docker", "kubernetes", "devops"],
    minCGPA: 6.5,
    courses: ["AWS Solutions Architect", "Docker & Kubernetes", "Cloud Computing"],
    salary: { min: 400000, max: 1200000 },
  },
  cybersecurity_analyst: {
    title: "Cybersecurity Analyst",
    keywords: ["security", "cybersecurity", "network", "firewall", "penetration"],
    minCGPA: 6.5,
    courses: ["Cybersecurity Fundamentals", "Penetration Testing", "Network Security"],
    salary: { min: 350000, max: 1000000 },
  },
  data_analyst: {
    title: "Data Analyst",
    keywords: ["excel", "sql", "analytics", "statistics", "tableau", "powerbi"],
    minCGPA: 6.0,
    courses: ["Data Analysis", "SQL", "Tableau"],
    salary: { min: 250000, max: 700000 },
  },
  project_manager: {
    title: "Project Manager",
    keywords: ["project", "management", "agile", "scrum", "jira", "planning"],
    minCGPA: 6.0,
    courses: ["PMP Certification", "Agile Project Management", "Scrum Master"],
    salary: { min: 400000, max: 1200000 },
  },
  business_analyst: {
    title: "Business Analyst",
    keywords: ["business", "analysis", "requirements", "stakeholder"],
    minCGPA: 6.5,
    courses: ["Business Analysis", "Requirements Engineering"],
    salary: { min: 350000, max: 900000 },
  },
  content_writer: {
    title: "Content Writer",
    keywords: ["writing", "content", "blog", "article", "copywriting"],
    minCGPA: 5.0,
    courses: ["Creative Writing", "Copywriting", "Content Marketing"],
    salary: { min: 150000, max: 400000 },
  },
};

// Course recommendations
const COURSE_RECOMMENDATIONS = {
  programming: [
    { title: "The Complete 2024 Python Programming Bootcamp", provider: "Udemy", level: "Beginner" },
    { title: "Java Programming Masterclass", provider: "Udemy", level: "Intermediate" },
    { title: "JavaScript: Understanding ES6+", provider: "freeCodeCamp", level: "Intermediate" },
  ],
  web_development: [
    { title: "React.js - The Complete Guide", provider: "Udemy", level: "Intermediate" },
    { title: "Full Stack Web Development", provider: "freeCodeCamp", level: "Beginner" },
    { title: "Node.js API Development", provider: "Udemy", level: "Intermediate" },
  ],
  data_science: [
    { title: "Machine Learning A-Z", provider: "Udemy", level: "Intermediate" },
    { title: "Data Science Specialization", provider: "Coursera", level: "Beginner" },
    { title: "Deep Learning Specialization", provider: "Coursera", level: "Advanced" },
  ],
  cloud: [
    { title: "AWS Solutions Architect", provider: "Udemy", level: "Intermediate" },
    { title: "Docker & Kubernetes", provider: "Udemy", level: "Intermediate" },
    { title: "Google Cloud Platform", provider: "Coursera", level: "Beginner" },
  ],
  soft_skills: [
    { title: "Communication Skills", provider: "LinkedIn Learning", level: "Beginner" },
    { title: "Time Management", provider: "LinkedIn Learning", level: "Beginner" },
    { title: "Leadership Skills", provider: "Coursera", level: "Intermediate" },
  ],
  management: [
    { title: "PMP Certification Prep", provider: "Udemy", level: "Advanced" },
    { title: "Agile Project Management", provider: "Coursera", level: "Intermediate" },
    { title: "Product Management", provider: "Coursera", level: "Intermediate" },
  ],
};

// Career path recommendations
const CAREER_PATHS = {
  technical: [
    { step: 1, role: "Junior Developer", timeline: "0-2 years" },
    { step: 2, role: "Software Developer", timeline: "2-4 years" },
    { step: 3, role: "Senior Developer", timeline: "4-7 years" },
    { step: 4, role: "Tech Lead", timeline: "7-10 years" },
    { step: 5, role: "Principal Engineer/Architect", timeline: "10+ years" },
  ],
  data: [
    { step: 1, role: "Junior Data Analyst", timeline: "0-2 years" },
    { step: 2, role: "Data Analyst", timeline: "2-4 years" },
    { step: 3, role: "Senior Data Analyst", timeline: "4-6 years" },
    { step: 4, role: "Data Scientist", timeline: "6-8 years" },
    { step: 5, role: "Chief Data Officer", timeline: "10+ years" },
  ],
  management: [
    { step: 1, role: "Junior Manager", timeline: "0-2 years" },
    { step: 2, role: "Project Manager", timeline: "2-4 years" },
    { step: 3, role: "Senior PM", timeline: "4-7 years" },
    { step: 4, role: "Program Manager", timeline: "7-10 years" },
    { step: 5, role: "Director/VP", timeline: "10+ years" },
  ],
  creative: [
    { step: 1, role: "Junior Designer", timeline: "0-2 years" },
    { step: 2, role: "UI/UX Designer", timeline: "2-4 years" },
    { step: 3, role: "Senior Designer", timeline: "4-7 years" },
    { step: 4, role: "Design Lead", timeline: "7-10 years" },
    { step: 5, role: "Design Director", timeline: "10+ years" },
  ],
  default: [
    { step: 1, role: "Entry Level", timeline: "0-2 years" },
    { step: 2, role: "Junior Professional", timeline: "2-4 years" },
    { step: 3, role: "Professional", timeline: "4-6 years" },
    { step: 4, role: "Senior Professional", timeline: "6-8 years" },
    { step: 5, role: "Lead/Manager", timeline: "8+ years" },
  ],
};

// Higher studies recommendations
const HIGHER_STUDIES = {
  high_cgpa: [
    { course: "M.Tech / M.S.", suggestion: "Consider pursuing masters for research opportunities" },
    { course: "MBA", suggestion: "With your CGPA, you have good chances for top B-schools" },
    { course: "PG Diploma", suggestion: "Specialized programs in AI/ML/Data Science" },
  ],
  medium_cgpa: [
    { course: "M.Tech", suggestion: "Focus on technical specialization" },
    { course: "PG Certificate", suggestion: "Short-term industry-relevant courses" },
    { course: "Online Degrees", suggestion: "Consider remote learning options" },
  ],
  low_cgpa: [
    { course: "Work Experience", suggestion: "Gain industry experience, then pursue part-time studies" },
    { course: "Certification", suggestion: "Build skills through certifications" },
    { course: "Bootcamps", suggestion: "Intensive coding bootcamps" },
  ],
};

/**
 * Analyze skills and recommend jobs
 * @param {Object} skills - Detected skills object
 * @param {number} cgpa - Student CGPA
 * @returns {Array} Job recommendations
 */
function recommendJobs(skills, cgpa = 0) {
  const recommendations = [];
  const allSkills = [
    ...(skills.programming || []),
    ...(skills.data_science || []),
    ...(skills.web_development || []),
    ...(skills.database || []),
    ...(skills.cloud_devops || []),
    ...(skills.soft_skills || []),
  ].map((s) => s.toLowerCase());

  for (const [key, job] of Object.entries(JOB_CATEGORIES)) {
    let matchCount = 0;
    job.keywords.forEach((keyword) => {
      if (allSkills.some((skill) => skill.includes(keyword))) {
        matchCount++;
      }
    });

    const matchScore = (matchCount / job.keywords.length) * 100;
    
    if (matchScore >= 30 || (job.minCGPA <= cgpa && matchCount > 0)) {
      recommendations.push({
        ...job,
        matchScore: Math.round(matchScore),
        matchReasons: job.keywords.filter((k) =>
          allSkills.some((s) => s.includes(k))
        ),
      });
    }
  }

  // Sort by match score
  return recommendations
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);
}

/**
 * Recommend courses based on skills
 * @param {Object} skills - Detected skills
 * @returns {Array} Course recommendations
 */
function recommendCourses(skills) {
  const courses = [];
  
  if (skills.programming || skills.data_science) {
    courses.push(...COURSE_RECOMMENDATIONS.programming.slice(0, 2));
  }
  if (skills.web_development) {
    courses.push(...COURSE_RECOMMENDATIONS.web_development.slice(0, 2));
  }
  if (skills.data_science) {
    courses.push(...COURSE_RECOMMENDATIONS.data_science.slice(0, 2));
  }
  if (skills.cloud_devops) {
    courses.push(...COURSE_RECOMMENDATIONS.cloud.slice(0, 2));
  }
  if (skills.soft_skills || skills.management || skills.project_management) {
    courses.push(...COURSE_RECOMMENDATIONS.soft_skills.slice(0, 1));
    courses.push(...COURSE_RECOMMENDATIONS.management.slice(0, 1));
  }

  // Add general courses if list is short
  if (courses.length < 3) {
    courses.push(...COURSE_RECOMMENDATIONS.programming.slice(0, 2));
  }

  return courses.slice(0, 5);
}

/**
 * Recommend career path
 * @param {string} category - Detected category
 * @returns {Array} Career path
 */
function recommendCareerPath(category) {
  const lowerCategory = category?.toLowerCase() || "default";
  
  if (lowerCategory.includes("technical") || lowerCategory.includes("software")) {
    return CAREER_PATHS.technical;
  }
  if (lowerCategory.includes("data")) {
    return CAREER_PATHS.data;
  }
  if (lowerCategory.includes("management") || lowerCategory.includes("business")) {
    return CAREER_PATHS.management;
  }
  if (lowerCategory.includes("creative") || lowerCategory.includes("design")) {
    return CAREER_PATHS.creative;
  }
  
  return CAREER_PATHS.default;
}

/**
 * Get higher studies recommendations
 * @param {number} cgpa - Student CGPA
 * @returns {Array} Higher studies options
 */
function getHigherStudiesRecommendations(cgpa) {
  if (cgpa >= 8.0) {
    return HIGHER_STUDIES.high_cgpa;
  }
  if (cgpa >= 6.0) {
    return HIGHER_STUDIES.medium_cgpa;
  }
  return HIGHER_STUDIES.low_cgpa;
}

/**
 * Generate complete recommendations based on student data
 * @param {Object} studentData - Extracted student data
 * @returns {Object} Complete recommendations
 */
function generateRecommendations(studentData) {
  const { skills = {}, cgpa = 0, avgPercentage = 0, yearOfPassing, category } = studentData;

  // Default CGPA calculation
  const effectiveCGPA = cgpa || (avgPercentage ? avgPercentage / 10 : 0);

  const jobRecommendations = recommendJobs(skills, effectiveCGPA);
  const courseRecommendations = recommendCourses(skills);
  const careerPath = recommendCareerPath(category);
  const higherStudies = getHigherStudiesRecommendations(effectiveCGPA);

  // Determine strength areas
  const strengths = [];
  if (skills.programming?.length > 0) strengths.push("Technical Programming");
  if (skills.data_science?.length > 0) strengths.push("Data Science");
  if (skills.soft_skills?.length > 0) strengths.push("Soft Skills");
  if (skills.management?.length > 0 || skills.project_management?.length > 0) {
    strengths.push("Management");
  }

  // Actionable next steps
  const nextSteps = [];
  
  if (jobRecommendations.length > 0) {
    nextSteps.push({
      priority: "High",
      action: `Apply for ${jobRecommendations[0].title} positions`,
    });
  }
  
  if (courseRecommendations.length > 0) {
    nextSteps.push({
      priority: "Medium",
      action: `Complete ${courseRecommendations[0].title} course`,
    });
  }
  
  if (effectiveCGPA >= 7.0) {
    nextSteps.push({
      priority: "Medium",
      action: "Consider higher studies (M.Tech/MBA)",
    });
  }
  
  nextSteps.push({
    priority: "Low",
    action: "Build portfolio with projects",
  });

  return {
    success: true,
    recommendations: {
      jobs: jobRecommendations,
      courses: courseRecommendations,
      careerPath,
      higherStudies,
      nextSteps,
      profile: {
        strengths,
        category: category || "General",
        cgpa: effectiveCGPA,
      },
      analysis: {
        jobMatchCount: jobRecommendations.length,
        courseCount: courseRecommendations.length,
        careerPathLength: careerPath.length,
      },
    },
  };
}

/**
 * Quick recommendation from keywords
 * @param {Array} keywords - Extracted keywords
 * @returns {Object} Quick recommendations
 */
function quickRecommend(keywords) {
  // Build a simple skills object from keywords
  const skills = {
    programming: keywords.filter((k) =>
      ["python", "java", "javascript", "code", "programming"].some((w) =>
        k.keyword.includes(w)
      )
    ),
    data_science: keywords.filter((k) =>
      ["machine learning", "data", "ai", "analytics"].some((w) =>
        k.keyword.includes(w)
      )
    ),
    web_development: keywords.filter((k) =>
      ["html", "css", "react", "web", "frontend"].some((w) =>
        k.keyword.includes(w)
      )
    ),
    soft_skills: keywords.filter((k) =>
      ["leadership", "teamwork", "communication"].some((w) =>
        k.keyword.includes(w)
      )
    ),
  };

  const jobRecommendations = recommendJobs(skills, 0);
  const courseRecommendations = recommendCourses(skills);

  return {
    jobs: jobRecommendations.slice(0, 3),
    courses: courseRecommendations.slice(0, 3),
  };
}

module.exports = {
  recommendJobs,
  recommendCourses,
  recommendCareerPath,
  getHigherStudiesRecommendations,
  generateRecommendations,
  quickRecommend,
};
