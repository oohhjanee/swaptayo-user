<?php
try {
    @session_start();

    // ✅ CORS (dynamic origin, only once)
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed_origins = ['https://swaptayo.com', 'http://localhost', 'https://localhost'];
    if (in_array($origin, $allowed_origins)) {
        header("Access-Control-Allow-Origin: $origin");
    }
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Content-Type: application/json");

    // ✅ Disable warnings from showing in browser (they break JSON)
    ini_set('display_errors', 0);
    ini_set('display_startup_errors', 0);
    error_reporting(0);

    // Database connection
    $servername = "localhost";
    $username = "swaptayo_user";
    $password = "Swaptayo2025@";
    $dbname = "swaptayo_db";
    $conn = new mysqli($servername, $username, $password, $dbname);

    if ($conn->connect_error) {
        throw new Exception("Database connection failed: " . $conn->connect_error);
    }

    $userId = $_SESSION['user_id'] ?? null;

    if (!$userId) {
        http_response_code(401);
        echo json_encode(['error' => 'No user is logged in.']);
        exit();
    }

    // ✅ Fetch user info
    $sql = "SELECT 
              u.first_name, u.last_name, u.email, u.city, u.province, u.barangay,
              b.latitude, b.longitude,
              u.profile_picture_url, u.service_banner_url, u.vacation_mode, u.item_you_can_give,
              u.account_status, u.ban_until,
              u.first_name_locked, u.last_name_locked,
              u.bio
            FROM user u
            LEFT JOIN barangays b 
              ON LOWER(TRIM(b.name)) = LOWER(TRIM(u.barangay))
            WHERE u.id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        // ✅ Handle bans (don’t destroy session)
        if ($row['account_status'] === 'perm_ban') {
            echo json_encode([
                'userId' => $userId,
                'account_status' => 'perm_ban',
                'error' => 'Your account has been permanently banned.'
            ]);
            exit();
        }

        if ($row['account_status'] === 'temp_ban') {
            $banUntilTs = strtotime($row['ban_until'] ?? '');
            if ($banUntilTs && time() < $banUntilTs) {
                echo json_encode([
                    'userId' => $userId,
                    'account_status' => 'temp_ban',
                    'ban_until' => $row['ban_until']
                ]);
                exit();
            } else {
                // auto-reset expired temp ban
                $reset = $conn->prepare("UPDATE user SET account_status='active', ban_until=NULL WHERE id=?");
                $reset->bind_param("i", $userId);
                $reset->execute();
                $row['account_status'] = 'active';
            }
        }

        $user = $row;
        $user['userId'] = $userId;

        // ✅ Always include coords
        $user['latitude']  = isset($row['latitude']) ? (float)$row['latitude'] : null;
        $user['longitude'] = isset($row['longitude']) ? (float)$row['longitude'] : null;

        // ✅ Fetch Services (offer)
        $canOfferSql = "SELECT service_name FROM user_services_can_offer WHERE user_id = ?";
        $canOfferStmt = $conn->prepare($canOfferSql);
        $canOfferStmt->bind_param("i", $userId);
        $canOfferStmt->execute();
        $canOfferResult = $canOfferStmt->get_result();
        $user['canOffer'] = [];
        while ($r = $canOfferResult->fetch_assoc()) {
            $user['canOffer'][] = $r['service_name'];
        }
        $canOfferStmt->close();

        // ✅ Fetch Services (looking for)
        $lookingForSql = "SELECT service_name FROM user_looking_for_services WHERE user_id = ?";
        $lookingForStmt = $conn->prepare($lookingForSql);
        $lookingForStmt->bind_param("i", $userId);
        $lookingForStmt->execute();
        $lookingForResult = $lookingForStmt->get_result();
        $user['lookingFor'] = [];
        while ($r = $lookingForResult->fetch_assoc()) {
            $user['lookingFor'][] = $r['service_name'];
        }
        $lookingForStmt->close();

        echo json_encode($user);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'User not found.']);
    }

    $stmt->close();
    $conn->close();

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'An internal server error occurred.',
        'details' => $e->getMessage()
    ]);
}
?>
