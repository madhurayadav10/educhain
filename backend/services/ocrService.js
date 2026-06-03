/**
 * OCR Service for EduChain
 * Extracts text from uploaded documents using Tesseract.js
 */

const Tesseract = require("tesseract.js");

/**
 * Extract text from an image file using OCR
 * @param {string} filePath - Path to the image file
 * @returns {Promise<{success: boolean, text: string, error: string}>}
 */
async function extractTextFromImage(filePath) {
  try {
    const result = await Tesseract.recognize(filePath, "eng", {
      logger: (m) => {
        if (m.status === "recognizing text") {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    const text = result.data.text.trim();
    
    if (!text || text.length < 10) {
      return {
        success: false,
        text: "",
        error: "No readable text found in image",
      };
    }

    return {
      success: true,
      text,
      confidence: result.data.confidence,
      words: result.data.words?.length || 0,
      error: "",
    };
  } catch (error) {
    return {
      success: false,
      text: "",
      error: error.message,
    };
  }
}

/**
 * Extract text from multiple images and combine
 * @param {string[]} filePaths - Array of image file paths
 * @returns {Promise<{success: boolean, text: string, error: string}>}
 */
async function extractTextFromMultipleImages(filePaths) {
  try {
    const results = await Promise.all(
      filePaths.map((filePath) => extractTextFromImage(filePath))
    );

    const combinedText = results
      .filter((r) => r.success)
      .map((r) => r.text)
      .join("\n\n");

    if (!combinedText) {
      return {
        success: false,
        text: "",
        error: "No text could be extracted from any image",
      };
    }

    return {
      success: true,
      text: combinedText,
      error: "",
    };
  } catch (error) {
    return {
      success: false,
      text: "",
      error: error.message,
    };
  }
}

/**
 * Analyze extracted text for key information
 * @param {string} text - Extracted text
 * @returns {Object} Extracted information
 */
function analyzeExtractedText(text) {
  const lines = text.split("\n").filter((line) => line.trim());
  
  // Extract potential names (capitalized words)
  const nameRegex = /[A-Z][a-z]+ [A-Z][a-z]+/g;
  const names = text.match(nameRegex) || [];
  
  // Extract email addresses
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emails = text.match(emailRegex) || [];
  
  // Extract phone numbers
  const phoneRegex = /(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const phones = text.match(phoneRegex) || [];
  
  // Extract dates
  const dateRegex = /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/g;
  const dates = text.match(dateRegex) || [];
  
  // Extract grades/marks (percentage pattern)
  const gradeRegex = /\d{1,3}%/g;
  const grades = text.match(gradeRegex) || [];
  
  // Extract CGPA
  const cgpaRegex = /CGPA[\s:]*\d{1,2}\.?\d{0,2}/gi;
  const cgpa = text.match(cgpaRegex) || [];
  
  // Extract years
  const yearRegex = /(20\d{2}|19\d{2})/g;
  const years = text.match(yearRegex) || [];
  
  // Determine document type
  let documentType = "Unknown";
  const lowerText = text.toLowerCase();
  
  if (
    lowerText.includes("certificate") ||
    lowerText.includes("certification")
  ) {
    documentType = "Certificate";
  } else if (
    lowerText.includes("marksheet") ||
    lowerText.includes("transcript") ||
    lowerText.includes("grade")
  ) {
    documentType = "Marksheet";
  } else if (lowerText.includes("degree") || lowerText.includes("bachelor")) {
    documentType = "Degree Certificate";
  } else if (lowerText.includes("id card") || lowerText.includes("identity")) {
    documentType = "ID Card";
  } else if (lowerText.includes("resume") || lowerText.includes("curriculum")) {
    documentType = "Resume";
  }

  return {
    success: true,
    documentType,
    extractedInfo: {
      names: [...new Set(names)],
      emails: [...new Set(emails)],
      phones: [...new Set(phones)],
      dates: [...new Set(dates)],
      grades: [...new Set(grades)],
      cgpa: [...new Set(cgpa)],
      years: [...new Set(years)],
      lineCount: lines.length,
    },
  };
}

/**
 * Simple text extraction wrapper (fallback for text files)
 * @param {string} content - Text content
 * @returns {Object} Extracted information
 */
function extractFromTextContent(content) {
  return analyzeExtractedText(content);
}

module.exports = {
  extractTextFromImage,
  extractTextFromMultipleImages,
  analyzeExtractedText,
  extractFromTextContent,
};
