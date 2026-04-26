from utils.llm_client import client

def generate_plan(strong, weak, missing):
    prompt = f"""
    Create a 4-week personalized learning plan.

    Candidate:
    Strong skills: {strong}
    Weak skills: {weak}
    Missing skills: {missing}

    Include:
    - Daily breakdown
    - Resources (YouTube, docs, courses)
    - Time per day
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.5
    )

    return {
        "plan": response.choices[0].message.content
    }