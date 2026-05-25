import os
import json
import base64
import sys
from groq import Groq
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    print("WARNING: GROQ_API_KEY is not set in environment variables. Groq calls will fail.", file=sys.stderr)

client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

def analyze_document_content(text_content: str = None, image_bytes: bytes = None, mime_type: str = None) -> dict:
    """
    Analyzes document content using the Groq API (Llama 3 Vision or Text models).
    Returns a dictionary containing summary, highlights, ai_analysis, and extracted_text.
    """
    if not client:
        raise ValueError("Groq API Key is missing. Please configure GROQ_API_KEY in your environment.")

    prompt = """
    You are an expert document analyzer and researcher. Your task is to analyze the provided document content and extract rich, structured insights in simple language.
    
    Provide the following sections:
    1. A concise, elegant summary (3-4 sentences) summarizing the main purpose and content of the document.
    2. A list of 4-7 key highlights, takeaways, or action items from the document in clear, concise bullet points.
    3. An in-depth, comprehensive AI analysis detailing key sections, themes, findings, potential implications, and expert insights.
    4. For images/multimodal content: Perform OCR to extract all readable text. If purely visual, provide a detailed description.
    
    You MUST respond with a single, valid JSON object that contains the following keys exactly:
    {
      "summary": "Concise summary text",
      "highlights": [
        "Key highlight 1",
        "Key highlight 2"
      ],
      "ai_analysis": "Detailed analysis in markdown format",
      "extracted_text": "Extracted OCR text or detailed visual elements description"
    }
    
    Ensure all JSON keys and values are correctly escaped. Do not output anything other than the JSON object. Do not wrap the output in markdown code blocks.
    """

    messages = []
    
    if image_bytes and mime_type:
        model = "llama-3.2-11b-vision-preview"
        base64_image = base64.b64encode(image_bytes).decode('utf-8')
        messages.append({
            "role": "user",
            "content": [
                {"type": "text", "text": prompt},
                {"type": "image_url", "image_url": {"url": f"data:{mime_type};base64,{base64_image}"}}
            ]
        })
        response_format = None
    elif text_content:
        model = "llama-3.3-70b-versatile"
        messages.append({
            "role": "user",
            "content": prompt + f"\n\n--- Document Content ---\n{text_content}"
        })
        response_format = {"type": "json_object"}
    else:
        raise ValueError("Either text_content or image_bytes must be provided for analysis.")

    try:
        completion = client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=0.2,
            response_format=response_format,
        )
        
        raw_response = completion.choices[0].message.content.strip()
        
        # Clean up Markdown JSON blocks if the model ignored instructions
        if raw_response.startswith("```json"):
            raw_response = raw_response[7:-3].strip()
        elif raw_response.startswith("```"):
            raw_response = raw_response[3:-3].strip()

        analysis_result = json.loads(raw_response)
        
        # Validation checks on keys
        required_keys = ["summary", "highlights", "ai_analysis", "extracted_text"]
        for key in required_keys:
            if key not in analysis_result:
                analysis_result[key] = "" if key != "highlights" else []
                
        return analysis_result

    except json.JSONDecodeError as e:
        print(f"Failed to parse JSON response from Groq: {raw_response if 'raw_response' in locals() else ''}")
        raise RuntimeError(f"Failed to decode AI response as structured JSON: {e}")
    except Exception as e:
        print(f"Error communicating with Groq API: {e}")
        raise RuntimeError(f"Groq API Analysis Error: {str(e)}")
