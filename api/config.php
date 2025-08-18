<?php

// Configuration et utilitaires pour l'API CargoManager Pro

// Chemin vers la base de données JSON
define('DB_PATH', __DIR__ . '/../db.json');

// Configuration CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=utf-8');

// Gestion des requêtes OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Gestion des erreurs
error_reporting(E_ALL);
ini_set('display_errors', 0);

// Fonction pour lire la base de données
function readDatabase() {
    if (!file_exists(DB_PATH)) {
        return [
            'cargaisons' => [],
            'clients' => [],
            'colis' => [],
            'produits' => [],
            'parametres' => [
                'prixMinimum' => 10000,
                'delaiArchivageJours' => 30,
                'deviseDefaut' => 'F CFA'
            ]
        ];
    }
    
    $content = file_get_contents(DB_PATH);
    return json_decode($content, true);
}

// Fonction pour écrire dans la base de données
function writeDatabase($data) {
    return file_put_contents(DB_PATH, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// Fonction pour générer un ID unique
function generateId($prefix = '') {
    return $prefix . uniqid() . '-' . strtoupper(substr(md5(rand()), 0, 6));
}

// Fonction pour générer un numéro de cargaison
function generateCargoNumber() {
    $chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    $part1 = '';
    $part2 = '';
    
    for ($i = 0; $i < 6; $i++) {
        $part1 .= $chars[rand(0, strlen($chars) - 1)];
    }
    
    for ($i = 0; $i < 6; $i++) {
        $part2 .= $chars[rand(0, strlen($chars) - 1)];
    }
    
    return "CG-{$part1}-{$part2}";
}

// Fonction pour générer un code de suivi de colis
function generateTrackingCode($cargoNumber) {
    $suffix = strtoupper(substr(md5(uniqid()), 0, 6));
    return str_replace('CG-', 'COL-', $cargoNumber) . '-' . $suffix;
}

// Fonction pour valider les données
function validateRequired($data, $fields) {
    $errors = [];
    
    foreach ($fields as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            $errors[] = "Le champ '$field' est requis.";
        }
    }
    
    return $errors;
}

// Fonction pour envoyer une réponse JSON
function sendResponse($data = null, $status = 200, $message = null) {
    http_response_code($status);
    
    $response = [];
    
    if ($message) {
        $response['message'] = $message;
    }
    
    if ($data !== null) {
        $response['data'] = $data;
    }
    
    if ($status >= 400) {
        $response['error'] = true;
    }
    
    echo json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    exit();
}

// Fonction pour envoyer une erreur
function sendError($message, $status = 400) {
    sendResponse(null, $status, $message);
}

// Fonction pour obtenir le corps de la requête
function getRequestBody() {
    $body = file_get_contents('php://input');
    return json_decode($body, true);
}

// Fonction pour parser l'URL et extraire l'ID
function parseUrl($path, $baseRoute) {
    $cleanPath = str_replace($baseRoute, '', $path);
    $cleanPath = trim($cleanPath, '/');
    
    if (empty($cleanPath)) {
        return null;
    }
    
    return $cleanPath;
}

// Fonction pour trouver un élément par ID
function findById($collection, $id) {
    foreach ($collection as $item) {
        if ($item['id'] === $id) {
            return $item;
        }
    }
    return null;
}

// Fonction pour trouver l'index d'un élément par ID
function findIndexById($collection, $id) {
    foreach ($collection as $index => $item) {
        if ($item['id'] === $id) {
            return $index;
        }
    }
    return -1;
}

// Fonction pour valider un email
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// Fonction pour valider un numéro de téléphone
function validatePhone($phone) {
    if (empty($phone)) return false;
    
    // Supprimer les espaces et caractères spéciaux
    $cleanPhone = preg_replace('/[^0-9+]/', '', $phone);
    
    // Accepter les formats:
    // - +221xxxxxxxxx (avec indicatif Sénégal)
    // - 221xxxxxxxxx (sans le +)
    // - xxxxxxxxx (numéro local, on ajoute automatiquement +221)
    if (preg_match('/^\+?221[0-9]{9}$/', $cleanPhone)) {
        return true;
    }
    
    // Numéro local sénégalais (7 ou 8 premiers chiffres)
    if (preg_match('/^[7-8][0-9]{8}$/', $cleanPhone)) {
        return true;
    }
    
    // Autres formats internationaux
    return preg_match('/^\+?[0-9]{10,15}$/', $cleanPhone);
}

// Fonction pour formater un numéro de téléphone
function formatPhone($phone) {
    if (empty($phone)) return $phone;
    
    // Supprimer les espaces et caractères spéciaux
    $cleanPhone = preg_replace('/[^0-9+]/', '', $phone);
    
    // Si c'est un numéro local sénégalais (commence par 7 ou 8)
    if (preg_match('/^[7-8][0-9]{8}$/', $cleanPhone)) {
        return '+221' . $cleanPhone;
    }
    
    // Si c'est déjà au format international sans +
    if (preg_match('/^221[0-9]{9}$/', $cleanPhone)) {
        return '+' . $cleanPhone;
    }
    
    // Sinon, retourner tel quel
    return $cleanPhone;
}

// Fonction pour calculer la distance entre deux points géographiques
function calculateDistance($lat1, $lon1, $lat2, $lon2) {
    $earthRadius = 6371; // Rayon de la Terre en kilomètres
    
    $dLat = deg2rad($lat2 - $lat1);
    $dLon = deg2rad($lon2 - $lon1);
    
    $a = sin($dLat/2) * sin($dLat/2) + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon/2) * sin($dLon/2);
    $c = 2 * atan2(sqrt($a), sqrt(1-$a));
    
    return $earthRadius * $c;
}

// Fonction pour calculer le prix d'un colis
function calculatePrice($poids, $distance, $prixMinimum = 10000) {
    $prixBase = $poids * 500; // 500 F CFA par kg
    $prixDistance = $distance * 10; // 10 F CFA par km
    $prixTotal = $prixBase + $prixDistance;
    
    return max($prixTotal, $prixMinimum);
}

// Fonction pour loguer les erreurs
function logError($message, $context = []) {
    $logEntry = [
        'timestamp' => date('Y-m-d H:i:s'),
        'message' => $message,
        'context' => $context
    ];
    
    error_log(json_encode($logEntry), 3, __DIR__ . '/error.log');
}

?>
