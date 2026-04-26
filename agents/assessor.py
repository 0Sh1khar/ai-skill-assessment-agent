from utils.llm_client import client
import json
import re

def assess_skill(skill: str, answers: list):
    prompt = f"""
    You are a technical interviewer.

    Skill: {skill}

    Candidate answers:
    {answers}

    Evaluate and return STRICT JSON:
    {{
      "skill": "{skill}",
      "score": 1-10,
      "level": "Beginner/Intermediate/Advanced",
      "strengths": [],
      "weaknesses": []
    }}
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3
    )

    content = response.choices[0].message.content

    try:
        json_text = re.search(r'\{.*\}', content, re.DOTALL).group()
        return json.loads(json_text)
    except:
        return {"error": "Parsing failed", "raw": content}