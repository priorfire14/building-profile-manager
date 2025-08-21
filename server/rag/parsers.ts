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
    // Use Python pdfplumber package via child process since it's more reliable
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);
    const fs = await import('fs');
    const path = await import('path');
    const os = await import('os');

    // Create a temporary file
    const tempDir = os.tmpdir();
    const tempFileName = `pdf_${Date.now()}_${Math.random().toString(36).substring(7)}.pdf`;
    const tempFilePath = path.join(tempDir, tempFileName);
    
    try {
      // Write buffer to temporary file
      fs.writeFileSync(tempFilePath, buffer);
      
      // Use Python pdfplumber to extract text
      const pythonScript = `
import pdfplumber
import sys
import json

try:
    with pdfplumber.open("${tempFilePath}") as pdf:
        pages = []
        full_text = ""
        
        for i, page in enumerate(pdf.pages):
            page_text = page.extract_text() or ""
            pages.append({
                "pageNumber": i + 1,
                "content": page_text
            })
            full_text += page_text + "\\n\\n"
        
        result = {
            "text": full_text.strip(),
            "pages": pages
        }
        print(json.dumps(result))
        
except Exception as e:
    print(json.dumps({"error": str(e)}))
`;
      
      // Use timeout to prevent hanging
      const { stdout, stderr } = await Promise.race([
        execAsync(`timeout 30s python3 -c "${pythonScript.replace(/"/g, '\\"')}"`),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('PDF processing timeout')), 35000)
        )
      ]);
      
      if (stderr && stderr.includes('Error')) {
        throw new Error(stderr);
      }
      
      const result = JSON.parse(stdout);
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      // Limit content size to prevent memory issues
      const maxContentLength = 100000; // 100KB per PDF
      let text = result.text || '';
      if (text.length > maxContentLength) {
        text = text.substring(0, maxContentLength) + '...\n[Content truncated due to size limits]';
      }
      
      return {
        text,
        pages: (result.pages || []).map((page: any) => ({
          ...page,
          content: page.content?.length > 10000 ? 
            page.content.substring(0, 10000) + '...' : 
            page.content
        }))
      };
      
    } finally {
      // Clean up temporary file
      try {
        fs.unlinkSync(tempFilePath);
      } catch (cleanupError) {
        console.warn('Could not clean up temporary PDF file:', cleanupError);
      }
    }
    
  } catch (error) {
    console.error('Error parsing PDF with pdfplumber:', error);
    
    // Fallback: return a helpful message instead of crashing
    return {
      text: 'PDF content could not be extracted. This may be a scanned PDF or have complex formatting. Please try converting to Word or text format.',
      pages: [{
        pageNumber: 1,
        content: 'PDF parsing failed - please try a different format'
      }]
    };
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