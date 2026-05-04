from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import os

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

class DataPoint(BaseModel):
    date: str
    points_earned: float
    referrals: int = 0

class Request(BaseModel):
    history: List[DataPoint]
    token_price: float = 0.05

@app.post("/api/project")
async def project(req: Request):
    if len(req.history) < 3:
        return {"error": "Please upload at least 3 days of data."}
    
    # Simple trend math (lightweight, works on free servers)
    recent = [h.points_earned for h in req.history[-7:]]
    avg_daily = sum(recent) / len(recent)
    trend = (recent[-1] - recent[0]) / max(len(recent), 1)
    
    projections = []
    for i in range(1, 91):
        future_date = f"Day {i}"
        est = avg_daily + (trend * i)
        low = est * 0.8
        high = est * 1.2
        projections.append({
            "ds": future_date,
            "usd_estimate": round(est * req.token_price, 2),
            "usd_lower": round(low * req.token_price, 2),
            "usd_upper": round(high * req.token_price, 2)
        })
    
    insight = f"Your node averages ~{avg_daily:.0f} points/day. At ${req.token_price}/point, expect ~${projections[29]['usd_estimate']} in 30 days. Keep referrals active to boost growth."
    
    return {"status": "success", "projections": projections, "ai_insight": insight}
