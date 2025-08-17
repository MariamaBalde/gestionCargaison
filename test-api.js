// Script de test pour l'API CargoManager Pro

const BASE_URL = 'http://localhost:8001';

// Test des endpoints principaux
async function testEndpoints() {
    console.log('🧪 Test de l\'API CargoManager Pro\n');

    const tests = [
        {
            name: 'Statistiques générales',
            url: `${BASE_URL}/stats`,
            method: 'GET'
        },
        {
            name: 'Liste des cargaisons',
            url: `${BASE_URL}/cargaisons`,
            method: 'GET'
        },
        {
            name: 'Liste des clients',
            url: `${BASE_URL}/clients`,
            method: 'GET'
        },
        {
            name: 'Liste des colis',
            url: `${BASE_URL}/colis`,
            method: 'GET'
        },
        {
            name: 'Liste des produits',
            url: `${BASE_URL}/produits`,
            method: 'GET'
        },
        {
            name: 'Recherche colis par code',
            url: `${BASE_URL}/search?type=colis&code=COL-L9X2N3-AB4C5D`,
            method: 'GET'
        },
        {
            name: 'Recherche cargaisons',
            url: `${BASE_URL}/search?type=cargaisons&lieuDepart=Dakar`,
            method: 'GET'
        }
    ];

    for (const test of tests) {
        try {
            console.log(`🔍 Test: ${test.name}`);
            const response = await fetch(test.url, { method: test.method });
            
            if (response.ok) {
                const data = await response.json();
                console.log(`✅ Succès (${response.status})`);
                
                // Afficher quelques détails selon le type de données
                if (test.name === 'Statistiques générales' && data.data) {
                    console.log(`   📊 ${data.data.cargaisons.total} cargaisons, ${data.data.clients.total} clients, ${data.data.colis.total} colis`);
                } else if (data.data && Array.isArray(data.data)) {
                    console.log(`   📋 ${data.data.length} éléments trouvés`);
                }
            } else {
                console.log(`❌ Erreur ${response.status}: ${response.statusText}`);
            }
        } catch (error) {
            console.log(`💥 Erreur: ${error.message}`);
        }
        console.log('');
    }
}

// Test de création d'une nouvelle cargaison
async function testCreateCargaison() {
    console.log('🚛 Test de création d\'une cargaison\n');
    
    const nouvelleCargaison = {
        type: 'Routière',
        distance: 450,
        poidsMax: 1500,
        lieuDepart: {
            nom: 'Lyon',
            latitude: 45.7640,
            longitude: 4.8357
        },
        lieuArrivee: {
            nom: 'Marseille',
            latitude: 43.2965,
            longitude: 5.3698
        },
        etatAvancement: 'EN_ATTENTE',
        etatGlobal: 'OUVERT'
    };

    try {
        const response = await fetch(`${BASE_URL}/cargaisons`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(nouvelleCargaison)
        });

        if (response.ok) {
            const data = await response.json();
            console.log('✅ Cargaison créée avec succès');
            console.log(`   📋 ID: ${data.data.id}`);
            console.log(`   🚛 Type: ${data.data.type}`);
            console.log(`   📍 Trajet: ${data.data.lieuDepart.nom} → ${data.data.lieuArrivee.nom}`);
            return data.data.id;
        } else {
            const error = await response.json();
            console.log(`❌ Erreur ${response.status}: ${error.message}`);
        }
    } catch (error) {
        console.log(`💥 Erreur: ${error.message}`);
    }
    console.log('');
}

// Test de création d'un client
async function testCreateClient() {
    console.log('👤 Test de création d\'un client\n');
    
    const nouveauClient = {
        nom: 'Dupont',
        prenom: 'Marie',
        telephone: '+33612345678',
        adresse: '123 Rue de la Paix, 75001 Paris',
        email: 'marie.dupont@email.com'
    };

    try {
        const response = await fetch(`${BASE_URL}/clients`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(nouveauClient)
        });

        if (response.ok) {
            const data = await response.json();
            console.log('✅ Client créé avec succès');
            console.log(`   👤 Nom: ${data.data.prenom} ${data.data.nom}`);
            console.log(`   📞 Téléphone: ${data.data.telephone}`);
            return data.data.id;
        } else {
            const error = await response.json();
            console.log(`❌ Erreur ${response.status}: ${error.message}`);
        }
    } catch (error) {
        console.log(`💥 Erreur: ${error.message}`);
    }
    console.log('');
}

// Lancement des tests
async function runAllTests() {
    console.log('🔥 Démarrage des tests CargoManager Pro API\n');
    console.log('=' .repeat(50) + '\n');
    
    try {
        // Tests de lecture
        await testEndpoints();
        
        // Tests de création
        await testCreateCargaison();
        await testCreateClient();
        
        console.log('=' .repeat(50));
        console.log('✅ Tests terminés avec succès !');
        console.log('\n🌐 Interface web disponible sur: http://localhost:8000');
        console.log('🔌 API disponible sur: http://localhost:8001');
        
    } catch (error) {
        console.error('❌ Erreur lors des tests:', error);
    }
}

// Vérifier que les serveurs sont démarrés
async function checkServers() {
    const servers = [
        { name: 'API', url: `${BASE_URL}/stats` },
        { name: 'Interface', url: 'http://localhost:8000' }
    ];
    
    for (const server of servers) {
        try {
            const response = await fetch(server.url);
            console.log(`✅ ${server.name} server: OK`);
        } catch (error) {
            console.log(`❌ ${server.name} server: Indisponible`);
            console.log('   Lancez: npm run serve-api (pour l\'API) et npm run serve (pour l\'interface)');
            return false;
        }
    }
    return true;
}

// Point d'entrée principal
(async () => {
    console.log('🔍 Vérification des serveurs...\n');
    
    if (await checkServers()) {
        console.log('');
        await runAllTests();
    }
})();
