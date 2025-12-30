<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'No session found']);
    exit();
}

$currentUserId = $_SESSION['user_id'] ?? null;

$servername = "localhost";
$username = "swaptayo_user";
$password = "Swaptayo2025@";
$dbname = "swaptayo_db";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

// 🔹 Check current user's status (para sa sessionStorage)
$isVerified = false;
if ($currentUserId) {
    $statusCheck = $conn->prepare("SELECT status FROM user WHERE id = ?");
    $statusCheck->bind_param("i", $currentUserId);
    $statusCheck->execute();
    $statusResult = $statusCheck->get_result();
    if ($row = $statusResult->fetch_assoc()) {
        if ($row['status'] === 'VERIFIED') {
            $isVerified = true;
        }
    }
    $statusCheck->close();
}

// 🔹 LOCATION SETUP
$currentLat = null;
$currentLng = null;

if ($currentUserId) {
    $userLocQuery = "
        SELECT 
            COALESCE(u.latitude, b.latitude) AS lat,
            COALESCE(u.longitude, b.longitude) AS lng
        FROM user u
        LEFT JOIN barangays b 
          ON LOWER(TRIM(u.barangay)) = LOWER(TRIM(b.name))
        WHERE u.id = ?
    ";
    $stmtLoc = $conn->prepare($userLocQuery);
    $stmtLoc->bind_param("i", $currentUserId);
    $stmtLoc->execute();
    $resultLoc = $stmtLoc->get_result();
    if ($rowLoc = $resultLoc->fetch_assoc()) {
        $currentLat = $rowLoc['lat'];
        $currentLng = $rowLoc['lng'];
    }
    $stmtLoc->close();
}

// 🔹 User preferences
$topSearches = [];
$userLookingFor = [];

if ($currentUserId) {
    // Most frequently searched
    $searchHistorySql = "SELECT service_name, COUNT(*) as search_count
                         FROM user_search_history 
                         WHERE user_id = ?
                         GROUP BY service_name
                         ORDER BY search_count DESC
                         LIMIT 5";
    $stmtHistory = $conn->prepare($searchHistorySql);
    $stmtHistory->bind_param("i", $currentUserId);
    $stmtHistory->execute();
    $resultHistory = $stmtHistory->get_result();
    while ($rowHistory = $resultHistory->fetch_assoc()) {
        $topSearches[] = $rowHistory['service_name'];
    }
    $stmtHistory->close();

    // Services user is looking for
    $lookingSql = "SELECT service_name FROM user_looking_for_services WHERE user_id = ?";
    $stmtLooking = $conn->prepare($lookingSql);
    $stmtLooking->bind_param("i", $currentUserId);
    $stmtLooking->execute();
    $resultLooking = $stmtLooking->get_result();
    while ($rowLooking = $resultLooking->fetch_assoc()) {
        $userLookingFor[] = $rowLooking['service_name'];
    }
    $stmtLooking->close();
}

// 🔹 Main query (include temp_ban users, exclude perm_ban)
if ($currentLat !== null && $currentLng !== null) {
    $sql = "
        SELECT 
            u.id AS user_id, 
            u.first_name, 
            u.last_name, 
            u.bio,
            CONCAT(u.province, ', ', u.city, ', ', u.barangay) AS address,
            u.profile_picture_url, 
            u.service_banner_url,
            u.item_you_can_give, 
            u.vacation_mode,
            u.status,               
            u.account_status,       
            GROUP_CONCAT(DISTINCT usco.service_name SEPARATOR ', ') AS user_services_can_offer,
            GROUP_CONCAT(DISTINCT ulfs.service_name SEPARATOR ', ') AS user_looking_for_services,
            (6371 * acos(
                cos(radians($currentLat)) * cos(radians(u.latitude)) *
                cos(radians(u.longitude) - radians($currentLng)) +
                sin(radians($currentLat)) * sin(radians(u.latitude))
            )) AS distance
        FROM user u
        LEFT JOIN user_services_can_offer usco ON u.id = usco.user_id
        LEFT JOIN user_looking_for_services ulfs ON u.id = ulfs.user_id
        WHERE 
            u.id != ? 
            AND u.status = 'VERIFIED'
            AND (u.account_status IS NULL OR u.account_status != 'perm_ban')  -- only exclude permanent bans
        GROUP BY u.id
    ";
} else {
    $sql = "
        SELECT 
            u.id AS user_id, 
            u.first_name, 
            u.last_name, 
            u.bio,
            CONCAT(u.province, ', ', u.city, ', ', u.barangay) AS address,
            u.profile_picture_url, 
            u.service_banner_url,
            u.item_you_can_give, 
            u.vacation_mode,
            u.status,               
            u.account_status,       
            GROUP_CONCAT(DISTINCT usco.service_name SEPARATOR ', ') AS user_services_can_offer,
            GROUP_CONCAT(DISTINCT ulfs.service_name SEPARATOR ', ') AS user_looking_for_services,
            NULL AS distance
        FROM user u
        LEFT JOIN user_services_can_offer usco ON u.id = usco.user_id
        LEFT JOIN user_looking_for_services ulfs ON u.id = ulfs.user_id
        WHERE 
            u.id != ? 
            AND u.status = 'VERIFIED'
            AND (u.account_status IS NULL OR u.account_status != 'perm_ban')
        GROUP BY u.id
    ";
}

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $currentUserId);
$stmt->execute();
$result = $stmt->get_result();

$services = [];
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $badge = '';
        $priorityScore = 0;
        $recommended = 0;

        // ⭐ Average rating
        $ratingStmt = $conn->prepare("SELECT ROUND(AVG(rating),1) as avg_rating FROM trade_ratings WHERE ratee_id = ?");
        $ratingStmt->bind_param("i", $row['user_id']);
        $ratingStmt->execute();
        $ratingRes = $ratingStmt->get_result()->fetch_assoc();
        $ratingStmt->close();

        $avgRating = $ratingRes['avg_rating'] ?? null;

        // 🟢 Frequently searched badge
        if (!empty($topSearches) && $row['user_services_can_offer']) {
            $userOffers = explode(', ', $row['user_services_can_offer']);
            foreach ($topSearches as $searchTerm) {
                if (stripos(implode(', ', $userOffers), $searchTerm) !== false) {
                    $badge = 'Frequently Searched';
                    $priorityScore = 2;
                    $recommended = 1;
                    break;
                }
            }
        }

        // 🟢 Recommended badge
        if ($badge === '' && !empty($userLookingFor) && !empty($row['user_services_can_offer'])) {
            $userOffers = preg_split('/\s*,\s*/', trim($row['user_services_can_offer']));
            $offersLower  = array_map(fn($s) => mb_strtolower(trim($s)), $userOffers);
            $lookingLower = array_map(fn($s) => mb_strtolower(trim($s)), $userLookingFor);

            if (count(array_intersect($lookingLower, $offersLower)) > 0) {
                $badge = 'Recommended';
                $priorityScore = 1;
                $recommended = 1;
            }
        }

        $services[] = [
            'user_id' => $row['user_id'],
            'user_name' => $row['first_name'] . ' ' . $row['last_name'],
            'bio' => $row['bio'] ?? '',
            'profile_picture_url' => $row['profile_picture_url'],
            'service_banner_url' => $row['service_banner_url'],
            'address' => $row['address'],
            'user_services_can_offer' => $row['user_services_can_offer'] ?: 'None',
            'user_looking_for_services' => $row['user_looking_for_services'] ?: 'None',
            'item_you_can_give' => $row['item_you_can_give'],
            'vacation_mode' => $row['vacation_mode'],
            'ratings' => $avgRating ? $avgRating . " / 5" : "N/A",
            'recommended_priority' => $recommended,
            'priority_score' => $priorityScore,
            'badge' => $badge,
            'distance' => isset($row['distance']) ? round($row['distance'], 2) : null,
            'distance_text' => isset($row['distance']) ? round($row['distance'], 2) . " km" : "N/A",
            'account_status' => $row['account_status'] ?? null // ✅ important
        ];
    }

    // Sort: priority then distance
    usort($services, function ($a, $b) {
        if ($a['priority_score'] !== $b['priority_score']) {
            return $b['priority_score'] <=> $a['priority_score'];
        }
        $da = is_numeric($a['distance']) ? floatval($a['distance']) : INF;
        $db = is_numeric($b['distance']) ? floatval($b['distance']) : INF;
        return $da <=> $db;
    });
}

$stmt->close();
$conn->close();

echo json_encode([
    'success' => true,
    'services' => $services,
    'currentUserStatus' => $isVerified ? 'VERIFIED' : 'NOT_VERIFIED'
]);
?>
