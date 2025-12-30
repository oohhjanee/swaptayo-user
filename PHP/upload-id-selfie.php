<?php 
session_start();
header('Content-Type: application/json');

// --- Database Connection ---
$conn = new mysqli("localhost", "swaptayo_user", "", "swaptayo_db");
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $conn->connect_error]);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit;
}

$userId = $_SESSION['user_id'];
$uploadDir = __DIR__ . '/../uploads/verification/';
if (!file_exists($uploadDir)) mkdir($uploadDir, 0755, true);

$response = ['success' => false];

// --- Helper: Call Python API ---
function callPythonVerificationAPI($postData) {
    $ch = curl_init("https://127.0.0.1:5000/verify_id_gate1");
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postData));
    $pythonResponse = curl_exec($ch);
    $error = curl_error($ch);
    curl_close($ch);

    if ($error) {
        return ['success' => false, 'message' => 'Python API error: ' . $error];
    }

    $result = json_decode($pythonResponse, true);
    return $result ?: ['success' => false, 'message' => 'Invalid JSON from Python'];
}

// --- GATE 1: ID Upload + Face Detection ---
if (isset($_FILES['id_image'])) {
    $idFile = $_FILES['id_image'];
    $fileName = 'ID_' . $userId . '_' . time() . '.' . pathinfo($idFile['name'], PATHINFO_EXTENSION);
    $filePath = $uploadDir . $fileName;
    $relativePath = 'uploads/verification/' . $fileName;

    if (!move_uploaded_file($idFile['tmp_name'], $filePath)) {
        echo json_encode(['success' => false, 'message' => 'Failed to move uploaded file']);
        exit;
    }

    $selectedIdType = $_POST['selected_id_type'] ?? null;
    $postData = [
        'user_id' => $userId,
        'id_image_path' => realpath($filePath),
        'selected_id_type' => $selectedIdType
    ];

    $pythonResult = callPythonVerificationAPI($postData);
    if (!$pythonResult['success']) {
        unlink($filePath);
        echo json_encode(['success' => false, 'message' => $pythonResult['message']]);

        $extractedFields = json_encode($pythonResult['extracted_fields']);

$stmt = $conn->prepare("
    UPDATE user SET
        id_type=?,
        extracted_json=?,
        remarks=?,
        verified=1,
        processed_at=NOW()
    WHERE id=?
");
$remarks = "Verified via Python Gate 1/2";
$stmt->bind_param("sssi", $selectedIdType, $extractedFields, $remarks, $userId);
$stmt->execute();
$stmt->close();


        exit;
    }

    $idHash = hash_file('sha256', $filePath);

    // Check for duplicates
    $stmt = $conn->prepare("SELECT COUNT(*) AS cnt FROM user WHERE id_hash = ? AND verified = 1");
    $stmt->bind_param("s", $idHash);
    $stmt->execute();
    $count = $stmt->get_result()->fetch_assoc()['cnt'];
    $stmt->close();

    if ($count > 0) {
        unlink($filePath);
        echo json_encode(['success' => false, 'message' => 'This ID is already verified on another account.']);
        exit;
    }

    // Save path and hash
    $stmt = $conn->prepare("UPDATE user SET id_image_path=?, id_hash=? WHERE id=?");
    $stmt->bind_param("ssi", $relativePath, $idHash, $userId);
    $stmt->execute();
    $stmt->close();

    echo json_encode(['success' => true, 'message' => 'ID uploaded successfully. Proceed to next step.']);
    exit;
}

// --- GATE 2: Final Verification ---
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['id_type'])) {
    $idType = $_POST['id_type'];
    $remarks = 'Verified via Gate 2';
    $status = 'verified';

    // Collect extracted data
    $extracted = [];
    foreach ($_POST as $key => $value) {
        if (!in_array($key, ['id_type'])) $extracted[$key] = $value;
    }
    $extractedJson = json_encode($extracted);

     $ocrFirstName = $extracted['first_name'] ?? null;
    $ocrLastName  = $extracted['last_name'] ?? null;

    $stmt = $conn->prepare("
        UPDATE user 
        SET id_type=?, status=?, extracted_json=?, remarks=?, 
            verified=1, 
            first_name=?, last_name=?, 
            first_name_locked=1, last_name_locked=1, 
            processed_at=NOW() 
        WHERE id=?
    ");
    $stmt->bind_param("sssssssi", $idType, $status, $extractedJson, $remarks,
        $ocrFirstName, $ocrLastName, $userId);
    $success = $stmt->execute();
    $stmt->close();

    echo json_encode(['success' => $success, 'message' => $success ? 'Verification saved successfully.' : 'Failed to save verification.']);
    exit;
}

// --- FINAL SAVE (after Gate 2 edits) ---
if (isset($_POST['final_submit'])) {
    $userId = $_POST['user_id'];
    $idType = $_POST['id_type'];
    $remarks = "Final verification submitted";
    $status = "verified";

    $fields = [
        'id_number' => $_POST['id_number'] ?? '',
        'full_name' => $_POST['full_name'] ?? '',
        'birth_date' => $_POST['birth_date'] ?? '',
        'address' => $_POST['address'] ?? '',
        'gender' => $_POST['gender'] ?? ''
    ];

    $fieldsJson = json_encode($fields);

    $stmt = $conn->prepare("UPDATE user SET id_type=?, status=?, extracted_json=?, remarks=?, verified=1, processed_at=NOW() WHERE id=?");
    $stmt->bind_param("ssssi", $idType, $status, $fieldsJson, $remarks, $userId);
    $success = $stmt->execute();
    $stmt->close();

    echo json_encode(['success' => $success, 'message' => $success ? '✅ Final verification saved successfully!' : '❌ Failed to save final verification.']);
    exit;
}

?>
