<?php

// API pour la gestion des cargaisons

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$params = $_SERVER['ROUTE_PARAMS'] ?? [];
$id = $params[0] ?? null;

switch ($method) {
    case 'GET':
        if ($id) {
            getCargaison($id);
        } else {
            getCargaisons();
        }
        break;
        
    case 'POST':
        createCargaison();
        break;
        
    case 'PUT':
        if ($id) {
            updateCargaison($id);
        } else {
            sendError('ID requis pour la modification');
        }
        break;
        
    case 'DELETE':
        if ($id) {
            deleteCargaison($id);
        } else {
            sendError('ID requis pour la suppression');
        }
        break;
        
    default:
        sendError('Méthode non autorisée', 405);
}

// Récupérer toutes les cargaisons
function getCargaisons() {
    $db = readDatabase();
    $cargaisons = $db['cargaisons'];
    
    // Filtres optionnels
    $type = $_GET['type'] ?? null;
    $etat = $_GET['etat'] ?? null;
    $avancement = $_GET['avancement'] ?? null;
    
    if ($type || $etat || $avancement) {
        $cargaisons = array_filter($cargaisons, function($cargaison) use ($type, $etat, $avancement) {
            if ($type && $cargaison['type'] !== $type) return false;
            if ($etat && $cargaison['etatGlobal'] !== $etat) return false;
            if ($avancement && $cargaison['etatAvancement'] !== $avancement) return false;
            return true;
        });
    }
    
    sendResponse(array_values($cargaisons));
}

// Récupérer une cargaison par ID
function getCargaison($id) {
    $db = readDatabase();
    $cargaison = findById($db['cargaisons'], $id);
    
    if (!$cargaison) {
        sendError('Cargaison non trouvée', 404);
    }
    
    // Ajouter les colis associés
    $cargaison['colis'] = array_filter($db['colis'], function($colis) use ($id) {
        return $colis['cargaisonId'] === $id;
    });
    
    sendResponse($cargaison);
}

// Créer une nouvelle cargaison
function createCargaison() {
    $data = getRequestBody();
    
    if (!$data) {
        sendError('Données requises');
    }
    
    // Validation des champs requis
    $errors = validateRequired($data, ['type', 'poidsMax', 'lieuDepart', 'lieuArrivee']);
    
    if (!empty($errors)) {
        sendError(implode(', ', $errors));
    }
    
    // Validation des lieux (doivent avoir latitude, longitude, nom)
    $lieuFields = ['latitude', 'longitude', 'nom'];
    $errors = array_merge($errors, validateRequired($data['lieuDepart'], $lieuFields));
    $errors = array_merge($errors, validateRequired($data['lieuArrivee'], $lieuFields));
    
    if (!empty($errors)) {
        sendError('Données de localisation invalides: ' . implode(', ', $errors));
    }
    
    // Validation du type de cargaison
    $typesValides = ['Maritime', 'Aérienne', 'Routière'];
    if (!in_array($data['type'], $typesValides)) {
        sendError('Type de cargaison invalide. Types autorisés: ' . implode(', ', $typesValides));
    }
    
    // Calcul de la distance
    $distance = calculateDistance(
        $data['lieuDepart']['latitude'],
        $data['lieuDepart']['longitude'],
        $data['lieuArrivee']['latitude'],
        $data['lieuArrivee']['longitude']
    );
    
    // Création de la cargaison
    $id = generateId('CG-');
    $numero = generateCargoNumber();
    
    $cargaison = [
        'id' => $id,
        'numero' => $numero,
        'type' => $data['type'],
        'distance' => round($distance, 2),
        'poidsMax' => floatval($data['poidsMax']),
        'produits' => $data['produits'] ?? [],
        'lieuDepart' => [
            'latitude' => floatval($data['lieuDepart']['latitude']),
            'longitude' => floatval($data['lieuDepart']['longitude']),
            'nom' => $data['lieuDepart']['nom']
        ],
        'lieuArrivee' => [
            'latitude' => floatval($data['lieuArrivee']['latitude']),
            'longitude' => floatval($data['lieuArrivee']['longitude']),
            'nom' => $data['lieuArrivee']['nom']
        ],
        'etatAvancement' => 'EN_ATTENTE',
        'etatGlobal' => 'OUVERT',
        'dateCreation' => date('c'),
        'dateDepart' => null,
        'dateArrivee' => null
    ];
    
    // Sauvegarde
    $db = readDatabase();
    $db['cargaisons'][] = $cargaison;
    
    if (writeDatabase($db)) {
        sendResponse($cargaison, 201, 'Cargaison créée avec succès');
    } else {
        sendError('Erreur lors de la sauvegarde', 500);
    }
}

// Mettre à jour une cargaison
function updateCargaison($id) {
    $data = getRequestBody();
    
    if (!$data) {
        sendError('Données requises');
    }
    
    $db = readDatabase();
    $index = findIndexById($db['cargaisons'], $id);
    
    if ($index === -1) {
        sendError('Cargaison non trouvée', 404);
    }
    
    $cargaison = $db['cargaisons'][$index];
    
    // Mise à jour des champs autorisés
    $champsAutorisés = [
        'poidsMax', 'etatAvancement', 'etatGlobal', 
        'dateDepart', 'dateArrivee', 'produits'
    ];
    
    foreach ($champsAutorisés as $champ) {
        if (isset($data[$champ])) {
            // Validation spéciale pour les états
            if ($champ === 'etatAvancement') {
                $etatsValides = ['EN_ATTENTE', 'EN_COURS', 'ARRIVE'];
                if (!in_array($data[$champ], $etatsValides)) {
                    sendError('État d\'avancement invalide');
                }
            }
            
            if ($champ === 'etatGlobal') {
                $etatsValides = ['OUVERT', 'FERME'];
                if (!in_array($data[$champ], $etatsValides)) {
                    sendError('État global invalide');
                }
                
                // Vérifier si on peut fermer/rouvrir la cargaison
                if ($data[$champ] === 'FERME' && $cargaison['etatGlobal'] === 'OUVERT') {
                    // Vérification des conditions de fermeture
                    $colisAssocies = array_filter($db['colis'], function($colis) use ($id) {
                        return $colis['cargaisonId'] === $id;
                    });
                    
                    if (empty($colisAssocies)) {
                        sendError('Impossible de fermer une cargaison sans colis');
                    }
                }
            }
            
            $cargaison[$champ] = $data[$champ];
        }
    }
    
    // Mise à jour automatique des dates
    if (isset($data['etatAvancement'])) {
        if ($data['etatAvancement'] === 'EN_COURS' && !$cargaison['dateDepart']) {
            $cargaison['dateDepart'] = date('c');
        } elseif ($data['etatAvancement'] === 'ARRIVE' && !$cargaison['dateArrivee']) {
            $cargaison['dateArrivee'] = date('c');
        }
    }
    
    $db['cargaisons'][$index] = $cargaison;
    
    if (writeDatabase($db)) {
        sendResponse($cargaison, 200, 'Cargaison mise à jour avec succès');
    } else {
        sendError('Erreur lors de la sauvegarde', 500);
    }
}

// Supprimer une cargaison
function deleteCargaison($id) {
    $db = readDatabase();
    $index = findIndexById($db['cargaisons'], $id);
    
    if ($index === -1) {
        sendError('Cargaison non trouvée', 404);
    }
    
    // Vérifier s'il y a des colis associés
    $colisAssocies = array_filter($db['colis'], function($colis) use ($id) {
        return $colis['cargaisonId'] === $id;
    });
    
    if (!empty($colisAssocies)) {
        sendError('Impossible de supprimer une cargaison avec des colis associés');
    }
    
    // Suppression
    array_splice($db['cargaisons'], $index, 1);
    
    if (writeDatabase($db)) {
        sendResponse(null, 200, 'Cargaison supprimée avec succès');
    } else {
        sendError('Erreur lors de la suppression', 500);
    }
}

?>
