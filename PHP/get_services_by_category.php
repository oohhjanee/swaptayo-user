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
$category_id = isset($_GET['category_id']) ? intval($_GET['category_id']) : 0;

if (!$currentUserId) {
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit();
}

if ($category_id === 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid category']);
    exit();
}

// 🔹 Get current user coordinates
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
$resLoc = $stmtLoc->get_result();
$loc = $resLoc->fetch_assoc();
$stmtLoc->close();

$currentLat = $loc['lat'] ?? null;
$currentLng = $loc['lng'] ?? null;

// 🔹 Base query (include bio, ratings, account_status)
$sql = "
SELECT 
    u.id AS user_id, 
    u.first_name, 
    u.last_name, 
    u.bio,
    u.account_status,
    CONCAT(u.province, ', ', u.city, ', ', u.barangay) AS address,
    u.profile_picture_url, 
    u.service_banner_url,
    u.item_you_can_give, 
    u.vacation_mode,
    (SELECT ROUND(AVG(rating),1) FROM trade_ratings WHERE ratee_id = u.id) AS avg_rating,
    GROUP_CONCAT(DISTINCT usco.service_name SEPARATOR ', ') AS user_services_can_offer,
    GROUP_CONCAT(DISTINCT ulfs.service_name SEPARATOR ', ') AS user_looking_for_services
";

if ($currentLat !== null && $currentLng !== null) {
    // ✅ Add distance formula if user has coordinates
    $sql .= ",
    ROUND(
        (6371 * acos(
            cos(radians($currentLat)) * cos(radians(u.latitude)) *
            cos(radians(u.longitude) - radians($currentLng)) +
            sin(radians($currentLat)) * sin(radians(u.latitude))
        )), 2
    ) AS distance";
} else {
    // ❌ No location data
    $sql .= ", NULL AS distance";
}

$sql .= "
FROM user u
LEFT JOIN user_services_can_offer usco 
    ON u.id = usco.user_id
LEFT JOIN user_looking_for_services ulfs 
    ON u.id = ulfs.user_id
WHERE 
    u.status = 'VERIFIED'
    AND u.id != ?
    AND usco.category_id = ?
    AND (u.account_status IS NULL OR u.account_status != 'perm_ban')
GROUP BY u.id
HAVING user_services_can_offer IS NOT NULL
ORDER BY distance ASC
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $currentUserId, $category_id);
$stmt->execute();
$result = $stmt->get_result();

$services = [];
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $avgRating = $row['avg_rating'] ? $row['avg_rating'] . " / 5" : "N/A";
        $distanceText = $row['distance'] ? $row['distance'] . " km" : "N/A";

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
            'ratings' => $avgRating,
            'distance_text' => $distanceText
        ];
    }
}

$stmt->close();
$conn->close();

echo json_encode(['success' => true, 'services' => $services]);
?>
