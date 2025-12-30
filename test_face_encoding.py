import face_recognition
import sys
import json

# --- Replace these with your test images ---
id_image_path = "uploads/verification/ID_41_1759053799.jpg"
selfie_image_path = "uploads/verification/SELFIE_41_1759046478.jpg"

try:
    # Load images
    id_image = face_recognition.load_image_file(id_image_path)
    selfie_image = face_recognition.load_image_file(selfie_image_path)

    # Get face encodings
    id_encodings = face_recognition.face_encodings(id_image)
    selfie_encodings = face_recognition.face_encodings(selfie_image)

    result = {
        "id_face_encoding": id_encodings[0].tolist() if id_encodings else None,
        "selfie_face_encoding": selfie_encodings[0].tolist() if selfie_encodings else None,
        "success": bool(id_encodings and selfie_encodings),
        "message": ""
    }

    if not id_encodings:
        result["message"] += "No face detected in ID image. "
    if not selfie_encodings:
        result["message"] += "No face detected in selfie image."

except Exception as e:
    result = {"success": False, "message": str(e)}

print(json.dumps(result))