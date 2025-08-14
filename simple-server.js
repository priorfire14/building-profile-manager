import express from 'express';
import multer from 'multer';
import { spawn } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { join } from 'path';

const app = express();

// Configure multer for PDF uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    console.log('File filter check:', file.mimetype, file.originalname);
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files allowed'), false);
    }
  }
});

// Serve the test HTML file
app.get('/', (req, res) => {
  res.sendFile(join(process.cwd(), 'test-upload.html'));
});

// Test endpoint for PDF parsing
app.post('/api/equipment/parse-pdf', upload.single('pdf'), async (req, res) => {
  try {
    console.log('=== PDF Upload Request ===');
    console.log('File received:', !!req.file);
    
    if (req.file) {
      console.log('File details:', {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        bufferLength: req.file.buffer?.length,
        hasBuffer: !!req.file.buffer
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!req.file.buffer) {
      return res.status(400).json({ error: 'No file buffer received' });
    }

    // Try to extract text using PyPDF2
    const tempPath = join(process.cwd(), `temp_${Date.now()}.pdf`);
    writeFileSync(tempPath, req.file.buffer);
    
    const python = spawn('python3', ['-c', `
import sys
try:
    import PyPDF2
    with open('${tempPath}', 'rb') as file:
        reader = PyPDF2.PdfReader(file)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\\n"
        print(text)
except ImportError:
    print("PyPDF2 not available, using simple text extraction", file=sys.stderr)
    with open('${tempPath}', 'rb') as file:
        print(f"PDF file size: {len(file.read())} bytes")
except Exception as e:
    print(f"Error: {e}", file=sys.stderr)
    sys.exit(1)
`]);
    
    let output = '';
    let error = '';
    
    python.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    python.stderr.on('data', (data) => {
      error += data.toString();
    });
    
    python.on('close', (code) => {
      // Clean up temp file
      try { unlinkSync(tempPath); } catch (e) {}
      
      if (code !== 0) {
        console.error('Python error:', error);
        return res.status(500).json({ error: 'PDF parsing failed', details: error });
      }
      
      console.log('Extracted text length:', output.length);
      console.log('First 500 chars:', output.substring(0, 500));
      
      // Simple equipment detection
      const equipmentFound = [];
      const lines = output.split('\\n');
      
      for (const line of lines) {
        if (line.toLowerCase().includes('ahu') || 
            line.toLowerCase().includes('air handling') ||
            line.toLowerCase().includes('chiller') ||
            line.toLowerCase().includes('pump') ||
            line.toLowerCase().includes('boiler')) {
          equipmentFound.push(line.trim());
        }
      }
      
      res.json({
        success: true,
        fileInfo: {
          name: req.file.originalname,
          size: req.file.size,
          type: req.file.mimetype
        },
        textLength: output.length,
        equipmentLines: equipmentFound.slice(0, 20), // First 20 matches
        preview: output.substring(0, 1000)
      });
    });
    
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Test server running on http://localhost:${PORT}`);
  console.log('Open http://localhost:3001 to test PDF upload');
});