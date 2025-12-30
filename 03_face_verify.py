import cv2

# --- Setup at Loading ng Models ---

# I-load ang Haar Cascade detector (para mahanap ang mukha)
face_detector = cv2.CascadeClassifier('haarcascade_frontalface_default.xml')

# I-load ang Recognizer Model (ang 'memory' ng system)
recognizer = cv2.face.LBPHFaceRecognizer_create()
recognizer.read('recognizer.yml') # Load ang trained data mo

# Magbigay ng pangalan sa ID mo (Para mas madaling basahin)
names = {1: "APPLICANT / USER 1", 2: "JOHN DOE", -1: "UNKNOWN"}

# Confidence Threshold
# Mas mababa ang value, mas mataas ang confidence.
# Kapag lumampas sa 100, DENIED. Kapag mataas ang value, mas madalas ang UNKNOWN/ANIMAL.
VERIFY_THRESHOLD = 70

# --- Function para sa Verification ---

def verify_face():
    cam = cv2.VideoCapture(0)
    cam.set(3, 640)  # set video width
    cam.set(4, 480)  # set video height

    print("\n[INFO] Simulan ang Verification... Tumingin sa camera. Press 'q' to quit.")

    while True:
        ret, img = cam.read()
        if not ret:
            break
            
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_detector.detectMultiScale(gray, 1.3, 5)
        
        approval_text = "STATUS: SCANNING..."
        color = (255, 255, 255) # White (default color)

        for (x, y, w, h) in faces:
            
            # Subukan i-predict/kilalahin ang mukha
            predicted_id, confidence = recognizer.predict(gray[y:y+h, x:x+w])
            
            # --- Logic para sa Verification at Status ---
            
            if confidence < VERIFY_THRESHOLD:
                # Mataas ang Confidence (Identified Human)
                
                # Check kung sino ang User ID
                if predicted_id == 1:
                    # APPROVED - Ikaw ang User ID 1
                    status_text = f"ID Match: {names[1]}"
                    approval_text = "STATUS: APPROVED"
                    color = (0, 255, 0) # Green
                else:
                    # VERIFIED OTHER USER - User ID 2, 3, etc.
                    status_text = f"Verified: {names.get(predicted_id, 'Other User')}"
                    approval_text = "STATUS: VERIFIED"
                    color = (0, 255, 255) # Yellow
            
            else:
                # Mababa ang Confidence (Unknown/Animal/Object)
                status_text = "Not Verified"
                approval_text = "STATUS: DENIED"
                color = (0, 0, 255) # Red
            
            # --- I-display ang Resulta ---
            
            # Status ng ID Match (sa tabi ng mukha)
            cv2.putText(img, status_text, (x, y-50), cv2.FONT_HERSHEY_SIMPLEX, 0.7, color, 2)
            
            # Confidence Score (sa tabi ng mukha)
            cv2.putText(img, f"Confidence: {round(confidence, 2)}%", (x, y-20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)
            
            # Bounding Box
            cv2.rectangle(img, (x, y), (x+w, y+h), color, 2)

        # Malaking Approval Status sa Top Corner
        # Hanapin ang Approval Status at ang Color na na-set sa logic sa itaas
        cv2.putText(img, approval_text, (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, color, 3) 
        
        cv2.imshow('Face Verification System', img) 

        # Pindutin ang 'q' para mag-quit
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    print("\n[INFO] Exiting Program and cleanup...")
    cam.release()
    cv2.destroyAllWindows()

# Patakbuhin ang Verification
