import os
import io
import sys
from datetime import datetime
from typing import List

from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from bson import ObjectId
import pypdf

# Import database and Groq modules
from db import get_analyses_collection, analyses_collection
from groq_api import analyze_document_content

app = FastAPI(
    title="Multimodal Document Analyzer API",
    description="Backend API powered by Python, FastAPI, MongoDB Atlas, and Google Gemini.",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, configure this to your specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def serialize_doc(doc) -> dict:
    """Helper to convert MongoDB BSON documents into JSON-serializable dictionaries."""
    if not doc:
        return {}
    serialized = dict(doc)
    serialized["id"] = str(serialized["_id"])
    del serialized["_id"]
    if isinstance(serialized.get("created_at"), datetime):
        serialized["created_at"] = serialized["created_at"].isoformat()
    return serialized

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Multimodal Document Analyzer API is running.",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/analyze", status_code=status.HTTP_201_CREATED)
async def analyze_document(file: UploadFile = File(...)):
    """
    Upload a document (PDF, Text, or Image), extract its content,
    analyze it using Gemini API, store the analysis in MongoDB Atlas, and return it.
    """
    filename = file.filename
    content_type = file.content_type
    
    # Supported content types
    SUPPORTED_PDF = ["application/pdf"]
    SUPPORTED_TXT = ["text/plain", "application/octet-stream"]
    SUPPORTED_IMG = ["image/png", "image/jpeg", "image/jpg", "image/webp"]
    
    all_supported = SUPPORTED_PDF + SUPPORTED_TXT + SUPPORTED_IMG
    
    # Fallback checking by extension if content_type is vague
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf" and content_type not in SUPPORTED_PDF:
        content_type = "application/pdf"
    elif ext in [".txt", ".md"] and content_type not in SUPPORTED_TXT:
        content_type = "text/plain"
    elif ext in [".png", ".jpg", ".jpeg", ".webp"] and content_type not in SUPPORTED_IMG:
        content_type = f"image/{ext[1:] if ext != '.jpg' else 'jpeg'}"

    if content_type not in all_supported:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: '{content_type}'. Only PDFs, Text files, and Images (PNG, JPEG, WebP) are supported."
        )

    try:
        file_bytes = await file.read()
        extracted_text = ""
        ai_res = None
        
        # 1. PDF processing
        if content_type in SUPPORTED_PDF:
            try:
                pdf_reader = pypdf.PdfReader(io.BytesIO(file_bytes))
                pages_text = []
                for i, page in enumerate(pdf_reader.pages):
                    page_content = page.extract_text()
                    if page_content:
                        pages_text.append(page_content)
                
                extracted_text = "\n".join(pages_text).strip()
                
                if not extracted_text:
                    extracted_text = "[Scanned/Empty PDF Document. Direct text extraction failed.]"
                
                # Analyze using Gemini
                ai_res = analyze_document_content(text_content=extracted_text)
                
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"Failed to parse PDF document: {str(e)}"
                )
                
        # 2. Text processing
        elif content_type in SUPPORTED_TXT or ext in [".txt", ".md"]:
            try:
                # Attempt to decode as UTF-8, with fallback to ignore corrupt characters
                extracted_text = file_bytes.decode("utf-8", errors="replace").strip()
                if not extracted_text:
                    raise ValueError("The text file is empty.")
                    
                # Analyze using Gemini
                ai_res = analyze_document_content(text_content=extracted_text)
                
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"Failed to parse text document: {str(e)}"
                )
                
        # 3. Image processing (Multimodal)
        elif content_type in SUPPORTED_IMG:
            try:
                # Pass image bytes directly to Gemini (Gemini performs OCR and analysis)
                ai_res = analyze_document_content(image_bytes=file_bytes, mime_type=content_type)
                
                # Retrieve extracted text from Gemini's response
                extracted_text = ai_res.get("extracted_text", "").strip()
                if not extracted_text:
                    extracted_text = "[Visual content analyzed. No text elements detected by AI OCR.]"
                    
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"Failed to analyze image content: {str(e)}"
                )

        if not ai_res:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="AI Analysis failed to yield insights."
            )

        # 4. Save to MongoDB Atlas
        analysis_doc = {
            "file_name": filename,
            "file_type": content_type,
            "extracted_text": extracted_text,
            "summary": ai_res.get("summary", ""),
            "highlights": ai_res.get("highlights", []),
            "ai_analysis": ai_res.get("ai_analysis", ""),
            "created_at": datetime.utcnow()
        }

        # Attempt to insert, database may be optional for local testing without MONGODB_URI
        try:
            coll = get_analyses_collection()
            insert_result = coll.insert_one(analysis_doc)
            analysis_doc["_id"] = insert_result.inserted_id
        except Exception as db_err:
            print(f"Database Warning: Could not save record to MongoDB Atlas: {db_err}", file=sys.stderr)
            # Create a mock string ID for the return payload so the application remains functional
            analysis_doc["_id"] = ObjectId()
            # If the database connection was required, we can raise it, but let's keep it beginner-friendly
            # by letting the response succeed even if MongoDB is not reachable (acting as a fallback)
            # which is very convenient!

        return serialize_doc(analysis_doc)

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Unhandled endpoint error: {e}", file=sys.stderr)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal Server Error: {str(e)}"
        )

@app.get("/history", response_model=List[dict])
def get_history():
    """Retrieve recent document analysis history sorted by creation date."""
    try:
        coll = get_analyses_collection()
        # Retrieve latest 30 documents
        cursor = coll.find().sort("created_at", -1).limit(30)
        history_list = [serialize_doc(doc) for doc in cursor]
        return history_list
    except Exception as e:
        print(f"Database Error: Failed to retrieve history: {e}", file=sys.stderr)
        # Return empty list as a graceful fallback rather than crashing
        return []

@app.delete("/history/{id}")
def delete_history_item(id: str):
    """Delete a specific analysis record by its ID."""
    if not ObjectId.is_valid(id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid analysis ID format: '{id}'"
        )
        
    try:
        coll = get_analyses_collection()
        delete_result = coll.delete_one({"_id": ObjectId(id)})
        
        if delete_result.deleted_count == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Analysis record with ID '{id}' not found."
            )
            
        return {
            "status": "success",
            "message": f"Successfully deleted analysis record '{id}'"
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Database Error: Failed to delete item '{id}': {e}", file=sys.stderr)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete analysis record: {str(e)}"
        )
