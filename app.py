import cv2
import json
import numpy as np
import os
import time
from flask import Flask, request, jsonify
import pytesseract
# Palitan ito base sa iyong Tesseract installation path
pytesseract.pytesseract.tesseract_cmd = "/usr/bin/tesseract"
import mysql.connector
from datetime import datetime
from flask_cors import CORS
import uuid
import re
from dateutil import parser as dateparser
from flask import session

# --- Configuration ---
# PALITAN ITO NG TAMA MONG CONFIGURATION
DB_CONFIG = {
    'host': 'localhost',
    'user': 'swaptayo_user',
    'password': 'Swaptayo2025@',
    'database': 'swaptayo_db'
}

# --- Helper Functions ---
def preprocess_image_for_ocr(image_path):
    # ... (same function) ...
    img = cv2.imread(image_path)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.bilateralFilter(gray, 11, 17, 17) # reduce noise
    gray = cv2.equalizeHist(gray) # better contrast
    gray = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 41, 10
    )
    kernel = np.ones((1, 1), np.uint8)
    gray = cv2.dilate(gray, kernel, iterations=1)
    gray = cv2.erode(gray, kernel, iterations=1)
    return gray

def preprocess_image_for_ocr_cv(image):
    """ Preprocess gamit ang raw image data (cv2 format) """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    gray = cv2.bilateralFilter(gray, 11, 17, 17)
    thresh = cv2.adaptiveThreshold(
        gray, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        11, 2
    )
    return thresh

def safe_value(value, default=""):
    """ Converts None or empty values to a safe default value for MySQL insertion. """
    if value is None or value == "":
        return default
    # Handle list/dict to string conversion if necessary, but here we assume primitive types
    if isinstance(value, (list, dict)):
        return json.dumps(value)
    return value

def get_db_connection():
    try:
        db = mysql.connector.connect(**DB_CONFIG)
        return db
    except mysql.connector.Error as err:
        print(f"[DB CONNECTION ERROR] {err}")
        return None

# Placeholder Extraction Functions
def extract_philhealth_number(text):
    match = re.search(r"\b\d{2}-\d{9}-\d\b", text)
    return match.group(0) if match else ""

def extract_last_name(text):
    match = re.search(r"([A-Z]+),\s*[A-Z\s]+", text)
    return match.group(1) if match else ""

def extract_first_name(text):
    match = re.search(r"[A-Z]+,\s*([A-Z]+)\s+[A-Z]+", text)
    return match.group(1) if match else ""

def extract_middle_name(text):
    match = re.search(r"[A-Z]+,\s*[A-Z]+\s+([A-Z]+)", text)
    return match.group(1) if match else ""

def extract_birthdate(text):
    match = re.search(r"(JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+\d{1,2},\s+\d{4}", text, re.IGNORECASE)
    if match:
        try:
            return dateparser.parse(match.group(0)).strftime("%Y-%m-%d")
        except:
            return match.group(0)
    return ""

def extract_address(text):
    lines = text.split("\n")
    addr_lines = []
    found_address = False
    for line in lines:
        if re.search(r"(LOT|BLK|PH|EXECUTIVE|MABUHAY)", line, re.IGNORECASE):
            found_address = True
        if found_address:
            addr_lines.append(line.strip())
    return " ".join(addr_lines).strip()


def extract_driver_license_fields(text):
    fields = {
        "dl_lastname": "",
        "dl_firstname": "",
        "dl_middlename": "",
        "dl_nationality": "",
        "dl_sex": "",
        "dl_birthdate": "",
        "dl_weight_kg": "",
        "dl_height_m": "",
        "dl_address": "",
        "dl_license_no": ""
    }
    clean = re.sub(r'\s+', ' ', text.upper())
    clean = clean.replace("‘", "'").replace("’", "'")
    match_name = re.search(r'([A-Z]+),\s*([A-Z\s]+)\s+([A-Z]{2,})', clean)
    if match_name:
        fields["dl_lastname"] = match_name.group(1).strip()
        fields["dl_firstname"] = match_name.group(2).strip()
        fields["dl_middlename"] = match_name.group(3).strip()
    match_info = re.search(r'([A-Z]{2,3})\s+([MF])\s*(\d{2,4}[-\/]?\d{2}[-\/]?\d{2,4})?', clean)
    if match_info:
        fields["dl_nationality"] = match_info.group(1).strip()
        fields["dl_sex"] = match_info.group(2).strip()
        if match_info.group(3):
            fields["dl_birthdate"] = match_info.group(3).strip()
    match_address = re.search(r'(?:ADDRESS|AADOUES)\s*[:\-]?\s*([A-Z0-9\s,.-]+?)\s+(?:LAGUNA|PHILIPPINES|VICON|LICENSE|DL)', clean)
    if match_address:
        fields["dl_address"] = match_address.group(1).strip()
    match_license = re.search(r'(\d{2,3}-\d{2}-\d{5,7})', clean)
    if match_license:
        fields["dl_license_no"] = match_license.group(1).strip()
    return fields


# --- Global Configurations & Model Loading ---
HAAR_CASCADE_PATH = "/var/www/swaptayo/haarcascade_frontalface_default.xml"
RECOGNIZER_PATH = "recognizer.yml"
ENROLLMENT_FOLDER = "enrolled_faces"
os.makedirs(ENROLLMENT_FOLDER, exist_ok=True)
VERIFY_THRESHOLD = 100 # Placeholder
ID_MATCH_THRESHOLD = 70 # Placeholder

app = Flask(__name__)
app.secret_key = 'super_secret_key_for_session_management'
CORS(app)


try:
    if not os.path.exists(HAAR_CASCADE_PATH):
        raise FileNotFoundError(f"Missing Haar Cascade file: {HAAR_CASCADE_PATH}")
    
    face_detector = cv2.CascadeClassifier(HAAR_CASCADE_PATH)
    if face_detector.empty():
        raise RuntimeError(f"❌ Failed to load Haar cascade from {HAAR_CASCADE_PATH}")
    else:
        print(f"✅ Haar cascade loaded from {HAAR_CASCADE_PATH}")

    recognizer = cv2.face.LBPHFaceRecognizer.create()
    
    if os.path.exists(RECOGNIZER_PATH):
        recognizer.read(RECOGNIZER_PATH)
except Exception as e:
    face_detector = None
    recognizer = None

def compare_id_and_selfie(id_face_roi, selfie_face_roi):
    # ... (same function) ...
    try:
        temp_recognizer = cv2.face.LBPHFaceRecognizer.create()
        faces = [id_face_roi]
        labels = [99] 
        temp_recognizer.train(faces, np.array(labels))
        label, confidence = temp_recognizer.predict(selfie_face_roi)
        
        if label == 99 and confidence < ID_MATCH_THRESHOLD:
            return True, confidence, "ID and Selfie faces match closely."
        else:
            return False, confidence, "ID and Selfie faces do not match or confidence is too high."
            
    except Exception as e:
        print(f"[ERROR] ID vs Selfie comparison failed: {e}")
        return False, 100, f"Comparison failed due to error: {e}"

def verify_face(image_data, is_id=False):
    # ... (same function) ...
    if image_data is None:
        return False, 0, None, "Image data is None."

    try:
        if len(image_data.shape) < 3:
             gray = image_data
        else:
             gray = cv2.cvtColor(image_data, cv2.COLOR_BGR2GRAY)
    except Exception as e:
          print(f"[ERROR] Color conversion failed: {e}")
          return False, 0, None, "Failed to convert image to grayscale."

    faces = face_detector.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(100, 100)
    )
    
    if len(faces) == 0:
        return False, 0, None, f"Found 0 faces (expected 1)."
    
    if len(faces) > 1:
        if is_id:
            return False, 0, None, f"Rejected: Found {len(faces)} faces in ID (expected exactly 1). Please use a clear ID."
            
        faces = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
    
    if len(faces) == 0:
         return False, 0, None, f"Found 0 faces."

    (x, y, w, h) = faces[0]
    face_roi = gray[y:y+h, x:x+w]
    
    if is_id:
        return True, 0, face_roi, "ID face found."
    else:
        if recognizer is None or not os.path.exists(RECOGNIZER_PATH):
            return False, 0, face_roi, "Recognizer not initialized or file missing. Please train the model first."
            
        label, confidence = recognizer.predict(face_roi)
        
        if confidence > VERIFY_THRESHOLD:
            return False, confidence, face_roi, f"Verification failed. Confidence {confidence:.2f} is higher than threshold {VERIFY_THRESHOLD}. Model needs training or face doesn't match."
        
        is_match = (label == 1)
        
        return is_match, confidence, face_roi, f"Verification done. Label: {label}, Confidence: {confidence:.2f}"

def verify_identity_inner(user_id, id_image_path, selfie_image_path):
    # This is a wrapper for calling /verify internally
    # Simplified for the purpose of this file:
    # Sa Gate 2, dito mo gagamitin ang ID at Selfie paths para gawin ang face comparison.
    return {"message": "Gate 2 (Liveness/Match) will run after Gate 1 success."}

# --- FLASK ROUTE: GATE 1 (ID UPLOAD, FACE CHECK, OCR, DB UPDATE) ---
@app.route('/verify_id_gate1', methods=['POST'])
def verify_id_gate1():
    print("[DEBUG] form data:", request.form)
    print("[DEBUG] files:", request.files)

    try:
        id_type = request.form.get('selected_id_type')
        # Kinuha ang User ID mula sa session/form. ITO ang gagamitin sa UPDATE.
        user_id = session.get('user_id') or request.form.get('user_id')
        
        if not user_id:
            return jsonify({"success": False, "message": "User not logged in."}), 401
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT verified, status FROM user WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        cursor.close()
        conn.close()

        if user and (user['verified'] == 1 or user['status'] == 'VERIFIED'):
            return jsonify({
                "success": False,
                "message": "You are already verified. You cannot upload another ID."
            }), 403
        
        id_image = request.files.get("id_image")
        selfie_file = request.files.get('selfie_image')

        # === FIX 1: Initialize selfie_path to avoid NameError ===
        selfie_path = None
        
        if not id_type or not id_image:
            return jsonify({"success": False, "message": "Missing ID type or image."}), 400

        upload_dir = "uploads"
        os.makedirs(upload_dir, exist_ok=True)
        
        # Save ID Image (upload_path holds the ID path)
        upload_path = os.path.join(upload_dir, id_image.filename)
        id_image.save(upload_path)
        print(f"[DEBUG] Saved ID file to {upload_path}")

        # === FIX 2: Handle Selfie file upload and assign to selfie_path ===
        if selfie_file:
            # Gumamit ng unique filename para sa selfie
            selfie_filename = str(uuid.uuid4()) + "_" + selfie_file.filename
            selfie_path = os.path.join(upload_dir, selfie_filename)
            selfie_file.save(selfie_path)
            print(f"[DEBUG] Saved Selfie file to {selfie_path}")

        id_image_cv = cv2.imread(upload_path)
        if id_image_cv is None:
            return jsonify({"success": False, "message": "Failed to load image."}), 400

        # 1. Face Check
        id_face_found, _, id_face_roi, msg = verify_face(id_image_cv, is_id=True)
        if not id_face_found:
            return jsonify({"success": False, "message": f"No valid human face detected in ID. ({msg})"})

        # 2. OCR and ID Type Match
        preprocessed_image = preprocess_image_for_ocr_cv(id_image_cv) # Gamitin ang CV2 image
        text = pytesseract.image_to_string(preprocessed_image).upper()
        
        id_match = False
        cleaned_text = text.replace(" ", "").replace("\n", "")

        # ... (ID Type matching logic) ...
        if id_type.lower() == "philhealth":
            if any(k in cleaned_text for k in ["PHILHEALTH", "PHILHEALTHCARD", "PHILIPPINEHEALTHINSURANCE", "INSURANCECORPORATION"]):
                 id_match = True
        elif id_type.lower() in ["drivers_license", "driver/s license", "driver's license"]:
            dl_keywords = ["DRIVERSLICENSE", "DRIVER'SLICENSE", "DRIVERLICENSE", "DLNO", "DL", "LTO", "RESTRICTION"]
            dl_pattern = r"DRIVERS?LICENSE|DL\s*NO|LTO"
            if any(k in cleaned_text for k in dl_keywords) or re.search(dl_pattern, cleaned_text):
                 id_match = True
        
        if not id_match:
            return jsonify({"success": False, "message": "Uploaded ID does not match selected type"}), 200

        # 3. Database Check and Extraction
        db = get_db_connection()
        if db is None:
            return jsonify({"success": False, "message": "Database connection failed."}), 500

        cursor = db.cursor() 
        
        # SINIIGURO NA MAY EXISTING USER. KUNG WALA, HINDI MAGPUPUSH NG DATA.
        cursor.execute("SELECT id FROM user WHERE id = %s", (user_id,))
        existing_user = cursor.fetchone()
        if not existing_user:
            return jsonify({"success": False, "message": "User ID does not exist in database. Please log in first."}), 400

        extracted_fields = {}
        if id_type.lower() == "philhealth":
             extracted_fields = {
                 "philhealth_number": extract_philhealth_number(text),
                 "ph_lastname": extract_last_name(text),
                 "ph_firstname": extract_first_name(text),
                 "ph_middlename": extract_middle_name(text),
                 "ph_birthdate": extract_birthdate(text),
                 "ph_address": extract_address(text)
             }
        else: # Driver's License
             extracted_fields = extract_driver_license_fields(text)
        
        print(f"[DEBUG] Extracted fields: {extracted_fields}")

        # --- CHECK FOR DUPLICATE ID ---
        unique_id_value = ""
        if id_type.lower() == "philhealth":
            unique_id_value = extracted_fields.get("philhealth_number")
            cursor.execute("SELECT id FROM user WHERE philhealth_number=%s AND id!=%s", (unique_id_value, user_id))
        elif id_type.lower() in ["drivers_license", "driver/s license", "driver's license"]:
            unique_id_value = extracted_fields.get("dl_license_no")
            cursor.execute("SELECT id FROM user WHERE dl_license_no=%s AND id!=%s", (unique_id_value, user_id))

        duplicate_user = cursor.fetchone()
        if duplicate_user:
            cursor.close()
            db.close()
            return jsonify({
            "success": False,
            "message": f"This {id_type} ID is already linked to another account."
    })
# --- END DUPLICATE CHECK ---

        # ==================== CORE DB UPDATE LOGIC (GATE 1) ====================
        if id_type.lower() == "philhealth":
            update_query = """
                UPDATE user SET
                    id_type = %s,
                    id_image_path = %s,
                    philhealth_number = %s,
                    ph_lastname = %s,
                    ph_firstname = %s,
                    ph_middlename = %s,
                    ph_birthdate = %s,
                    ph_address = %s,
                    extracted_json = %s,
                    extracted_text = %s,
                    remarks = %s,
                    status = 'ID_UPLOADED', -- Added status to track progress
                    processed_at = NOW()
                WHERE id = %s 
            """
            update_values = (
                "PhilHealth",
                upload_path,
                safe_value(extracted_fields.get("philhealth_number")),
                safe_value(extracted_fields.get("ph_lastname")),
                safe_value(extracted_fields.get("ph_firstname")),
                safe_value(extracted_fields.get("ph_middlename")),
                safe_value(extracted_fields.get("ph_birthdate")),
                safe_value(extracted_fields.get("ph_address")),
                json.dumps(extracted_fields),
                text,
                "PhilHealth ID processed (OCR complete)",
                user_id # Ang user_id ang ginagamit sa WHERE clause
            )
        else:
            update_query = """
                UPDATE user SET
                    id_type = %s,
                    id_image_path = %s,
                    dl_lastname = %s,
                    dl_firstname = %s,
                    dl_middlename = %s,
                    dl_nationality = %s,
                    dl_sex = %s,
                    dl_birthdate = %s,
                    dl_weight_kg = %s,
                    dl_height_m = %s,
                    dl_address = %s,
                    dl_license_no = %s,
                    extracted_json = %s,
                    extracted_text = %s,
                    remarks = %s,
                    status = 'ID_UPLOADED', -- Added status to track progress
                    processed_at = NOW()
                WHERE id = %s
            """
            update_values = (
                "Driver’s License",
                upload_path,
                safe_value(extracted_fields.get("dl_lastname")),
                safe_value(extracted_fields.get("dl_firstname")),
                safe_value(extracted_fields.get("dl_middlename")),
                safe_value(extracted_fields.get("dl_nationality")),
                safe_value(extracted_fields.get("dl_sex")),
                safe_value(extracted_fields.get("dl_birthdate"), None),
                safe_value(extracted_fields.get("dl_weight_kg")),
                safe_value(extracted_fields.get("dl_height_m")),
                safe_value(extracted_fields.get("dl_address")),
                safe_value(extracted_fields.get("dl_license_no")),
                json.dumps(extracted_fields),
                text,
                "Driver’s License processed (OCR complete)",
                user_id # Ang user_id ang ginagamit sa WHERE clause
            )

        cursor.execute(update_query, update_values)
        db.commit()
        print(f"[DEBUG] Gate 1 DB Update: Rows affected: {cursor.rowcount}")
        cursor.close()
        db.close()
        # ==================== END CORE DB UPDATE LOGIC ====================

        # === FIX 3: Use the correctly defined selfie_path variable (upload_path is the ID path) ===
        # Simplified call for demonstration:
        gate2_result = verify_identity_inner(user_id, upload_path, selfie_path) 
        
        return jsonify({
            "success": True,
            "message": f"✅ Gate 1 Passed: Human face and {id_type.replace('_', ' ').title()} ID validated. Data saved to existing user record.",
            "extracted_text": text,
            "extracted_fields": extracted_fields,
            "gate2_result": gate2_result
        })

    except Exception as e:
        print("[DB ERROR]", e)
        return jsonify({"success": False, "message": f"Server error while verifying ID: {str(e)}"}), 500

# --- FLASK ROUTE: GATE 2 (FINAL SAVE/VERIFIED STATUS) ---
@app.route('/save_extracted_fields', methods=['POST'])
def save_extracted_fields():
    data = request.get_json()  # ✅ ito muna bago mag-print
    print("🧩 [DEBUG] Received user_id:", data.get('user_id'))
    print("🧩 [DEBUG] Received id_type:", data.get('id_type'))
    print("🧩 [DEBUG] Received extracted_fields:", data.get('extracted_fields'))

    user_id = data.get('user_id')
    id_type = data.get('id_type', '').strip().lower().replace("’", "'")
    extracted_fields = data.get('extracted_fields', {})

    if not user_id or not id_type:
        return jsonify({'success': False, 'message': 'Missing required data.'})

    conn = get_db_connection()
    if not conn:
        return jsonify({'success': False, 'message': 'Database connection failed.'})

    cursor = conn.cursor(dictionary=True)

    try:
        # ✅ Step 1: Check kung verified na
        cursor.execute("SELECT verified, status FROM user WHERE id = %s", (user_id,))
        user = cursor.fetchone()

        if user and (user['verified'] == 1 or user['status'] == 'VERIFIED'):
            print("⚠️ [DEBUG] User already verified:", user_id)
            return jsonify({'success': False, 'message': 'You are already verified.'})

        # ✅ Step 2: Proceed sa update kung hindi pa verified
        verified_status = 1
        status = 'VERIFIED'
        remarks = 'Verification successful.'

        if id_type == 'philhealth':
            query = """
                UPDATE user SET
                    ph_firstname = %s,
                    ph_lastname = %s,
                    ph_middlename = %s,
                    ph_birthdate = %s,
                    ph_address = %s,
                    philhealth_number = %s,
                    extracted_json = %s,
                    verified = %s,
                    status = %s,
                    remarks = %s,
                    processed_at = NOW()
                WHERE id = %s
            """
            values = (
                extracted_fields.get('ph_firstname'),
                extracted_fields.get('ph_lastname'),
                extracted_fields.get('ph_middlename'),
                extracted_fields.get('ph_birthdate'),
                extracted_fields.get('ph_address'),
                extracted_fields.get('philhealth_number'),
                json.dumps(extracted_fields),
                verified_status,
                status,
                remarks,
                user_id
            )

        elif id_type == "driver's license":
            query = """
                UPDATE user SET
                    dl_firstname = %s,
                    dl_lastname = %s,
                    dl_middlename = %s,
                    dl_nationality = %s,
                    dl_sex = %s,
                    dl_birthdate = %s,
                    dl_weight_kg = %s,
                    dl_height_m = %s,
                    dl_address = %s,
                    dl_license_no = %s,
                    extracted_json = %s,
                    verified = %s,
                    status = %s,
                    remarks = %s,
                    processed_at = NOW()
                WHERE id = %s
            """
            values = (
                extracted_fields.get('dl_firstname'),
                extracted_fields.get('dl_lastname'),
                extracted_fields.get('dl_middlename'),
                extracted_fields.get('dl_nationality'),
                extracted_fields.get('dl_sex'),
                extracted_fields.get('dl_birthdate'),
                extracted_fields.get('dl_weight_kg'),
                extracted_fields.get('dl_height_m'),
                extracted_fields.get('dl_address'),
                extracted_fields.get('dl_license_no'),
                json.dumps(extracted_fields),
                verified_status,
                status,
                remarks,
                user_id
            )
        else:
            return jsonify({'success': False, 'message': f'Invalid ID type: {id_type}'})

        cursor.execute(query, values)
        conn.commit()

        if cursor.rowcount > 0:
            return jsonify({'success': True, 'message': 'Verification data saved successfully.'})
        else:
            return jsonify({'success': False, 'message': 'No record updated.'})

    except Exception as e:
        print("❌ [ERROR in save_extracted_fields]:", e)
        conn.rollback()
        return jsonify({'success': False, 'message': str(e)})

    finally:
        cursor.close()
        conn.close()

@app.route('/submit_verification', methods=['POST'])
def submit_verification():
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        id_type = data.get('id_type')
        id_number = data.get('id_number')
        full_name = data.get('full_name')
        birth_date = data.get('birth_date')
        address = data.get('address')
        gender = data.get('gender')

        conn = get_db_connection()
        if not conn:
            return jsonify({"status": "error", "message": "Database connection failed."})
        cur = conn.cursor()

        sql = """
            UPDATE user
            SET id_type=%s, id_number=%s, full_name=%s,
                birth_date=%s, address=%s, gender=%s,
                status='PENDING', remarks='Awaiting review', processed_at=NOW()
            WHERE id=%s
        """
        cur.execute(sql, (id_type, id_number, full_name, birth_date, address, gender, user_id))
        conn.commit()

        cur.close()
        conn.close()
        return jsonify({"status": "success", "message": "Verification details saved successfully."})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)})


@app.route('/check_verification_status', methods=['GET'])
def check_verification_status():
    user_id = request.args.get('user_id')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT verified, status FROM user WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    cursor.close()
    conn.close()

    return jsonify({'verified': user and (user['verified'] == 1 or user['status'] == 'VERIFIED')})

@app.route('/upload_id_gate1', methods=['POST'])
def upload_id_gate1():
    user_id = request.form.get('user_id')
    id_type = request.form.get('id_type')
    id_image = request.files.get('id_image')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT verified FROM user WHERE id = %s", (user_id,))
    user = cursor.fetchone()

    # ✅  Restriction: if verified already, stop here
    if user and user['verified'] == 1:
        cursor.close()
        conn.close()
        return jsonify({
            'status': 'failed',
            'message': 'You are already verified. You cannot upload another ID.'
        }), 403

    # ... (your existing upload / OCR logic here)
    cursor.close()
    conn.close()
    return jsonify({'status': 'success'})

# ... (rest of the app and run block) ...
if __name__ == '__main__':
    app.run(host="127.0.0.1", port=8000, debug=True)