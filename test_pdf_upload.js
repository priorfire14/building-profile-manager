// Quick test script to verify PDF upload functionality
const fs = require('fs');
const FormData = require('form-data');
const fetch = require('node-fetch');

async function testPDFUpload() {
  try {
    const pdfBuffer = fs.readFileSync('/tmp/test.pdf');
    console.log(`PDF file size: ${pdfBuffer.length} bytes`);
    
    const formData = new FormData();
    formData.append('pdf', pdfBuffer, {
      filename: 'test.pdf',
      contentType: 'application/pdf'
    });
    
    const response = await fetch('http://localhost:5000/api/equipment/parse-pdf', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.text();
    console.log('Response status:', response.status);
    console.log('Response:', result);
    
  } catch (error) {
    console.error('Test error:', error);
  }
}

testPDFUpload();