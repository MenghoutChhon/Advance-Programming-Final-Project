from typing import List
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import sys

# Import from main.py
from app.main import NerIn, NerOut, EntityOut, ner as main_ner, model, load_artifacts

app = FastAPI(title="Khmer NER API")

# Load artifacts immediately when module is imported
print("Loading NER model artifacts...", file=sys.stderr)
try:
    load_artifacts()
    print("NER model loaded successfully!", file=sys.stderr)
except Exception as e:
    print(f"Error loading NER model: {e}", file=sys.stderr)
    import traceback
    traceback.print_exc(file=sys.stderr)


class NERRequest(BaseModel):
    text: str


class NERResponse(BaseModel):
    text: str
    entities: List[EntityOut]


@app.post("/predict", response_model=NERResponse)
async def predict(request: NERRequest):
    try:
        ner_in = NerIn(text=request.text)

        # Call the main NER function
        ner_out = main_ner(ner_in)

        return NERResponse(text=ner_out.text, entities=ner_out.entities)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health():
    # Import model fresh to check if it's loaded
    from app import main
    return {"status": "healthy", "model_loaded": main.model is not None}
