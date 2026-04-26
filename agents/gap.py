def analyze_gap(required_skills, assessments):
    strong = []
    weak = []
    missing = []

    assessed_map = {a["skill"]: a for a in assessments}

    for skill in required_skills:
        if skill not in assessed_map:
            missing.append(skill)
        else:
            score = assessed_map[skill]["score"]
            if score >= 7:
                strong.append(skill)
            else:
                weak.append(skill)

    return {
        "strong": strong,
        "weak": weak,
        "missing": missing
    }