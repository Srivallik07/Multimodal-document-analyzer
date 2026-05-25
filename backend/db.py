import os
import sys
from pymongo import MongoClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")

client = None
db = None
analyses_collection = None

if not MONGODB_URI:
    print("WARNING: MONGODB_URI environment variable is missing. Database operations will fail.", file=sys.stderr)
else:
    try:
        # Connect to MongoDB Atlas (with a 5-second timeout for server selection)
        client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
        
        # Ping the server to ensure we can connect
        client.admin.command('ping')
        
        # Retrieve the default database specified in the URI, or fallback to 'document_analyzer'
        try:
            db = client.get_default_database()
            if db is None:
                db = client["document_analyzer"]
        except Exception:
            db = client["document_analyzer"]
            
        analyses_collection = db["analyses"]
        print(f"Connected successfully to MongoDB Database: '{db.name}'")
    except Exception as e:
        print(f"CRITICAL: Failed to connect to MongoDB Atlas: {e}", file=sys.stderr)
        client = None
        db = None
        analyses_collection = None

def get_analyses_collection():
    """
    Helper function to get the analyses collection.
    Raises an error if the database connection was not established.
    """
    if analyses_collection is None:
        raise RuntimeError("MongoDB connection is not established. Please check your MONGODB_URI.")
    return analyses_collection
