import pdf from 'pdf-parse/lib/pdf-parse.js';

export async function extractTextFromPDF(buffer) {
  try {
    const data = await pdf(buffer);
    return data.text || '';
  } catch (error) {
    console.error('PDF parse error:', error.message);
    throw new Error('Failed to parse PDF file');
  }
}
