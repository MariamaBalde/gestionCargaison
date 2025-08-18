<?php

// Routeur principal de l'API CargoManager Pro

require_once 'config.php';

// Obtenir l'URI de la requête
$requestUri = $_SERVER['REQUEST_URI'];
$scriptName = $_SERVER['SCRIPT_NAME'];

// Nettoyer l'URI
$basePath = str_replace('index.php', '', $scriptName);
$route = $requestUri;
if ($basePath !== '/' && strpos($requestUri, $basePath) === 0) {
    $route = substr($requestUri, strlen($basePath));
} elseif ($basePath === '/') {
    $route = ltrim($requestUri, '/');
}

// Supprimer les paramètres de requête
if (($pos = strpos($route, '?')) !== false) {
    $route = substr($route, 0, $pos);
}

// Nettoyer la route
$route = trim($route, '/');

// Méthode HTTP
$method = $_SERVER['REQUEST_METHOD'];

// Routes principales
$routes = [
    'cargaisons' => 'cargaisons.php',
    'clients' => 'clients.php',
    'colis' => 'colis.php',
    'produits' => 'produits.php'
];

// Router les requêtes
try {

    // Route racine - informations sur l'API
    if (empty($route)) {
        sendResponse([
            'name' => 'CargoManager Pro API',
            'version' => '1.0.0',
            'description' => 'API REST pour la gestion des cargaisons',
            'endpoints' => [
                'cargaisons' => '/api/cargaisons',
                'clients' => '/api/clients',
                'colis' => '/api/colis',
                'produits' => '/api/produits',
                'search' => '/api/search',
                'stats' => '/api/stats'
            ]
        ]);
    }
    
    // Route de recherche
    elseif (strpos($route, 'search') === 0) {
        handleSearch();
    }
    
    // Route des statistiques
    elseif (strpos($route, 'stats') === 0) {
        handleStats();
    }
    
    // Routes principales
    else {
        $routeParts = explode('/', $route);
        $mainRoute = $routeParts[0];
        
        if (isset($routes[$mainRoute])) {
            // Passer les paramètres supplémentaires
            $_SERVER['ROUTE_PARAMS'] = array_slice($routeParts, 1);
            require_once $routes[$mainRoute];
        } else {
            sendError('Route non trouvée. mainRoute: ' . $mainRoute . ', route: ' . $route . ', routeParts: ' . json_encode($routeParts), 404);
        }
    }
    
} catch (Exception $e) {
    logError('Erreur du routeur: ' . $e->getMessage(), [
        'route' => $route,
        'method' => $method,
        'trace' => $e->getTraceAsString()
    ]);
    sendError('Erreur interne du serveur', 500);
}

// Fonction pour gérer la recherche
function handleSearch() {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        sendError('Méthode non autorisée', 405);
    }
    
    $type = $_GET['type'] ?? '';
    $code = $_GET['code'] ?? '';
    $query = $_GET['q'] ?? '';
    $lieuDepart = $_GET['lieuDepart'] ?? '';
    $lieuArrivee = $_GET['lieuArrivee'] ?? '';
    $typeCargaison = $_GET['typeCargaison'] ?? '';
    
    if (empty($type)) {
        sendError('Le paramètre "type" est requis');
    }
    
    $db = readDatabase();
    $results = [];
    
    switch ($type) {
        case 'cargaisons':
            foreach ($db['cargaisons'] as $cargaison) {
                $match = true;
                
                // Filtrer par code si fourni
                if (!empty($code) && stripos($cargaison['numero'], $code) === false) {
                    $match = false;
                }
                
                // Filtrer par lieu de départ si fourni
                if (!empty($lieuDepart) && stripos($cargaison['lieuDepart']['nom'], $lieuDepart) === false) {
                    $match = false;
                }
                
                // Filtrer par lieu d'arrivée si fourni
                if (!empty($lieuArrivee) && stripos($cargaison['lieuArrivee']['nom'], $lieuArrivee) === false) {
                    $match = false;
                }
                
                // Filtrer par type de cargaison si fourni
                if (!empty($typeCargaison) && $cargaison['type'] !== $typeCargaison) {
                    $match = false;
                }
                
                // Si recherche générale sans filtres spécifiques
                if (!empty($query) && empty($code) && empty($lieuDepart) && empty($lieuArrivee) && empty($typeCargaison)) {
                    $match = (stripos($cargaison['lieuDepart']['nom'], $query) !== false ||
                             stripos($cargaison['lieuArrivee']['nom'], $query) !== false ||
                             stripos($cargaison['type'], $query) !== false ||
                             stripos($cargaison['numero'], $query) !== false);
                }
                
                if ($match) {
                    $results[] = $cargaison;
                }
            }
            break;
            
        case 'colis':
            if (!empty($code)) {
                foreach ($db['colis'] as $colis) {
                    if (stripos($colis['code'], $code) !== false) {
                        $results[] = $colis;
                    }
                }
            } elseif (!empty($query)) {
                foreach ($db['colis'] as $colis) {
                    // Recherche dans les informations du colis
                    $expediteur = findById($db['clients'], $colis['expediteurId']);
                    $destinataire = findById($db['clients'], $colis['destinataireId']);
                    
                    if (($expediteur && stripos($expediteur['nom'] . ' ' . $expediteur['prenom'], $query) !== false) ||
                        ($destinataire && stripos($destinataire['nom'] . ' ' . $destinataire['prenom'], $query) !== false) ||
                        stripos($colis['typeCargaison'], $query) !== false) {
                        $results[] = $colis;
                    }
                }
            }
            break;
            
        case 'clients':
            if (!empty($query)) {
                foreach ($db['clients'] as $client) {
                    if (stripos($client['nom'] . ' ' . $client['prenom'], $query) !== false ||
                        stripos($client['telephone'], $query) !== false ||
                        stripos($client['email'], $query) !== false) {
                        $results[] = $client;
                    }
                }
            }
            break;
            
        default:
            sendError('Type de recherche non supporté');
    }
    
    sendResponse($results);
}

// Fonction pour gérer les statistiques
function handleStats() {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        sendError('Méthode non autorisée', 405);
    }
    
    $db = readDatabase();
    
    // Statistiques des cargaisons
    $cargaisons = $db['cargaisons'];
    $cargaisonsStats = [
        'total' => count($cargaisons),
        'ouvertes' => 0,
        'fermees' => 0,
        'enAttente' => 0,
        'enCours' => 0,
        'arrivees' => 0,
        'parType' => [
            'Maritime' => 0,
            'Aérienne' => 0,
            'Routière' => 0
        ]
    ];
    
    foreach ($cargaisons as $cargaison) {
        if ($cargaison['etatGlobal'] === 'OUVERT') $cargaisonsStats['ouvertes']++;
        else $cargaisonsStats['fermees']++;
        
        switch ($cargaison['etatAvancement']) {
            case 'EN_ATTENTE':
                $cargaisonsStats['enAttente']++;
                break;
            case 'EN_COURS':
                $cargaisonsStats['enCours']++;
                break;
            case 'ARRIVE':
                $cargaisonsStats['arrivees']++;
                break;
        }
        
        if (isset($cargaisonsStats['parType'][$cargaison['type']])) {
            $cargaisonsStats['parType'][$cargaison['type']]++;
        }
    }
    
    // Statistiques des colis
    $colis = $db['colis'];
    $colisStats = [
        'total' => count($colis),
        'enAttente' => 0,
        'enCours' => 0,
        'livre' => 0,
        'perdu' => 0,
        'archive' => 0,
        'poidsTotal' => 0,
        'chiffresAffaires' => 0
    ];
    
    foreach ($colis as $coliItem) {
        switch ($coliItem['etat']) {
            case 'EN_ATTENTE':
                $colisStats['enAttente']++;
                break;
            case 'EN_COURS':
                $colisStats['enCours']++;
                break;
            case 'LIVRE':
                $colisStats['livre']++;
                break;
            case 'PERDU':
                $colisStats['perdu']++;
                break;
            case 'ARCHIVE':
                $colisStats['archive']++;
                break;
        }
        
        $colisStats['poidsTotal'] += $coliItem['poidsTotal'];
        $colisStats['chiffresAffaires'] += $coliItem['prix'];
    }
    
    // Statistiques générales
    $stats = [
        'cargaisons' => $cargaisonsStats,
        'colis' => $colisStats,
        'clients' => [
            'total' => count($db['clients'])
        ],
        'produits' => [
            'total' => count($db['produits'])
        ],
        'parametres' => $db['parametres']
    ];
    
    sendResponse($stats);
}

?>
