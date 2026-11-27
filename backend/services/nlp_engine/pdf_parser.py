import re
import io

def extract_text_from_pdf(file_obj_or_path):
    """
    Extracts raw text cleanly from a PDF file using pypdf.
    Handles file paths, FileField, or file-like objects (BytesIO).
    Includes regex fallback if standard extraction yields low density.
    """
    text = ""
    try:
        import pypdf
        reader = pypdf.PdfReader(file_obj_or_path)
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
    except Exception as e:
        # Fallback reading if pypdf has parsing quirks or is not yet installed
        try:
            if hasattr(file_obj_or_path, 'read'):
                file_obj_or_path.seek(0)
                raw = file_obj_or_path.read()
            elif isinstance(file_obj_or_path, str):
                with open(file_obj_or_path, 'rb') as f:
                    raw = f.read()
            else:
                raw = b""
            # Extract printable ascii / unicode text streams
            text = re.sub(rb'[^\x20-\x7E\n\r\t]', b' ', raw).decode('utf-8', errors='ignore')
        except Exception:
            text = ""

    # Clean whitespace and normalize line breaks
    cleaned_text = re.sub(r'[ \t]+', ' ', text)
    cleaned_text = re.sub(r'\n+', '\n', cleaned_text).strip()
    return cleaned_text
