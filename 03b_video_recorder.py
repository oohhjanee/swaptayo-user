import cv2
import time
import os

# --- Configuration ---
RECORDING_DURATION_SECONDS = 3.0
OUTPUT_FOLDER = "verification_videos" # Gumawa ng sub-folder para sa mga video
# Paki-palitan ang video codec kung hindi gumagana. 'XVID' ang standard.
FOURCC = cv2.VideoWriter_fourcc(*'XVID') 

def record_video_for_liveness(output_dir=OUTPUT_FOLDER):
    """
    Nagre-record ng 3-second video mula sa webcam at ini-save ito sa disk.
    """
    
    # Siguraduhin na may folder
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        print(f"[INFO] Ginawa ang folder: {output_dir}")

    # Initialization ng Webcam
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[ERROR] Hindi mabuksan ang webcam. Tiyakin na hindi ito ginagamit ng ibang app.")
        return None

    # Kunin ang properties ng camera
    frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS)
    if fps == 0:
         fps = 30 # Default to 30 FPS if not detected

    # Dynamic filename (gamit ang timestamp)
    timestamp = time.strftime("%Y%m%d_%H%M%S")
    output_filename = os.path.join(output_dir, f"liveness_video_{timestamp}.avi")

    # Video Writer setup
    out = cv2.VideoWriter(output_filename, FOURCC, fps, (frame_width, frame_height))
    
    # Simulan ang recording timer
    start_time = time.time()
    end_time = start_time + RECORDING_DURATION_SECONDS
    
    print(f"\n[INFO] Simulan ang 3-Second Recording... Press 'q' to stop early.")

    while(cap.isOpened()):
        ret, frame = cap.read()
        current_time = time.time()
        time_elapsed = current_time - start_time
        
        if ret:
            # Isulat ang frame
            out.write(frame)
            
            # --- Status at Countdown Display ---
            time_remaining = max(0, end_time - current_time)
            
            # Text sa taas (Countdown)
            countdown_text = f"Recording... {time_remaining:.1f}s remaining"
            cv2.putText(frame, countdown_text, (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 255), 3) 
            
            # Status Bar sa ibaba
            bar_width = int((time_elapsed / RECORDING_DURATION_SECONDS) * frame_width)
            cv2.rectangle(frame, (0, frame_height - 20), (bar_width, frame_height), (0, 255, 0), -1)

            cv2.imshow('Liveness Video Recorder (3s Limit)', frame)

            # Check for stop conditions
            if current_time >= end_time:
                print(f"[INFO] Tapos na ang 3 segundo. Recording stopped.")
                break
            
            # Pindutin ang 'q' para mag-quit nang maaga
            if cv2.waitKey(1) & 0xFF == ord('q'):
                print(f"[INFO] Manual stop initiated.")
                break
        else:
            break

    # --- Cleanup ---
    cap.release()
    out.release()
    cv2.destroyAllWindows()
    
    print(f"[SUCCESS] Video saved to: {output_filename}")
    return os.path.abspath(output_filename)

if __name__ == '__main__':
    video_path = record_video_for_liveness()
    if video_path:
        print(f"\nCOPY THIS PATH and use it for the 'selfie_image_path' in your PHP/Flask call:")
        print(f"Path: {video_path}")
