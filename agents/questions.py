from utils.llm_client import client

def generate_questions(skill: str):
    prompt = f"""
    Generate 3 technical interview questions for {skill}.
    Make them progressively harder:
    1. Basic
    2. Intermediate
    3. Advanced
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.5
    )

    return {
        "skill": skill,
        "questions": response.choices[0].message.content
    }