<?php

// API pour la gestion des colis

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$params = $_SERVER['ROUTE_PARAMS'] ?? [];
$id = $params[0] ?? null;

// Gestion des routes spéciales
if ($id === 'suivi') {
    if ($method === 'GET') {
        suivreColis();
    } else {
        sendError('Méthode non autorisée pour le suivi', 405);
    }
    return;
}

switch ($method) {
    case 'GET':
        if ($id) {
            getColis($id);
        } else {
            getAllColis();
        }
        break;
        
    case 'POST':
        createColis();
        break;
        
    case 'PUT':
        if ($id) {
            updateColis($id);
        } else {
            sendError('ID requis pour la modification');
        }
        break;
        
    case 'DELETE':
        if ($id) {
            deleteColis($id);
        } else {
            sendError('ID requis pour la suppression');
        }
        break;
        
    default:
        sendError('Méthode non autorisée', 405);
}

// Récupérer tous les colis
function getAllColis() {
    $db = readDatabase();
    $colis = $db['colis'];
    
    // Filtres optionnels
    $cargaisonId = $_GET['cargaison'] ?? null;
    $etat = $_GET['etat'] ?? null;
    $expediteurId = $_GET['expediteur'] ?? null;
    $destinataireId = $_GET['destinataire'] ?? null;
    
    if ($cargaisonId || $etat || $expediteurId || $destinataireId) {
        $colis = array_filter($colis, function($coliItem) use ($cargaisonId, $etat, $expediteurId, $destinataireId) {
            if ($cargaisonId && $coliItem['cargaisonId'] !== $cargaisonId) return false;
            if ($etat && $coliItem['etat'] !== $etat) return false;
            if ($expediteurId && $coliItem['expediteurId'] !== $expediteurId) return false;
            if ($destinataireId && $coliItem['destinataireId'] !== $destinataireId) return false;
            return true;
        });
    }
    
    // Enrichir avec les informations complètes
    $colisEnrichis = [];
    foreach ($colis as $coliItem) {
        $colisEnrichis[] = enrichirColis($coliItem, $db);
    }
    
    sendResponse(array_values($colisEnrichis));
}

// Récupérer un colis par ID
function getColis($id) {
    $db = readDatabase();
    
    // Essayer d'abord de trouver par ID
    $colis = findById($db['colis'], $id);
    
    // Si pas trouvé par ID, essayer par code
    if (!$colis) {
        foreach ($db['colis'] as $c) {
            if ($c['code'] === $id) {
                $colis = $c;
                break;
            }
        }
    }
    
    if (!$colis) {
        sendError('Colis non trouvé', 404);
    }
    
    $colisEnrichi = enrichirColis($colis, $db);
    sendResponse($colisEnrichi);
}

// Suivi public d'un colis
function suivreColis() {
    $code = $_GET['code'] ?? '';
    
    if (empty($code)) {
        sendError('Code de suivi requis');
    }
    
    $db = readDatabase();
    $colis = null;
    
    // Rechercher le colis par code de suivi
    foreach ($db['colis'] as $coliItem) {
        if ($coliItem['code'] === $code) {
            $colis = $coliItem;
            break;
        }
    }
    
    if (!$colis) {
        sendError('Colis non trouvé avec ce code de suivi', 404);
    }
    
    // Informations publiques limitées
    $expediteur = findById($db['clients'], $colis['expediteurId']);
    $destinataire = findById($db['clients'], $colis['destinataireId']);
    $cargaison = findById($db['cargaisons'], $colis['cargaisonId']);
    
    $suiviPublic = [
        'code' => $colis['code'],
        'etat' => $colis['etat'],
        'nombreColis' => $colis['nombreColis'],
        'poidsTotal' => $colis['poidsTotal'],
        'typeCargaison' => $colis['typeCargaison'],
        'dateCreation' => $colis['dateCreation'],
        'dateArrivee' => $colis['dateArrivee'],
        'dateRecuperation' => $colis['dateRecuperation'],
        'expediteur' => [
            'nom' => $expediteur['nom'] ?? 'Inconnu',
            'prenom' => $expediteur['prenom'] ?? '',
            'ville' => explode(',', $expediteur['adresse'] ?? '')[0] ?? ''
        ],
        'destinataire' => [
            'nom' => $destinataire['nom'] ?? 'Inconnu',
            'prenom' => $destinataire['prenom'] ?? '',
            'ville' => explode(',', $destinataire['adresse'] ?? '')[0] ?? ''
        ],
        'cargaison' => [
            'numero' => $cargaison['numero'] ?? 'Inconnu',
            'type' => $cargaison['type'] ?? '',
            'etatAvancement' => $cargaison['etatAvancement'] ?? '',
            'lieuDepart' => $cargaison['lieuDepart']['nom'] ?? '',
            'lieuArrivee' => $cargaison['lieuArrivee']['nom'] ?? ''
        ]
    ];
    
    sendResponse($suiviPublic);
}

// Créer un nouveau colis
function createColis() {
    $data = getRequestBody();
    
    if (!$data) {
        sendError('Données requises');
    }
    
    // Validation des champs requis
    $errors = validateRequired($data, [
        'expediteurId', 'destinataireId', 'nombreColis', 
        'poidsTotal', 'typeCargaison', 'cargaisonId'
    ]);
    
    if (!empty($errors)) {
        sendError(implode(', ', $errors));
    }
    
    $db = readDatabase();
    
    // Vérifier que les clients existent
    $expediteur = findById($db['clients'], $data['expediteurId']);
    $destinataire = findById($db['clients'], $data['destinataireId']);
    
    if (!$expediteur) {
        sendError('Expéditeur non trouvé');
    }
    
    if (!$destinataire) {
        sendError('Destinataire non trouvé');
    }
    
    // Vérifier que la cargaison existe et est ouverte
    $cargaison = findById($db['cargaisons'], $data['cargaisonId']);
    
    if (!$cargaison) {
        sendError('Cargaison non trouvée');
    }
    
    if ($cargaison['etatGlobal'] !== 'OUVERT') {
        sendError('La cargaison est fermée, impossible d\'ajouter des colis');
    }
    
    // Vérifier le type de cargaison
    if ($data['typeCargaison'] !== $cargaison['type']) {
        sendError('Le type de cargaison ne correspond pas');
    }
    
    // Vérifier la capacité de poids
    $poidsTotalCargaison = array_sum(array_column(
        array_filter($db['colis'], function($c) use ($data) {
            return $c['cargaisonId'] === $data['cargaisonId'];
        }), 'poidsTotal'
    ));
    
    if (($poidsTotalCargaison + $data['poidsTotal']) > $cargaison['poidsMax']) {
        sendError('Dépassement de la capacité de poids de la cargaison');
    }
    
    // Calcul du prix
    $distance = $cargaison['distance'];
    $prix = calculatePrice($data['poidsTotal'], $distance, $db['parametres']['prixMinimum']);
    
    // Création du colis
    $id = generateId('COL-');
    $code = generateTrackingCode($cargaison['numero']);
    
    $colis = [
        'id' => $id,
        'code' => $code,
        'expediteurId' => $data['expediteurId'],
        'destinataireId' => $data['destinataireId'],
        'nombreColis' => intval($data['nombreColis']),
        'poidsTotal' => floatval($data['poidsTotal']),
        'typeCargaison' => $data['typeCargaison'],
        'prix' => $prix,
        'etat' => 'EN_ATTENTE',
        'dateCreation' => date('c'),
        'dateArrivee' => null,
        'dateRecuperation' => null,
        'cargaisonId' => $data['cargaisonId'],
        'produits' => $data['produits'] ?? []
    ];
    
    // Sauvegarde
    $db['colis'][] = $colis;
    
    if (writeDatabase($db)) {
        $colisEnrichi = enrichirColis($colis, $db);
        sendResponse($colisEnrichi, 201, 'Colis créé avec succès');
    } else {
        sendError('Erreur lors de la sauvegarde', 500);
    }
}

// Mettre à jour un colis
function updateColis($id) {
    $data = getRequestBody();
    
    if (!$data) {
        sendError('Données requises');
    }
    
    $db = readDatabase();
    $index = findIndexById($db['colis'], $id);
    
    if ($index === -1) {
        sendError('Colis non trouvé', 404);
    }
    
    $colis = $db['colis'][$index];
    
    // Mise à jour des champs autorisés
    $champsAutorisés = ['etat', 'dateArrivee', 'dateRecuperation', 'produits'];
    
    foreach ($champsAutorisés as $champ) {
        if (isset($data[$champ])) {
            // Validation spéciale pour les états
            if ($champ === 'etat') {
                $etatsValides = ['EN_ATTENTE', 'EN_COURS', 'LIVRE', 'PERDU', 'ARCHIVE'];
                if (!in_array($data[$champ], $etatsValides)) {
                    sendError('État de colis invalide');
                }
                
                // Mise à jour automatique des dates
                if ($data[$champ] === 'LIVRE' && $colis['etat'] !== 'LIVRE') {
                    $colis['dateArrivee'] = date('c');
                }
            }
            
            $colis[$champ] = $data[$champ];
        }
    }
    
    $db['colis'][$index] = $colis;
    
    if (writeDatabase($db)) {
        $colisEnrichi = enrichirColis($colis, $db);
        sendResponse($colisEnrichi, 200, 'Colis mis à jour avec succès');
    } else {
        sendError('Erreur lors de la sauvegarde', 500);
    }
}

// Supprimer un colis
function deleteColis($id) {
    $db = readDatabase();
    $index = findIndexById($db['colis'], $id);
    
    if ($index === -1) {
        sendError('Colis non trouvé', 404);
    }
    
    $colis = $db['colis'][$index];
    
    // Vérifier si le colis peut être supprimé
    if ($colis['etat'] === 'EN_COURS') {
        sendError('Impossible de supprimer un colis en cours de transport');
    }
    
    // Suppression
    array_splice($db['colis'], $index, 1);
    
    if (writeDatabase($db)) {
        sendResponse(null, 200, 'Colis supprimé avec succès');
    } else {
        sendError('Erreur lors de la suppression', 500);
    }
}

// Enrichir un colis avec les informations complètes
function enrichirColis($colis, $db) {
    $expediteur = findById($db['clients'], $colis['expediteurId']);
    $destinataire = findById($db['clients'], $colis['destinataireId']);
    $cargaison = findById($db['cargaisons'], $colis['cargaisonId']);
    
    return [
        'colis' => $colis,
        'expediteur' => $expediteur,
        'destinataire' => $destinataire,
        'cargaison' => [
            'id' => $cargaison['id'],
            'numero' => $cargaison['numero'],
            'type' => $cargaison['type'],
            'etatAvancement' => $cargaison['etatAvancement'],
            'lieuDepart' => $cargaison['lieuDepart'],
            'lieuArrivee' => $cargaison['lieuArrivee']
        ]
    ];
}

?>
