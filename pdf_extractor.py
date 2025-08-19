import PyPDF2
import sys
import pdfplumber

def extract_with_pypdf2(file_path):
    try:
        with open(file_path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            text = ''
            for page in reader.pages:
                text += page.extract_text()
            return text
    except Exception as e:
        return None

def extract_with_pdfplumber(file_path):
    try:
        import pdfplumber
        with pdfplumber.open(file_path) as pdf:
            text = ''
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + '\n'
            return text
    except Exception as e:
        return None

# Try pdfplumber first (better text extraction), fallback to PyPDF2
text = extract_with_pdfplumber(sys.argv[1])
if not text or len(text.strip()) < 100:
    text = extract_with_pypdf2(sys.argv[1])

print(text or "No text extracted")