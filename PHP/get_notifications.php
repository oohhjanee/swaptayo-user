<?php
header('Content-Type: application/json');
session_start();
error_reporting(E_ALL & ~E_NOTICE & ~E_WARNING);

include('../PHP/dbcon.php'); // database connection

$user_id = $_SESSION['user_id'] ?? null;

if (!$user_id) {
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit;
}

// --- USER NOTIFICATIONS (prepared statement for safety) ---
$sql_user = "SELECT n.id, u.first_name, u.profile_picture_url,
                    n.message AS message,
                    n.title AS title,
                    n.type,
                    n.status,
                    n.created_at,
                    n.sender_id,
                    n.receiver_id
             FROM notifications n
             LEFT JOIN user u ON n.sender_id = u.id
             WHERE n.receiver_id = ?
              AND n.status = 'unread' 
             ORDER BY n.created_at DESC";

$stmt = $conn->prepare($sql_user);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare failed: '.$conn->error]);
    exit;
}

$stmt->bind_param("i", $user_id);
$stmt->execute();
$result_user = $stmt->get_result();

$notifications = [];
while ($row = $result_user->fetch_assoc()) {
    $notifications[] = $row;
}

// --- SYNC ADMIN POSTS to user_admin_posts (para siguradong lahat nakaka-receive) ---
$sql_sync = "INSERT INTO user_admin_posts (user_id, post_id, status)
             SELECT ?, a.id, 'unread'
             FROM admin_posts a
             WHERE NOT EXISTS (
                 SELECT 1 FROM user_admin_posts uap 
                 WHERE uap.user_id = ? AND uap.post_id = a.id
             )";
$stmt_sync = $conn->prepare($sql_sync);
$stmt_sync->bind_param("ii", $user_id, $user_id);
$stmt_sync->execute();
;

// --- ADMIN POSTS (with user_admin_posts tracking) ---
$sql_admin = "SELECT a.id,
                     'SwapTayo Admin' AS first_name,
                     '' AS profile_picture_url,
                     a.content AS message,
                     a.title AS title,
                     'announcement' AS type,
                     uap.status,
                     a.created_at,
                     0 AS sender_id,
                     ? AS receiver_id
              FROM admin_posts a
              INNER JOIN user_admin_posts uap ON a.id = uap.post_id
              WHERE uap.user_id = ?
              AND uap.status = 'unread'
              ORDER BY a.created_at DESC";

$stmt_admin = $conn->prepare($sql_admin);
if (!$stmt_admin) {
    echo json_encode(['success' => false, 'message' => 'Prepare failed: '.$conn->error]);
    exit;
}

$stmt_admin->bind_param("ii", $user_id, $user_id);
$stmt_admin->execute();
$result_admin = $stmt_admin->get_result();

while ($row = $result_admin->fetch_assoc()) {
    $notifications[] = $row;
}

// Optional: sort combined notifications by created_at DESC
usort($notifications, function($a, $b){
    return strtotime($b['created_at']) - strtotime($a['created_at']);
});

// Count unread (user notifications + admin posts)
$sql_unread_user = "SELECT COUNT(*) AS cnt FROM notifications WHERE receiver_id = ? AND status = 'unread'";
$stmt1 = $conn->prepare($sql_unread_user);
$stmt1->bind_param("i", $user_id);
$stmt1->execute();
$res1 = $stmt1->get_result()->fetch_assoc();
$unread_user = $res1['cnt'] ?? 0;

$sql_unread_admin = "SELECT COUNT(*) AS cnt 
                     FROM user_admin_posts 
                     WHERE user_id = ? AND status = 'unread'";
$stmt2 = $conn->prepare($sql_unread_admin);
$stmt2->bind_param("i", $user_id);
$stmt2->execute();
$res2 = $stmt2->get_result()->fetch_assoc();
$unread_admin = $res2['cnt'] ?? 0;

$unread_count = $unread_user + $unread_admin;

// ✅ Final output
echo json_encode([
    'success' => true,
    'notifications' => $notifications,
    'unread_count' => $unread_count
]);
exit;
?>
