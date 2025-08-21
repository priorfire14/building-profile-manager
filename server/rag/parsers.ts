import * as fs from 'fs';
import * as path from 'path';
// Dynamic import to avoid module loading issues
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

export interface ParsedContent {
  text: string;
  pages?: Array<{
    pageNumber: number;
    content: string;
  }>;
  sheets?: Array<{
    sheetName: string;
    content: string;
  }>;
}

export async function parseFile(filePath: string, mimeType: string): Promise<ParsedContent> {
  const fileBuffer = fs.readFileSync(filePath);
  
  switch (mimeType) {
    case 'application/pdf':
      return await parsePDF(fileBuffer);
    
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/msword':
      return await parseWordDocument(fileBuffer);
    
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    case 'application/vnd.ms-excel':
      return parseExcelFile(fileBuffer);
    
    case 'text/csv':
      return parseCSVFile(fileBuffer);
    
    default:
      throw new Error(`Unsupported file type: ${mimeType}`);
  }
}

async function parsePDF(buffer: Buffer): Promise<ParsedContent> {
  try {
    const pdf = (await import('pdf-parse')).default;
    const data = await pdf(buffer);
    
    // Extract page-by-page content if available
    const pages: Array<{ pageNumber: number; content: string }> = [];
    
    // For now, we'll use the full text - individual page extraction would require more complex PDF parsing
    const totalPages = data.numpages;
    const textPerPage = Math.ceil(data.text.length / totalPages);
    
    for (let i = 0; i < totalPages; i++) {
      const start = i * textPerPage;
      const end = Math.min((i + 1) * textPerPage, data.text.length);
      pages.push({
        pageNumber: i + 1,
        content: data.text.substring(start, end)
      });
    }
    
    return {
      text: data.text,
      pages
    };
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
}

async function parseWordDocument(buffer: Buffer): Promise<ParsedContent> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return {
      text: result.value
    };
  } catch (error) {
    console.error('Error parsing Word document:', error);
    throw new Error('Failed to parse Word document');
  }
}

function parseExcelFile(buffer: Buffer): ParsedContent {
  try {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    let fullText = '';
    const sheets: Array<{ sheetName: string; content: string }> = [];
    
    workbook.SheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName];
      const csvString = XLSX.utils.sheet_to_csv(worksheet);
      
      sheets.push({
        sheetName,
        content: csvString
      });
      
      fullText += `Sheet: ${sheetName}\n${csvString}\n\n`;
    });
    
    return {
      text: fullText,
      sheets
    };
  } catch (error) {
    console.error('Error parsing Excel file:', error);
    throw new Error('Failed to parse Excel file');
  }
}

function parseCSVFile(buffer: Buffer): ParsedContent {
  const text = buffer.toString('utf-8');
  return {
    text,
    sheets: [{
      sheetName: 'CSV Data',
      content: text
    }]
  };
}

export function getFileExtension(filename: string): string {
  return path.extname(filename).toLowerCase();
}

export function getMimeTypeFromExtension(extension: string): string {
  const mimeTypes: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xls': 'application/vnd.ms-excel',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.csv': 'text/csv'
  };
  
  return mimeTypes[extension] || 'application/octet-stream';
}