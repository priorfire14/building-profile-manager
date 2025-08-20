import express from 'express';
import multer from 'multer';
import { join } from 'path';

const app = express();

// Simple multer setup for testing
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `test-${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

app.post('/test-upload', upload.single('file'), (req, res) => {
  console.log('File received:', req.file);
  res.json({ success: true, file: req.file });
});

app.listen(3001, () => {
  console.log('Test server on port 3001');
});