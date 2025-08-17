<?php

// Script de démarrage du serveur API

echo "🚀 Démarrage du serveur API CargoManager Pro...\n\n";

// Vérifications préliminaires
if (!file_exists('db.json')) {
    echo "❌ Fichier db.json non trouvé!\n";
    exit(1);
}

if (!is_dir('api')) {
    echo "❌ Dossier api/ non trouvé!\n";
    exit(1);
}

echo "✅ Structure vérifiée\n";
echo "✅ Base de données trouvée\n";

// Test de syntaxe des fichiers PHP
$files = ['api/config.php', 'api/index.php', 'api/cargaisons.php', 'api/clients.php', 'api/colis.php', 'api/produits.php'];

foreach ($files as $file) {
    $output = [];
    $return = 0;
    exec("php -l $file 2>&1", $output, $return);
    
    if ($return === 0) {
        echo "✅ $file - Syntaxe OK\n";
    } else {
        echo "❌ $file - Erreur de syntaxe: " . implode("\n", $output) . "\n";
        exit(1);
    }
}

echo "\n📊 Statistiques de la base de données:\n";

// Charger les stats
require_once 'api/config.php';
$db = readDatabase();

echo "   • Cargaisons: " . count($db['cargaisons']) . "\n";
echo "   • Clients: " . count($db['clients']) . "\n";  
echo "   • Colis: " . count($db['colis']) . "\n";
echo "   • Produits: " . count($db['produits']) . "\n";

echo "\n🌐 URLs disponibles:\n";
echo "   • Interface web: http://localhost:8000/\n";
echo "   • API principale: http://localhost:8001/api/\n";
echo "   • API cargaisons: http://localhost:8001/api/cargaisons\n";
echo "   • API clients: http://localhost:8001/api/clients\n";
echo "   • API colis: http://localhost:8001/api/colis\n";
echo "   • API produits: http://localhost:8001/api/produits\n";
echo "   • Statistiques: http://localhost:8001/api/stats\n";
echo "   • Recherche: http://localhost:8001/api/search?type=colis&code=COL\n";
echo "   • Suivi public: http://localhost:8001/api/colis/suivi?code=COL-L9X2N3-AB4C5D\n";

echo "\n🎯 Pour démarrer le serveur, utilisez:\n";
echo "   php -S localhost:8001 -t .\n\n";

echo "📝 Commandes de test rapide:\n";
echo "   curl http://localhost:8001/api/\n";
echo "   curl http://localhost:8001/api/stats\n";
echo "   curl http://localhost:8001/api/cargaisons\n\n";

echo "🟢 Backend PHP CargoManager Pro prêt à être démarré!\n";

?>
