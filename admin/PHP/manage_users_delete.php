<?php
require_once "db_con.php";
header("Content-Type: application/json");

error_reporting(E_ALL);
ini_set('display_errors', 1);

$input = json_decode(file_get_contents("php://input"), true);
$id = intval($input['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid ID.']);
    exit;
}

try {
    // 🔹 Step 1: delete related notifications
    $delNotif = $conn->prepare("DELETE FROM notifications WHERE sender_id = ? OR receiver_id = ?");
    if ($delNotif) {
        $delNotif->bind_param("ii", $id, $id);
        $delNotif->execute();
        $delNotif->close();
    }

    // 🔹 Step 2: delete related user_search_history
    $delHistory = $conn->prepare("DELETE FROM user_search_history WHERE user_id = ?");
    if ($delHistory) {
        $delHistory->bind_param("i", $id);
        $delHistory->execute();
        $delHistory->close();
    }

    // 🔹 Step 3: delete related user_admin_posts
    $delUAP = $conn->prepare("DELETE FROM user_admin_posts WHERE user_id = ?");
    if ($delUAP) {
        $delUAP->bind_param("i", $id);
        $delUAP->execute();
        $delUAP->close();
    }

    // 🔹 Step 4: delete related user_looking_for_services
    $delULFS = $conn->prepare("DELETE FROM user_looking_for_services WHERE user_id = ?");
    if ($delULFS) {
        $delULFS->bind_param("i", $id);
        $delULFS->execute();
        $delULFS->close();
    }

    // 🔹 Step 5: delete related user_ratings
    $delUR = $conn->prepare("DELETE FROM user_ratings WHERE user_id = ?");
    if ($delUR) {
        $delUR->bind_param("i", $id);
        $delUR->execute();
        $delUR->close();
    }

    // 🔹 Step 6: delete related user_services_can_offer
    $delUSCO = $conn->prepare("DELETE FROM user_services_can_offer WHERE user_id = ?");
    if ($delUSCO) {
        $delUSCO->bind_param("i", $id);
        $delUSCO->execute();
        $delUSCO->close();
    }

    // 🔹 Step 7: delete related trade_ratings (rater or ratee)
    $delTR = $conn->prepare("DELETE FROM trade_ratings WHERE rater_id = ? OR ratee_id = ?");
    if ($delTR) {
        $delTR->bind_param("ii", $id, $id);
        $delTR->execute();
        $delTR->close();
    }

    // 🔹 Step 8: delete related trade_transactions (sender or receiver)
    $delTT = $conn->prepare("DELETE FROM trade_transactions WHERE sender_id = ? OR receiver_id = ?");
    if ($delTT) {
        $delTT->bind_param("ii", $id, $id);
        $delTT->execute();
        $delTT->close();
    }

    // 🔹 Step 9: delete related reports (reporter or reported)
    $delReports = $conn->prepare("DELETE FROM reports WHERE reporter_id = ? OR reported_id = ?");
    if ($delReports) {
        $delReports->bind_param("ii", $id, $id);
        $delReports->execute();
        $delReports->close();
    }

    // 🔹 Step 10: delete related id_verifications
    $delIDV = $conn->prepare("DELETE FROM id_verifications WHERE user_id = ?");
    if ($delIDV) {
        $delIDV->bind_param("i", $id);
        $delIDV->execute();
        $delIDV->close();
    }

    // 🔹 Step 11: delete related verification_jobs
    $delVJ = $conn->prepare("DELETE FROM verification_jobs WHERE user_id = ?");
    if ($delVJ) {
        $delVJ->bind_param("i", $id);
        $delVJ->execute();
        $delVJ->close();
    }

    // 🔹 Step 12: finally delete the user
    $sql = "DELETE FROM user WHERE id = ? LIMIT 1";
    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
        exit;
    }

    $stmt->bind_param("i", $id);
    $stmt->execute();

    if ($stmt->affected_rows > 0) {
        echo json_encode(['success' => true, 'message' => 'User deleted (with related records).']);
    } else {
        echo json_encode(['success' => false, 'message' => 'User not found.']);
    }

    $stmt->close();

} catch (Throwable $e) {
    echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
}
