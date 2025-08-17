<?php

// API pour la gestion des produits

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$params = $_SERVER['ROUTE_PARAMS'] ?? [];
$id = $params[0] ?? null;

switch ($method) {
    case 'GET':
        if ($id) {
            getProduit($id);
        } else {
            getProduits();
        }
        break;
        
    case 'POST':
        createProduit();
        break;
        
    case 'PUT':
        if ($id) {
            updateProduit($id);
        } else {
            sendError('ID requis pour la modification');
        }
        break;
        
    case 'DELETE':
        if ($id) {
            deleteProduit($id);
        } else {
            sendError('ID requis pour la suppression');
        }
        break;
        
    default:
        sendError('Méthode non autorisée', 405);
}

// Récupérer tous les produits
function getProduits() {
    $db = readDatabase();
    $produits = $db['produits'];
    
    // Filtres optionnels
    $type = $_GET['type'] ?? null;
    $fragile = $_GET['fragile'] ?? null;
    $search = $_GET['search'] ?? null;
    
    if ($type || $fragile !== null || $search) {
        $produits = array_filter($produits, function($produit) use ($type, $fragile, $search) {
            if ($type && $produit['type'] !== $type) return false;
            if ($fragile !== null && $produit['fragile'] !== ($fragile === 'true')) return false;
            if ($search && stripos($produit['libelle'], $search) === false) return false;
            return true;
        });
    }
    
    // Ajouter les statistiques d'utilisation
    foreach ($produits as &$produit) {
        $produit['statistiques'] = getProduitStats($produit['id'], $db);
    }
    
    sendResponse(array_values($produits));
}

// Récupérer un produit par ID
function getProduit($id) {
    $db = readDatabase();
    $produit = findById($db['produits'], $id);
    
    if (!$produit) {
        sendError('Produit non trouvé', 404);
    }
    
    // Ajouter les statistiques d'utilisation
    $produit['statistiques'] = getProduitStats($id, $db);
    $produit['historiqueUtilisation'] = getProduitHistory($id, $db);
    
    sendResponse($produit);
}

// Créer un nouveau produit
function createProduit() {
    $data = getRequestBody();
    
    if (!$data) {
        sendError('Données requises');
    }
    
    // Validation des champs requis
    $errors = validateRequired($data, ['libelle', 'type', 'poids']);
    
    if (!empty($errors)) {
        sendError(implode(', ', $errors));
    }
    
    // Validation du type de produit
    $typesValides = ['Alimentaire', 'Chimique', 'Matériel'];
    if (!in_array($data['type'], $typesValides)) {
        sendError('Type de produit invalide. Types autorisés: ' . implode(', ', $typesValides));
    }
    
    // Validation du poids
    if (!is_numeric($data['poids']) || $data['poids'] <= 0) {
        sendError('Le poids doit être un nombre positif');
    }
    
    // Vérifier l'unicité du libellé
    $db = readDatabase();
    foreach ($db['produits'] as $produit) {
        if (strtolower(trim($produit['libelle'])) === strtolower(trim($data['libelle']))) {
            sendError('Un produit avec ce libellé existe déjà');
        }
    }
    
    // Création du produit
    $id = generateId('PROD-');
    
    $produit = [
        'id' => $id,
        'libelle' => trim($data['libelle']),
        'type' => $data['type'],
        'poids' => floatval($data['poids']),
        'fragile' => isset($data['fragile']) ? (bool)$data['fragile'] : false,
        'dateCreation' => date('c')
    ];
    
    // Champs spécifiques selon le type
    switch ($data['type']) {
        case 'Chimique':
            $produit['toxicite'] = isset($data['toxicite']) ? intval($data['toxicite']) : 1;
            if ($produit['toxicite'] < 1 || $produit['toxicite'] > 5) {
                sendError('Le niveau de toxicité doit être entre 1 et 5');
            }
            break;
            
        case 'Alimentaire':
            $produit['dateExpiration'] = $data['dateExpiration'] ?? null;
            $produit['temperatureStockage'] = $data['temperatureStockage'] ?? null;
            break;
            
        case 'Matériel':
            $produit['fragile'] = isset($data['fragile']) ? (bool)$data['fragile'] : false;
            $produit['categorieMatériel'] = $data['categorieMatériel'] ?? 'Divers';
            break;
    }
    
    // Sauvegarde
    $db['produits'][] = $produit;
    
    if (writeDatabase($db)) {
        sendResponse($produit, 201, 'Produit créé avec succès');
    } else {
        sendError('Erreur lors de la sauvegarde', 500);
    }
}

// Mettre à jour un produit
function updateProduit($id) {
    $data = getRequestBody();
    
    if (!$data) {
        sendError('Données requises');
    }
    
    $db = readDatabase();
    $index = findIndexById($db['produits'], $id);
    
    if ($index === -1) {
        sendError('Produit non trouvé', 404);
    }
    
    $produit = $db['produits'][$index];
    
    // Vérifier l'unicité du libellé si modifié
    if (isset($data['libelle']) && strtolower(trim($data['libelle'])) !== strtolower(trim($produit['libelle']))) {
        foreach ($db['produits'] as $autreProduit) {
            if ($autreProduit['id'] !== $id && 
                strtolower(trim($autreProduit['libelle'])) === strtolower(trim($data['libelle']))) {
                sendError('Un produit avec ce libellé existe déjà');
            }
        }
    }
    
    // Validation du poids si modifié
    if (isset($data['poids'])) {
        if (!is_numeric($data['poids']) || $data['poids'] <= 0) {
            sendError('Le poids doit être un nombre positif');
        }
    }
    
    // Validation du type si modifié
    if (isset($data['type'])) {
        $typesValides = ['Alimentaire', 'Chimique', 'Matériel'];
        if (!in_array($data['type'], $typesValides)) {
            sendError('Type de produit invalide');
        }
    }
    
    // Mise à jour des champs de base
    $champsAutorisés = ['libelle', 'poids', 'fragile'];
    
    foreach ($champsAutorisés as $champ) {
        if (isset($data[$champ])) {
            if ($champ === 'libelle') {
                $produit[$champ] = trim($data[$champ]);
            } elseif ($champ === 'poids') {
                $produit[$champ] = floatval($data[$champ]);
            } elseif ($champ === 'fragile') {
                $produit[$champ] = (bool)$data[$champ];
            }
        }
    }
    
    // Champs spécifiques selon le type (si le type change)
    if (isset($data['type']) && $data['type'] !== $produit['type']) {
        $produit['type'] = $data['type'];
        
        // Nettoyer les anciens champs spécifiques
        unset($produit['toxicite'], $produit['dateExpiration'], 
              $produit['temperatureStockage'], $produit['categorieMatériel']);
        
        // Ajouter les nouveaux champs spécifiques
        switch ($data['type']) {
            case 'Chimique':
                $produit['toxicite'] = isset($data['toxicite']) ? intval($data['toxicite']) : 1;
                break;
            case 'Alimentaire':
                $produit['dateExpiration'] = $data['dateExpiration'] ?? null;
                $produit['temperatureStockage'] = $data['temperatureStockage'] ?? null;
                break;
            case 'Matériel':
                $produit['categorieMatériel'] = $data['categorieMatériel'] ?? 'Divers';
                break;
        }
    } else {
        // Mise à jour des champs spécifiques existants
        switch ($produit['type']) {
            case 'Chimique':
                if (isset($data['toxicite'])) {
                    $toxicite = intval($data['toxicite']);
                    if ($toxicite < 1 || $toxicite > 5) {
                        sendError('Le niveau de toxicité doit être entre 1 et 5');
                    }
                    $produit['toxicite'] = $toxicite;
                }
                break;
            case 'Alimentaire':
                if (isset($data['dateExpiration'])) {
                    $produit['dateExpiration'] = $data['dateExpiration'];
                }
                if (isset($data['temperatureStockage'])) {
                    $produit['temperatureStockage'] = $data['temperatureStockage'];
                }
                break;
            case 'Matériel':
                if (isset($data['categorieMatériel'])) {
                    $produit['categorieMatériel'] = $data['categorieMatériel'];
                }
                break;
        }
    }
    
    $produit['dateModification'] = date('c');
    
    $db['produits'][$index] = $produit;
    
    if (writeDatabase($db)) {
        sendResponse($produit, 200, 'Produit mis à jour avec succès');
    } else {
        sendError('Erreur lors de la sauvegarde', 500);
    }
}

// Supprimer un produit
function deleteProduit($id) {
    $db = readDatabase();
    $index = findIndexById($db['produits'], $id);
    
    if ($index === -1) {
        sendError('Produit non trouvé', 404);
    }
    
    // Vérifier si le produit est utilisé dans des colis ou cargaisons
    $utilisationsColis = 0;
    $utilisationsCargaisons = 0;
    
    foreach ($db['colis'] as $colis) {
        foreach ($colis['produits'] as $produit) {
            if (isset($produit['id']) && $produit['id'] === $id) {
                $utilisationsColis++;
                break;
            }
        }
    }
    
    foreach ($db['cargaisons'] as $cargaison) {
        foreach ($cargaison['produits'] as $produit) {
            if (isset($produit['id']) && $produit['id'] === $id) {
                $utilisationsCargaisons++;
                break;
            }
        }
    }
    
    if ($utilisationsColis > 0 || $utilisationsCargaisons > 0) {
        sendError('Impossible de supprimer un produit utilisé dans des colis ou cargaisons');
    }
    
    // Suppression
    array_splice($db['produits'], $index, 1);
    
    if (writeDatabase($db)) {
        sendResponse(null, 200, 'Produit supprimé avec succès');
    } else {
        sendError('Erreur lors de la suppression', 500);
    }
}

// Obtenir les statistiques d'un produit
function getProduitStats($produitId, $db) {
    $utilisationsColis = 0;
    $utilisationsCargaisons = 0;
    $poidsTotal = 0;
    
    foreach ($db['colis'] as $colis) {
        foreach ($colis['produits'] as $produit) {
            if (isset($produit['id']) && $produit['id'] === $produitId) {
                $utilisationsColis++;
                $poidsTotal += $produit['poids'] ?? 0;
            }
        }
    }
    
    foreach ($db['cargaisons'] as $cargaison) {
        foreach ($cargaison['produits'] as $produit) {
            if (isset($produit['id']) && $produit['id'] === $produitId) {
                $utilisationsCargaisons++;
            }
        }
    }
    
    return [
        'utilisationsColis' => $utilisationsColis,
        'utilisationsCargaisons' => $utilisationsCargaisons,
        'poidsTotal' => $poidsTotal
    ];
}

// Obtenir l'historique d'utilisation d'un produit
function getProduitHistory($produitId, $db) {
    $historique = [];
    
    foreach ($db['colis'] as $colis) {
        foreach ($colis['produits'] as $produit) {
            if (isset($produit['id']) && $produit['id'] === $produitId) {
                $historique[] = [
                    'type' => 'colis',
                    'colis' => $colis,
                    'date' => $colis['dateCreation']
                ];
                break;
            }
        }
    }
    
    foreach ($db['cargaisons'] as $cargaison) {
        foreach ($cargaison['produits'] as $produit) {
            if (isset($produit['id']) && $produit['id'] === $produitId) {
                $historique[] = [
                    'type' => 'cargaison',
                    'cargaison' => $cargaison,
                    'date' => $cargaison['dateCreation']
                ];
                break;
            }
        }
    }
    
    // Trier par date décroissante
    usort($historique, function($a, $b) {
        return strtotime($b['date']) - strtotime($a['date']);
    });
    
    return $historique;
}

?>
