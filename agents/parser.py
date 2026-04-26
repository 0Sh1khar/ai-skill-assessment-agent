from utils.llm_client import client
import json
import re

def extract_skills(resume_text: str, jd_text: str):
    prompt = f"""
    Extract skills from the resume and job description.

    Return STRICT JSON:
    {{
      "required_skills": [],
      "candidate_skills": []
    }}

    Job Description:
    {jd_text}

    Resume:
    {resume_text}
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )

    content = response.choices[0].message.content

    try:
        json_text = re.search(r'\{.*\}', content, re.DOTALL).group()
        return json.loads(json_text)
    except:
        return {"error": "Parsing failed", "raw": content}