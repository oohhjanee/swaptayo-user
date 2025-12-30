<?php
session_start();
header('Content-Type: application/json');

// ✅ Database connection
$servername = "localhost";
$username = "swaptayo_user";
$password = "Swaptayo2025@";
$dbname = "swaptayo_db";
$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

$currentUserId = $_SESSION['user_id'] ?? null;

// ✅ Check login
if (!$currentUserId) {
    echo json_encode(['success' => false, 'message' => 'You must log in first.']);
    exit();
}

// ✅ BAN CHECK
$banCheck = $conn->prepare("SELECT account_status, ban_until FROM user WHERE id = ?");
$banCheck->bind_param("i", $currentUserId);
$banCheck->execute();
$result = $banCheck->get_result();
if ($row = $result->fetch_assoc()) {
    if ($row['account_status'] === 'perm_ban') {
        echo json_encode(['success' => false, 'message' => 'Your account has been permanently banned.']);
        exit();
    }

    if ($row['account_status'] === 'temp_ban') {
        $banUntil = $row['ban_until'] ? date("F j, Y, g:i a", strtotime($row['ban_until'])) : 'unknown date';
        echo json_encode(['success' => false, 'message' => "You are temporarily banned until $banUntil. Search is disabled."]);
        exit();
    }
}
$banCheck->close();

// ✅ Search term check
$searchTerm = $_POST['service_name'] ?? '';
if (empty($searchTerm)) {
    echo json_encode(['success' => false, 'message' => 'No search term provided.']);
    exit();
}

// ✅ Get user location for distance calculation
$currentLat = null;
$currentLng = null;
$locQuery = $conn->prepare("
    SELECT 
        COALESCE(u.latitude, b.latitude) AS lat,
        COALESCE(u.longitude, b.longitude) AS lng
    FROM user u
    LEFT JOIN barangays b 
      ON LOWER(TRIM(u.barangay)) = LOWER(TRIM(b.name))
    WHERE u.id = ?
");
$locQuery->bind_param("i", $currentUserId);
$locQuery->execute();
$locResult = $locQuery->get_result();
if ($rowLoc = $locResult->fetch_assoc()) {
    $currentLat = $rowLoc['lat'];
    $currentLng = $rowLoc['lng'];
}
$locQuery->close();

// ✅ Main query — compute distance if available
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
            AND (u.account_status IS NULL OR u.account_status != 'perm_ban')
            AND (
                u.first_name LIKE ? OR 
                u.last_name LIKE ? OR 
                usco.service_name LIKE ? OR
                ulfs.service_name LIKE ? OR
                u.item_you_can_give LIKE ? OR
                u.barangay LIKE ? OR
                u.city LIKE ? OR
                u.province LIKE ?
            )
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
            AND (
                u.first_name LIKE ? OR 
                u.last_name LIKE ? OR 
                usco.service_name LIKE ? OR
                ulfs.service_name LIKE ? OR
                u.item_you_can_give LIKE ? OR
                u.barangay LIKE ? OR
                u.city LIKE ? OR
                u.province LIKE ?
            )
        GROUP BY u.id
    ";
}

$searchParam = "%" . $searchTerm . "%";
$stmt = $conn->prepare($sql);
$stmt->bind_param("issssssss", $currentUserId, $searchParam, $searchParam, $searchParam, $searchParam, $searchParam, $searchParam, $searchParam, $searchParam);
$stmt->execute();
$result = $stmt->get_result();

$services = [];
while ($row = $result->fetch_assoc()) {
    // ⭐ Get average rating for each user
    $ratingStmt = $conn->prepare("SELECT ROUND(AVG(rating),1) as avg_rating FROM trade_ratings WHERE ratee_id = ?");
    $ratingStmt->bind_param("i", $row['user_id']);
    $ratingStmt->execute();
    $ratingRes = $ratingStmt->get_result()->fetch_assoc();
    $ratingStmt->close();

    $avgRating = $ratingRes['avg_rating'] ?? null;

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
        'account_status' => $row['account_status'],
        'ratings' => $avgRating ? $avgRating . " / 5" : "N/A",
        'distance' => isset($row['distance']) ? round($row['distance'], 2) : null,
        'distance_text' => isset($row['distance']) ? round($row['distance'], 2) . " km" : "N/A"
    ];
}

$stmt->close();
$conn->close();

echo json_encode(['success' => true, 'services' => $services]);
?>
