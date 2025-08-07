<?php
header("Content-Type: application/json");
include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);
$user_id = $data['user_id'];
$firstname = $data['firstname'];
$lastname = $data['lastname'];

if (!$user_id || !$firstname || !$lastname) {
    echo json_encode(["success" => false, "message" => "Missing fields."]);
    exit;
}

$stmt = $conn->prepare("UPDATE users SET firstname = ?, lastname = ? WHERE id = ?");
$stmt->bind_param("ssi", $firstname, $lastname, $user_id);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "message" => "Update failed."]);
}

$stmt->close();
$conn->close();
