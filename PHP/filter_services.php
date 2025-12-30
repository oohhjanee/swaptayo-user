<?php
session_start();
require_once "dbcon.php";
header('Content-Type: application/json');

$userId = $_SESSION['user_id'] ?? ($_GET['userId'] ?? null);
$maxDistance = isset($_GET['maxDistance']) ? floatval($_GET['maxDistance']) : 5;
$maxDistance = ceil($maxDistance * 10) / 10;
$category = $_GET['category'] ?? 'all';

if (!$userId) {
    echo json_encode(["success" => false, "message" => "User not logged in"]);
    exit;
}

// 🔒 BAN CHECK (temp + perm)
$banCheck = $conn->prepare("SELECT account_status, ban_until FROM user WHERE id = ?");
$banCheck->bind_param("i", $userId);
$banCheck->execute();
$banRes = $banCheck->get_result();
if ($row = $banRes->fetch_assoc()) {
    if ($row['account_status'] === 'perm_ban') {
        echo json_encode(["success" => false, "message" => "Your account has been permanently banned."]);
        exit;
    }
    if ($row['account_status'] === 'temp_ban') {
        $banUntil = $row['ban_until'] ? date("F j, Y, g:i a", strtotime($row['ban_until'])) : "unknown date";
        echo json_encode(["success" => false, "message" => "You are temporarily banned until $banUntil. Filtering disabled."]);
        exit;
    }
}
$banCheck->close();

// 🔹 Get current user location (for distance)
$stmt = $conn->prepare("SELECT latitude, longitude FROM user WHERE id = ?");
$stmt->bind_param("i", $userId);
$stmt->execute();
$res = $stmt->get_result();
$userData = $res->fetch_assoc();
$stmt->close();

if (!$userData || !$userData['latitude'] || !$userData['longitude']) {
    echo json_encode(["success" => false, "message" => "User location not found"]);
    exit;
}

$userLat = $userData['latitude'];
$userLng = $userData['longitude'];

// 🔹 Main query (exclude perm_ban, include temp_ban)
$sql = "
SELECT 
    u.id AS user_id, 
    CONCAT(u.first_name, ' ', u.last_name) AS user_name,
    u.barangay, u.city, u.province,
    CONCAT(u.barangay, ', ', u.city, ', ', u.province) AS address,
    u.profile_picture_url, 
    u.service_banner_url,
    u.item_you_can_give, 
    u.vacation_mode,
    u.account_status,
    u.bio, -- ✅ Added user bio
    ROUND(
        (6371 * acos(
            cos(radians(?)) * cos(radians(u.latitude)) *
            cos(radians(u.longitude) - radians(?)) +
            sin(radians(?)) * sin(radians(u.latitude))
        )), 1
    ) AS distance,
    (SELECT ROUND(AVG(rating),1) FROM trade_ratings WHERE ratee_id = u.id) AS avg_rating,
    GROUP_CONCAT(DISTINCT usco.service_name SEPARATOR ', ') AS user_services_can_offer,
    GROUP_CONCAT(DISTINCT ulfs.service_name SEPARATOR ', ') AS user_looking_for_services
FROM user u
LEFT JOIN user_services_can_offer usco ON u.id = usco.user_id
LEFT JOIN user_looking_for_services ulfs ON u.id = ulfs.user_id
WHERE 
    u.id != ? 
    AND u.status = 'VERIFIED'
    AND (u.account_status IS NULL OR u.account_status != 'perm_ban')
";

if ($category !== 'all') {
    $sql .= " AND ulfs.category_id = ? AND ulfs.service_name IS NOT NULL ";
}

$sql .= " GROUP BY u.id HAVING distance <= ? ORDER BY distance ASC";

if ($category !== 'all') {
    $stmt2 = $conn->prepare($sql);
    $stmt2->bind_param("dddisd", $userLat, $userLng, $userLat, $userId, $category, $maxDistance);
} else {
    $stmt2 = $conn->prepare($sql);
    $stmt2->bind_param("dddid", $userLat, $userLng, $userLat, $userId, $maxDistance);
}

$stmt2->execute();
$res2 = $stmt2->get_result();

$services = [];
while ($row = $res2->fetch_assoc()) {
    $avgRating = $row['avg_rating'] ? $row['avg_rating'] . " / 5" : "N/A";
    $bio = trim($row['bio'] ?? '');

    $services[] = [
        'user_id' => $row['user_id'],
        'user_name' => $row['user_name'],
        'profile_picture_url' => $row['profile_picture_url'],
        'service_banner_url' => $row['service_banner_url'],
        'barangay' => $row['barangay'],
        'city' => $row['city'],
        'province' => $row['province'],
        'bio' => $bio !== '' ? $bio : 'No bio set yet.', // ✅ Added bio output
        'user_services_can_offer' => $row['user_services_can_offer'] ?: 'None',
        'user_looking_for_services' => $row['user_looking_for_services'] ?: 'None',
        'item_you_can_give' => $row['item_you_can_give'],
        'vacation_mode' => $row['vacation_mode'],
        'account_status' => $row['account_status'],
        'ratings' => $avgRating,
        'distance_text' => $row['distance'] . " km"
    ];
}

echo json_encode(["success" => true, "services" => $services]);
?>
