// ===================================
// Email Extraction Utility
// ===================================

/**
 * Extract email address from resume text
 * @param {string} text - The text content from resume
 * @returns {string|null} - Extracted email or null
 */
function extractEmailFromText(text) {
    if (!text) return null;

    // Email regex pattern
    const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
    const matches = text.match(emailRegex);

    if (matches && matches.length > 0) {
        // Return the first email found
        return matches[0].toLowerCase();
    }

    return null;
}

/**
 * Extract email from PDF using PDF.js
 * @param {File} file - The PDF file
 * @returns {Promise<string|null>} - Extracted email or null
 */
async function extractEmailFromPDF(file) {
    try {
        // This requires PDF.js library to be loaded
        if (typeof pdfjsLib === 'undefined') {
            console.warn('PDF.js library not loaded. Cannot extract email from PDF.');
            return null;
        }

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        let fullText = '';

        // Extract text from all pages
        for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) { // Check first 3 pages only
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + ' ';
        }

        return extractEmailFromText(fullText);
    } catch (error) {
        console.error('Error extracting email from PDF:', error);
        return null;
    }
}

/**
 * Simple fallback: Extract email from filename if it contains one
 * @param {string} filename - The filename
 * @returns {string|null} - Extracted email or null
 */
function extractEmailFromFilename(filename) {
    return extractEmailFromText(filename);
}

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        extractEmailFromText,
        extractEmailFromPDF,
        extractEmailFromFilename
    };
}
