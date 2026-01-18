import json
import os
from pathlib import Path
from typing import List

import torch
import sentencepiece as spm
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from app.model_def import GRULanguageModel
from app.normalize import normalize_khmer

app = FastAPI(title="Khmer Language Model API")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
CHECKPOINT_PATH = Path("artifacts/best_gru.pt")
LFS_POINTER_PREFIX = b"version https://git-lfs.github.com/spec/v1"


class PredictionRequest(BaseModel):
    text: str
    top_k: int = 5


class PredictionResponse(BaseModel):
    suggestions: List[str]


def ensure_checkpoint_file(path: Path):
    """Ensure the checkpoint is the real artifact (not a Git LFS pointer)."""
    try:
        with path.open("rb") as fp:
            header = fp.read(len(LFS_POINTER_PREFIX))
    except FileNotFoundError as exc:
        raise RuntimeError(
            f"Checkpoint file {path} is missing; download it before starting the ML service."
        ) from exc

    if header == LFS_POINTER_PREFIX:
        raise RuntimeError(
            f"{path} contains a Git LFS pointer instead of the real checkpoint. "
            "Install Git LFS and run `git lfs pull`, or copy the full artifact into "
            "artifacts before starting the service."
        )


# Load config
with open("artifacts/config.json", "r", encoding="utf-8") as f:
    cfg = json.load(f)

# Load SentencePiece
sp = spm.SentencePieceProcessor()
sp.load("artifacts/sentencepiece.model")

ensure_checkpoint_file(CHECKPOINT_PATH)

# Load model
model = GRULanguageModel(
    vocab_size=cfg["vocab_size"],
    emb_dim=cfg["emb_dim"],
    hid_dim=cfg["hid_dim"],
    n_layers=cfg["n_layers"],
    dropout=cfg["dropout"],
    pad_id=cfg["pad_id"],
)
checkpoint = torch.load(CHECKPOINT_PATH, map_location=DEVICE)
# Handle both direct state dict and wrapped checkpoint formats
if isinstance(checkpoint, dict) and "model" in checkpoint:
    model.load_state_dict(checkpoint["model"])
else:
    model.load_state_dict(checkpoint)
model.to(DEVICE)
model.eval()


@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    try:
        text = normalize_khmer(request.text)

        # Tokenize
        tokens = sp.encode(text, out_type=int)
        if not tokens:
            return PredictionResponse(suggestions=[])

        # Convert to tensor
        input_tensor = torch.LongTensor([tokens]).to(DEVICE)

        with torch.no_grad():
            logits, _ = model(input_tensor)
            last_token_logits = logits[0, -1, :]
            top_k_indices = torch.topk(last_token_logits, min(request.top_k, last_token_logits.size(0)))[1]
            suggestions = [sp.decode([idx.item()]) for idx in top_k_indices]

        return PredictionResponse(suggestions=suggestions)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health():
    return {"status": "healthy"}
