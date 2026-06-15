import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import joinedload

from models.users import User
from models.block import Block

# ---------------------------
# Feature weights
# ---------------------------
WEIGHTS = np.array([
    1, 1, 1, 1, 1, 1, 1, # ordinal (✨ NAYA: 2 naye 1s add kiye class_timing aur sleep_lighting ke liye)
    3,               # bed capacity (important)
    3,               # AC (important)
    2,               # bed style (bunker/flat)
    1, 1, 1          # personality
])

# ---------------------------
# GLOBAL MIN-MAX SCALER
# ---------------------------
# Order: [sleep, study, clean, cgpa, noise, class_timing, sleep_lighting]
GLOBAL_MIN = [0, 0, 0, 0.0, 0, 0, 0]       
GLOBAL_MAX = [2, 6, 2, 10.0, 2, 3, 3]      # ✨ NAYA: 3 aur 3 max limits set ki naye fields ke liye

ordinal_scaler = MinMaxScaler()
ordinal_scaler.fit([GLOBAL_MIN, GLOBAL_MAX])


# ---------------------------
# Preference → vector
# ---------------------------
def preference_to_vector(pref):

    # -------- ORDINAL FEATURES --------
    ordinal = [
        {"early": 0, "normal": 1, "late": 2}.get(pref.sleeping_time, 1),
        {"morning": 0, "afternoon": 1, "evening": 2, "night": 3, "late night": 4, "exam_only": 5, "flexible": 6}.get(pref.study_time, 2),
        {"low": 0, "medium": 1, "high": 2}.get(pref.cleanliness_level, 1),
        float(pref.cgpa) if pref.cgpa is not None else 5.0, # Safe fallback
        {"low": 0, "medium": 1, "high": 2}.get(pref.noise_tolerance, 1),
        
        # ✨ NAYA: Class Timing
        {"before_lunch": 0, "after_lunch": 1, "mixed": 2, "flexible": 3}.get(pref.class_timing, 2),
        
        # ✨ NAYA: Sleep Lighting
        {"zero_light": 0, "study_lamp": 1, "tubelight_ok": 2, "exam_only": 3}.get(pref.sleep_lighting, 1),
    ]

    # -------- APPLY MINMAX SCALER --------
    ordinal_scaled = ordinal_scaler.transform([ordinal])[0].tolist()

    # -------- BED CAPACITY --------
    bed_map = {
        "single": 1, "double": 2, "three": 3,
        "four": 4, "five": 5, "six": 6, "eight": 8
    }
    bed_capacity = bed_map.get(pref.bed_type, 2)
    bed_scaled = bed_capacity / 8.0  

    # -------- AC --------
    ac_value = 1.0 if pref.ac_nonac == "AC" else 0.0

    # -------- BED STYLE --------
    style_map = {"bunker": 1.0, "flat": 0.0}
    bed_style = style_map.get(pref.bed_style, 0.0)

    # -------- PERSONALITY --------
    personality_map = {
        "introvert": [1.0, 0.0, 0.0],
        "extrovert": [0.0, 1.0, 0.0],
        "ambivert": [0.0, 0.0, 1.0]
    }
    personality_vec = personality_map.get(pref.personality, [1.0, 0.0, 0.0])

    # -------- FINAL VECTOR --------
    vector = np.array(
        ordinal_scaled +
        [bed_scaled, ac_value, bed_style] +
        personality_vec
    )

    # -------- APPLY WEIGHTS --------
    vector = vector * WEIGHTS

    return vector


# ---------------------------
# MATCH FUNCTION
# ---------------------------
def match(db, user_id: int, k:int =10):

    user = db.query(User).options(joinedload(User.preference)).filter(User.id == user_id).first()

    if not user or not user.preference:
        return []

    # -------- BLOCKED USERS --------
    blocked_users = db.query(Block).filter(
        (Block.blocker_id == user_id) | (Block.blocked_id == user_id)
    ).all()

    blocked_ids = {b.blocker_id for b in blocked_users} | {b.blocked_id for b in blocked_users}

    # -------- CANDIDATES --------
    query = db.query(User).options(joinedload(User.preference)).filter(
        User.id != user_id,
        User.gender == user.gender,
        User.counseling_phase == user.counseling_phase, # Phase filter
        User.is_active == True
    )

    
    
    if blocked_ids:
        query = query.filter(~User.id.in_(blocked_ids))
        
    others = query.all()

    if not others:
        return []

    # -------- USER VECTOR --------
    user_vec = preference_to_vector(user.preference)

    other_vecs = []
    valid_users = []

    for other in others:
        if not other.preference:
            continue

        vec = preference_to_vector(other.preference)
        other_vecs.append(vec)
        valid_users.append(other)

    if not other_vecs:
        return []

    other_vecs = np.array(other_vecs)

    # -------- COSINE SIMILARITY --------
    sims = cosine_similarity(user_vec.reshape(1, -1), other_vecs)[0]

    results = []

    for other, sim in zip(valid_users, sims):

        # -------- REASONS --------
        reasons = []

        if user.preference.sleeping_time == other.preference.sleeping_time:
            reasons.append("Similar sleeping time")

        if user.preference.study_time == other.preference.study_time:
            reasons.append("Similar study time")
        elif "flexible" in [user.preference.study_time, other.preference.study_time]:
            reasons.append("Compatible study time (Flexible)")

        # ✨ NAYA: Class Timing Reasons
        if user.preference.class_timing == other.preference.class_timing:
            reasons.append("Similar class schedule")
        elif "flexible" in [user.preference.class_timing, other.preference.class_timing]:
            reasons.append("Compatible class schedule (Flexible)")

        # ✨ NAYA: Sleep Lighting Reasons
        if user.preference.sleep_lighting == other.preference.sleep_lighting:
            reasons.append("Similar lighting preference")
        elif "tubelight_ok" in [user.preference.sleep_lighting, other.preference.sleep_lighting]:
            reasons.append("Compatible lighting (Adjustable)")

        if user.preference.cleanliness_level == other.preference.cleanliness_level:
            reasons.append("Similar cleanliness level")

        if abs(user.preference.cgpa - other.preference.cgpa) <= 0.5:
            reasons.append("Similar CGPA")

        if user.preference.noise_tolerance == other.preference.noise_tolerance:
            reasons.append("Similar noise tolerance")

        if user.preference.bed_type == other.preference.bed_type:
            reasons.append("Same room capacity")

        if user.preference.ac_nonac == other.preference.ac_nonac:
            reasons.append("Same AC preference")

        if user.preference.bed_style == other.preference.bed_style:
            reasons.append("Same bed style")

        if user.preference.personality == other.preference.personality:
            reasons.append("Similar personality")

        if user.block == other.block:
            reasons.append("Same hostel block")

        # -------- MODIFIERS --------
        
        # Block Boost
        if user.block == other.block:
            sim *= 1.05

        # 🔥 FIXED: Removed the buggy `sim += len(reasons) * 0.07`

        # HARD PENALTIES
        HIGH = 0.75
        if user.preference.ac_nonac != other.preference.ac_nonac:
            sim *= HIGH  

        if user.preference.bed_type != other.preference.bed_type:
            sim *= HIGH  

        # penalize no match
        if len(reasons) == 0:
            sim *= 0.85  

        # clamp
        sim = min(sim, 1.0)

        results.append({
            "user": other,
            "similarity": round(float(sim), 3),
            "reasons": reasons
        })

    # -------- SORT --------
    results.sort(key=lambda x: x["similarity"], reverse=True)

    return results[:k]