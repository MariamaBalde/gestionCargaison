<?php

// API pour la gestion des clients

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$params = $_SERVER['ROUTE_PARAMS'] ?? [];
$id = $params[0] ?? null;

switch ($method) {
    case 'GET':
        if ($id) {
            getClient($id);
        } else {
            getClients();
        }
        break;
        
    case 'POST':
        createClient();
        break;
        
    case 'PUT':
        if ($id) {
            updateClient($id);
        } else {
            sendError('ID requis pour la modification');
        }
        break;
        
    case 'DELETE':
        if ($id) {
            deleteClient($id);
        } else {
            sendError('ID requis pour la suppression');
        }
        break;
        
    default:
        sendError('Méthode non autorisée', 405);
}

// Récupérer tous les clients
function getClients() {
    $db = readDatabase();
    $clients = $db['clients'];
    
    // Filtre de recherche optionnel
    $search = $_GET['search'] ?? null;
    
    if ($search) {
        $clients = array_filter($clients, function($client) use ($search) {
            return stripos($client['nom'] . ' ' . $client['prenom'], $search) !== false ||
                   stripos($client['telephone'], $search) !== false ||
                   stripos($client['email'], $search) !== false;
        });
    }
    
    // Ajouter les statistiques pour chaque client
    foreach ($clients as &$client) {
        $client['statistiques'] = getClientStats($client['id'], $db);
    }
    
    sendResponse(array_values($clients));
}

// Récupérer un client par ID
function getClient($id) {
    $db = readDatabase();
    $client = findById($db['clients'], $id);
    
    if (!$client) {
        sendError('Client non trouvé', 404);
    }
    
    // Ajouter les statistiques et l'historique
    $client['statistiques'] = getClientStats($id, $db);
    $client['historiqueColis'] = getClientHistory($id, $db);
    
    sendResponse($client);
}

// Créer un nouveau client
function createClient() {
    $data = getRequestBody();
    
    if (!$data) {
        sendError('Données requises');
    }
    
    // Validation des champs requis
    $errors = validateRequired($data, ['nom', 'prenom', 'telephone']);
    
    if (!empty($errors)) {
        sendError(implode(', ', $errors));
    }
    
    // Validation de l'email si fourni
    if (isset($data['email']) && !empty($data['email'])) {
        if (!validateEmail($data['email'])) {
            sendError('Format d\'email invalide');
        }
        
        // Vérifier l'unicité de l'email
        $db = readDatabase();
        foreach ($db['clients'] as $client) {
            if ($client['email'] === $data['email']) {
                sendError('Un client avec cet email existe déjà');
            }
        }
    }
    
    // Validation du téléphone
    if (!validatePhone($data['telephone'])) {
        sendError('Format de numéro de téléphone invalide');
    }
    
    // Vérifier l'unicité du téléphone
    $db = readDatabase();
    foreach ($db['clients'] as $client) {
        if ($client['telephone'] === $data['telephone']) {
            sendError('Un client avec ce numéro de téléphone existe déjà');
        }
    }
    
    // Création du client
    $id = generateId('CLI-');
    
    $client = [
        'id' => $id,
        'nom' => trim($data['nom']),
        'prenom' => trim($data['prenom']),
        'telephone' => formatPhone(trim($data['telephone'])),
        'adresse' => trim($data['adresse'] ?? ''),
        'email' => trim($data['email'] ?? ''),
        'dateCreation' => date('c')
    ];
    
    // Sauvegarde
    $db['clients'][] = $client;
    
    if (writeDatabase($db)) {
        sendResponse($client, 201, 'Client créé avec succès');
    } else {
        sendError('Erreur lors de la sauvegarde', 500);
    }
}

// Mettre à jour un client
function updateClient($id) {
    $data = getRequestBody();
    
    if (!$data) {
        sendError('Données requises');
    }
    
    $db = readDatabase();
    $index = findIndexById($db['clients'], $id);
    
    if ($index === -1) {
        sendError('Client non trouvé', 404);
    }
    
    $client = $db['clients'][$index];
    
    // Validation de l'email si modifié
    if (isset($data['email']) && $data['email'] !== $client['email']) {
        if (!empty($data['email']) && !validateEmail($data['email'])) {
            sendError('Format d\'email invalide');
        }
        
        // Vérifier l'unicité
        foreach ($db['clients'] as $autreClient) {
            if ($autreClient['id'] !== $id && $autreClient['email'] === $data['email']) {
                sendError('Un client avec cet email existe déjà');
            }
        }
    }
    
    // Validation du téléphone si modifié
    if (isset($data['telephone']) && $data['telephone'] !== $client['telephone']) {
        if (!validatePhone($data['telephone'])) {
            sendError('Format de numéro de téléphone invalide');
        }
        
        // Vérifier l'unicité
        foreach ($db['clients'] as $autreClient) {
            if ($autreClient['id'] !== $id && $autreClient['telephone'] === $data['telephone']) {
                sendError('Un client avec ce numéro de téléphone existe déjà');
            }
        }
    }
    
    // Mise à jour des champs autorisés
    $champsAutorisés = ['nom', 'prenom', 'telephone', 'adresse', 'email'];
    
    foreach ($champsAutorisés as $champ) {
        if (isset($data[$champ])) {
            if ($champ === 'telephone') {
                $client[$champ] = formatPhone(trim($data[$champ]));
            } else {
                $client[$champ] = trim($data[$champ]);
            }
        }
    }
    
    $client['dateModification'] = date('c');
    
    $db['clients'][$index] = $client;
    
    if (writeDatabase($db)) {
        sendResponse($client, 200, 'Client mis à jour avec succès');
    } else {
        sendError('Erreur lors de la sauvegarde', 500);
    }
}

// Supprimer un client
function deleteClient($id) {
    $db = readDatabase();
    $index = findIndexById($db['clients'], $id);
    
    if ($index === -1) {
        sendError('Client non trouvé', 404);
    }
    
    // Vérifier s'il y a des colis associés
    $colisAssocies = array_filter($db['colis'], function($colis) use ($id) {
        return $colis['expediteurId'] === $id || $colis['destinataireId'] === $id;
    });
    
    if (!empty($colisAssocies)) {
        sendError('Impossible de supprimer un client avec des colis associés');
    }
    
    // Suppression
    array_splice($db['clients'], $index, 1);
    
    if (writeDatabase($db)) {
        sendResponse(null, 200, 'Client supprimé avec succès');
    } else {
        sendError('Erreur lors de la suppression', 500);
    }
}

// Obtenir les statistiques d'un client
function getClientStats($clientId, $db) {
    $colis = array_filter($db['colis'], function($colis) use ($clientId) {
        return $colis['expediteurId'] === $clientId || $colis['destinataireId'] === $clientId;
    });
    
    $stats = [
        'totalColis' => count($colis),
        'colisExpedie' => 0,
        'colisRecu' => 0,
        'montantTotal' => 0,
        'poidsTotal' => 0
    ];
    
    foreach ($colis as $coliItem) {
        if ($coliItem['expediteurId'] === $clientId) {
            $stats['colisExpedie']++;
        }
        if ($coliItem['destinataireId'] === $clientId) {
            $stats['colisRecu']++;
        }
        
        $stats['montantTotal'] += $coliItem['prix'];
        $stats['poidsTotal'] += $coliItem['poidsTotal'];
    }
    
    return $stats;
}

// Obtenir l'historique des colis d'un client
function getClientHistory($clientId, $db) {
    $colis = array_filter($db['colis'], function($colis) use ($clientId) {
        return $colis['expediteurId'] === $clientId || $colis['destinataireId'] === $clientId;
    });
    
    // Enrichir chaque colis avec les informations complètes
    $historique = [];
    foreach ($colis as $coliItem) {
        $expediteur = findById($db['clients'], $coliItem['expediteurId']);
        $destinataire = findById($db['clients'], $coliItem['destinataireId']);
        $cargaison = findById($db['cargaisons'], $coliItem['cargaisonId']);
        
        $historique[] = [
            'colis' => $coliItem,
            'expediteur' => $expediteur,
            'destinataire' => $destinataire,
            'cargaison' => $cargaison,
            'role' => ($coliItem['expediteurId'] === $clientId) ? 'expediteur' : 'destinataire'
        ];
    }
    
    // Trier par date de création décroissante
    usort($historique, function($a, $b) {
        return strtotime($b['colis']['dateCreation']) - strtotime($a['colis']['dateCreation']);
    });
    
    return $historique;
}

?>
