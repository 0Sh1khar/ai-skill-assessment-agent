from fastapi import FastAPI
from agents.parser import extract_skills
from agents.questions import generate_questions
from agents.assessor import assess_skill
from agents.gap import analyze_gap
from agents.planner import generate_plan

app = FastAPI()

@app.get("/")
def home():
    return {"message": "Skill Assessment API running"}

@app.post("/analyze")
async def analyze(data: dict):
    return extract_skills(data.get("resume"), data.get("jd"))

@app.post("/questions")
async def questions(data: dict):
    return generate_questions(data.get("skill"))

@app.post("/assess")
async def assess(data: dict):
    return assess_skill(data.get("skill"), data.get("answers"))

@app.post("/gap")
async def gap(data: dict):
    return analyze_gap(data.get("required_skills"), data.get("assessments"))

@app.post("/plan")
async def plan(data: dict):
    return generate_plan(
        data.get("strong"),
        data.get("weak"),
        data.get("missing")
    )