// Intégration complète API pour CargoManager Pro

// Classe ApiService simplifiée pour le navigateur
class ApiService {
    constructor(baseUrl = 'http://localhost:8001') {
        this.baseUrl = baseUrl;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        };

        const config = { ...defaultOptions, ...options };

        try {
            const response = await fetch(url, config);
            const data = await response.json().catch(() => ({}));
            
            if (!response.ok) {
                // Si c'est une erreur avec un message spécifique, le retourner plutôt que de lancer une exception
                if (data.message || data.error) {
                    return { error: true, message: data.message || 'Une erreur est survenue' };
                }
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return data;
        } catch (error) {
            console.error(`API Request failed: ${endpoint}`, error);
            throw error;
        }
    }

    // Statistiques
    async getStatistiques() {
        return this.request('/stats');
    }

    // Cargaisons
    async getCargaisons(filters) {
        const params = new URLSearchParams(filters || {}).toString();
        const endpoint = `/cargaisons${params ? `?${params}` : ''}`;
        return this.request(endpoint);
    }

    async createCargaison(data) {
        return this.request('/cargaisons', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async deleteCargaison(id) {
        return this.request(`/cargaisons/${id}`, {
            method: 'DELETE'
        });
    }

    async getCargaison(id) {
        return this.request(`/cargaisons/${id}`);
    }

    // Clients
    async getClients() {
        return this.request('/clients');
    }

    async createClient(data) {
        return this.request('/clients', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // Colis
    async getColis() {
        return this.request('/colis');
    }

    async createColis(data) {
        return this.request('/colis', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async suivreColis(code) {
        return this.request(`/colis/suivi?code=${encodeURIComponent(code)}`);
    }

    // Produits
    async getProduits(filters) {
        const params = new URLSearchParams(filters || {}).toString();
        const endpoint = `/produits${params ? `?${params}` : ''}`;
        return this.request(endpoint);
    }

    async createProduit(data) {
        return this.request('/produits', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // Recherche
    async rechercherCargaisons(filters) {
        const cleanFilters = { type: 'cargaisons' };
        Object.keys(filters).forEach(key => {
            if (filters[key] && filters[key].trim() !== '') {
                cleanFilters[key] = filters[key];
            }
        });
        const params = new URLSearchParams(cleanFilters).toString();
        return this.request(`/search?${params}`);
    }

    async rechercherColis(code) {
        return this.request(`/colis/${code}`);
    }
}

class AppManager {
    constructor() {
        this.apiService = new ApiService('http://localhost:8001');
        this.init();
    }

    async init() {
        await this.loadInitialData();
        this.setupEventListeners();
        this.updateDashboard();
    }

    async loadInitialData() {
        try {
            // Charger les données depuis l'API
            const [cargaisons, clients, colis, produits] = await Promise.all([
                this.apiService.getCargaisons(),
                this.apiService.getClients(),
                this.apiService.getColis(),
                this.apiService.getProduits()
            ]);

            window.cargaisons = cargaisons.data || cargaisons;
            window.clients = clients.data || clients;
            window.colisData = colis.data || colis;
            window.products = produits.data || produits;

            this.updateTables();
        } catch (error) {
            console.error('Erreur chargement données:', error);
            this.showError('Erreur de connexion à l\'API. Données locales utilisées.');
        }
    }


    setupEventListeners() {
        // Formulaire produit
        document.getElementById('productForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addProduct();
        });

        // Formulaire cargaison
        document.getElementById('cargoForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addCargo();
        });

        // Formulaire client
        document.getElementById('clientForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addClient();
        });

        // Formulaire colis
        document.getElementById('colisForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addColis();
        });
    }

    async addProduct() {
        try {
            const productData = {
                libelle: document.getElementById('productName').value,
                type: document.getElementById('productType').value,
                poids: parseFloat(document.getElementById('productWeight').value),
                fragile: document.getElementById('productFragile').checked
            };

            const newProduct = await this.apiService.createProduit(productData);
            window.products.push(newProduct);
            
            this.updateProductsTable();
            this.closeModal('productModal');
            this.showSuccess('Produit ajouté avec succès');
        } catch (error) {
            this.showError('Erreur lors de l\'ajout du produit: ' + error.message);
        }
    }

    async addCargo() {
        try {
            const cargoData = {
                type: document.getElementById('cargoType').value,
                distance: parseInt(document.getElementById('cargoDistance').value),
                poidsMax: parseInt(document.getElementById('cargoPoidsMax').value) || 1000,
                lieuDepart: {
                    nom: document.getElementById('cargoLieuDepart').value,
                    latitude: parseFloat(document.getElementById('cargoLatDepart').value) || 0,
                    longitude: parseFloat(document.getElementById('cargoLongDepart').value) || 0
                },
                lieuArrivee: {
                    nom: document.getElementById('cargoLieuArrivee').value,
                    latitude: parseFloat(document.getElementById('cargoLatArrivee').value) || 0,
                    longitude: parseFloat(document.getElementById('cargoLongArrivee').value) || 0
                },
                etatAvancement: document.getElementById('cargoEtatAvancement').value,
                etatGlobal: document.getElementById('cargoEtatGlobal').value
            };

            const newCargo = await this.apiService.createCargaison(cargoData);
            window.cargaisons.push(newCargo);
            
            this.updateCargaisonsGrid();
            this.closeModal('cargoModal');
            this.showSuccess('Cargaison créée avec succès');
            this.updateDashboard();
        } catch (error) {
            this.showError('Erreur lors de la création de la cargaison: ' + error.message);
        }
    }

    async addClient() {
        try {
            const clientData = {
                nom: document.getElementById('clientNom').value,
                prenom: document.getElementById('clientPrenom').value,
                telephone: document.getElementById('clientTelephone').value,
                adresse: document.getElementById('clientAdresse').value,
                email: document.getElementById('clientEmail').value || undefined
            };

            const newClient = await this.apiService.createClient(clientData);
            window.clients.push(newClient);
            
            this.updateClientSelects();
            document.getElementById('clientForm').reset();
            this.showSuccess('Client enregistré avec succès');
        } catch (error) {
            this.showError('Erreur lors de l\'enregistrement: ' + error.message);
        }
    }

    async addColis() {
        try {
            const expediteurIndex = document.getElementById('expediteurSelect').value;
            const destinataireIndex = document.getElementById('destinataireSelect').value;
            const cargaisonIndex = document.getElementById('cargaisonSelect').value;
            
            if (!expediteurIndex || !destinataireIndex || !cargaisonIndex) {
                this.showError('Tous les champs obligatoires doivent être remplis');
                return;
            }
            
            const colisData = {
                expediteurId: window.clients[expediteurIndex].id,
                destinataireId: window.clients[destinataireIndex].id,
                nombreColis: parseInt(document.getElementById('nombreColis').value),
                poidsTotal: parseFloat(document.getElementById('poidsTotal').value),
                typeCargaison: document.getElementById('typeCargaisonColis').value,
                cargaisonId: window.cargaisons[cargaisonIndex].id,
                produits: [{ libelle: 'Colis standard', poids: parseFloat(document.getElementById('poidsTotal').value) }]
            };

            const response = await this.apiService.createColis(colisData);
            const newColisItem = response.data || response;
            window.colisData.push(newColisItem);
            
            this.updateColisTable();
            document.getElementById('colisForm').reset();
            this.showSuccess('Colis créé avec succès');
        } catch (error) {
            this.showError('Erreur lors de la création du colis: ' + error.message);
        }
    }

    async rechercherCargaisons() {
        try {
            const filters = {
                code: document.getElementById('searchCargaisonCode').value,
                lieuDepart: document.getElementById('searchLieuDepart').value,
                lieuArrivee: document.getElementById('searchLieuArrivee').value,
                typeCargaison: document.getElementById('searchTypeCargaison').value
            };

            const response = await this.apiService.rechercherCargaisons(filters);
            const resultats = response.data || response || [];
            this.afficherResultatsCargaisons(resultats);
        } catch (error) {
            this.showError('Erreur de recherche: ' + error.message);
        }
    }

    async rechercherColis() {
        try {
            const code = document.getElementById('searchColisCode').value;
            if (!code) {
                this.showError('Veuillez saisir un code de colis');
                return;
            }

            const response = await this.apiService.rechercherColis(code);
            const colisData = response.data || response;
            window.currentSearchedColis = colisData;
            this.afficherResultatsColis(colisData);
            document.getElementById('colisActions')?.classList.remove('hidden');
        } catch (error) {
            this.showError('Code de colis introuvable ou colis annulé');
            document.getElementById('colisActions')?.classList.add('hidden');
        }
    }

    async suivreColis() {
        try {
            const code = document.getElementById('suiviCode').value;
            if (!code) {
                this.showError('Veuillez saisir un code de suivi');
                return;
            }

            const response = await this.apiService.suivreColis(code);
            
            if (response.error || response.message) {
                this.afficherErreurSuivi(response.message);
                return;
            }
            
            const colisData = response.data || response;
            this.afficherSuiviColis(colisData);
        } catch (error) {
            this.afficherErreurSuivi();
        }
    }

    async updateDashboard() {
        try {
            const stats = await this.apiService.getStatistiques();
            
            // Mise à jour des statistiques
            const statCards = document.querySelectorAll('.grid .bg-white dd');
            if (statCards.length >= 4) {
                statCards[0].textContent = stats.totalProduits || 0;
                statCards[1].textContent = stats.cargaisonsActives || 0;
                statCards[2].textContent = stats.enTransit || 0;
                statCards[3].textContent = (stats.revenus || 0).toLocaleString() + '€';
            }

            this.updateRecentCargaisonsTable();
        } catch (error) {
            console.error('Erreur mise à jour dashboard:', error);
        }
    }

    updateTables() {
        this.updateProductsTable();
        this.updateCargaisonsGrid();
        this.updateColisTable();
        this.updateClientSelects();
    }

    updateProductsTable() {
        const tbody = document.getElementById('productsTable');
        if (!tbody) return;

        tbody.innerHTML = '';
        
        (window.products || []).forEach(product => {
            const typeColors = {
                'Alimentaire': 'bg-green-100 text-green-800',
                'Chimique': 'bg-red-100 text-red-800',
                'Matériel': 'bg-blue-100 text-blue-800'
            };

            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">${product.libelle}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${typeColors[product.type]}">
                        ${product.type}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.poids} kg</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm ${product.fragile ? 'text-red-600' : 'text-green-600'}">${product.fragile ? 'Oui' : 'Non'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button class="text-red-600 hover:text-red-900" onclick="appManager.deleteProduct('${product.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    updateCargaisonsGrid() {
        const grid = document.getElementById('cargaisonsGrid');
        if (!grid) return;

        grid.innerHTML = '';
        
        (window.cargaisons || []).forEach((cargaison, index) => {
            const icons = {
                'Routière': 'fas fa-truck',
                'Maritime': 'fas fa-ship',
                'Aérienne': 'fas fa-plane'
            };

            const card = document.createElement('div');
            card.className = 'bg-white overflow-hidden shadow rounded-lg card-hover';
            card.innerHTML = `
                <div class="p-6">
                    <div class="flex items-center justify-between mb-4">
                        <div class="flex items-center">
                            <i class="${icons[cargaison.type]} text-gray-500 mr-2"></i>
                            <h3 class="text-lg font-medium text-gray-900">${cargaison.numero}</h3>
                        </div>
                        <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full 
                               ${cargaison.etatGlobal === 'OUVERT' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                            ${cargaison.etatGlobal}
                        </span>
                    </div>
                    
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="text-sm text-gray-500">Type:</span>
                            <span class="text-sm text-gray-900">${cargaison.type || 'N/A'}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-sm text-gray-500">Distance:</span>
                            <span class="text-sm text-gray-900">${cargaison.distance || 'N/A'} km</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-sm text-gray-500">Trajet:</span>
                            <span class="text-sm text-gray-900">${cargaison.lieuDepart?.nom || 'N/A'} → ${cargaison.lieuArrivee?.nom || 'N/A'}</span>
                        </div>
                    </div>

                    <div class="mt-4 flex justify-between">
                        <button class="text-blue-600 hover:text-blue-900 text-sm font-medium" 
                                onclick="appManager.viewCargoDetails('${cargaison.id}')">
                            Voir détails
                        </button>
                        <button class="text-red-600 hover:text-red-900" 
                                onclick="appManager.deleteCargo('${cargaison.id}')" title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    updateColisTable() {
        const tbody = document.getElementById('colisTable');
        if (!tbody) return;

        tbody.innerHTML = '';
        
        (window.colisData || []).forEach(item => {
            const colis = item.colis || item;
            const expediteur = item.expediteur || window.clients?.find(c => c.id === colis.expediteurId);
            const destinataire = item.destinataire || window.clients?.find(c => c.id === colis.destinataireId);

            const statusColors = {
                'EN_ATTENTE': 'bg-yellow-100 text-yellow-800',
                'EN_COURS': 'bg-blue-100 text-blue-800',
                'ARRIVE': 'bg-green-100 text-green-800',
                'RECUPERE': 'bg-purple-100 text-purple-800',
                'PERDU': 'bg-red-100 text-red-800',
                'ARCHIVE': 'bg-gray-100 text-gray-800'
            };

            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 text-sm font-mono">${colis.code || 'N/A'}</td>
                <td class="px-6 py-4 text-sm">${expediteur?.prenom || 'N/A'} ${expediteur?.nom || ''}</td>
                <td class="px-6 py-4 text-sm">${destinataire?.prenom || 'N/A'} ${destinataire?.nom || ''}</td>
                <td class="px-6 py-4 text-sm">${colis.typeCargaison || 'N/A'}</td>
                <td class="px-6 py-4">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[colis.etat] || 'bg-gray-100 text-gray-800'}">
                        ${(colis.etat || 'INCONNU').replace('_', ' ')}
                    </span>
                </td>
                <td class="px-6 py-4 text-sm font-medium">${colis.prix?.toLocaleString() || '0'} F</td>
                <td class="px-6 py-4 text-sm">
                    <button onclick="appManager.voirRecu('${colis.code}')" class="text-blue-600 hover:text-blue-900 mr-2">
                        <i class="fas fa-receipt"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    updateClientSelects() {
        const expediteurSelect = document.getElementById('expediteurSelect');
        const destinataireSelect = document.getElementById('destinataireSelect');
        
        if (expediteurSelect) {
            expediteurSelect.innerHTML = '<option value="">Sélectionner un client</option>';
            (window.clients || []).forEach((client, index) => {
                expediteurSelect.innerHTML += `<option value="${index}">${client.prenom} ${client.nom}</option>`;
            });
        }

        if (destinataireSelect) {
            destinataireSelect.innerHTML = '<option value="">Sélectionner un client</option>';
            (window.clients || []).forEach((client, index) => {
                destinataireSelect.innerHTML += `<option value="${index}">${client.prenom} ${client.nom}</option>`;
            });
        }
        
        // Mettre à jour le sélecteur de cargaisons
        const cargaisonSelect = document.getElementById('cargaisonSelect');
        if (cargaisonSelect) {
            cargaisonSelect.innerHTML = '<option value="">Sélectionner une cargaison</option>';
            (window.cargaisons || []).forEach((cargaison, index) => {
                if (cargaison.etatGlobal === 'OUVERT') {
                    cargaisonSelect.innerHTML += `<option value="${index}">${cargaison.numero} (${cargaison.type})</option>`;
                }
            });
        }
    }

    updateRecentCargaisonsTable() {
        const tbody = document.getElementById('recentCargaisonsTable');
        if (!tbody) return;

        const recentCargaisons = (window.cargaisons || []).slice(0, 5);
        tbody.innerHTML = '';

        recentCargaisons.forEach(cargaison => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 text-sm">${cargaison.type}</td>
                <td class="px-6 py-4 text-sm">${cargaison.lieuArrivee?.nom || 'N/A'}</td>
                <td class="px-6 py-4 text-sm">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full 
                           ${cargaison.etatAvancement === 'EN_COURS' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}">
                        ${cargaison.etatAvancement}
                    </span>
                </td>
                <td class="px-6 py-4 text-sm">${(cargaison.prix || 0).toLocaleString()} F</td>
            `;
            tbody.appendChild(row);
        });
    }

    // Fonctions utilitaires
    afficherResultatsCargaisons(cargaisons) {
        const searchResults = document.getElementById('searchResults');
        const searchContent = document.getElementById('searchContent');
        
        if (!searchResults || !searchContent) return;

        const cargaisonsList = Array.isArray(cargaisons) ? cargaisons : [];

        if (cargaisonsList.length === 0) {
            searchContent.innerHTML = '<p class="text-gray-500">Aucune cargaison trouvée.</p>';
        } else {
            searchContent.innerHTML = `
                <h4 class="font-semibold mb-4">${cargaisonsList.length} cargaison(s) trouvée(s) :</h4>
                <div class="space-y-4">
                    ${cargaisonsList.map(c => `
                        <div class="border rounded-lg p-4">
                            <div class="flex justify-between items-start">
                                <div>
                                    <h5 class="font-semibold">${c.numero}</h5>
                                    <p class="text-sm text-gray-600">Type: ${c.type}</p>
                                    <p class="text-sm text-gray-600">Distance: ${c.distance} km</p>
                                    <p class="text-sm text-gray-600">Trajet: ${c.lieuDepart?.nom} → ${c.lieuArrivee?.nom}</p>
                                </div>
                                <div class="text-right">
                                    <p class="font-semibold">${(c.prix || 0).toLocaleString()} F</p>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
        
        searchResults.classList.remove('hidden');
    }

    afficherResultatsColis(colisData) {
        const searchResults = document.getElementById('searchResults');
        const searchContent = document.getElementById('searchContent');
        
        if (!searchResults || !searchContent) return;

        const colis = colisData.colis || colisData;
        const expediteur = colisData.expediteur || window.clients?.find(c => c.id === colis.expediteurId);
        const destinataire = colisData.destinataire || window.clients?.find(c => c.id === colis.destinataireId);

        searchContent.innerHTML = `
            <h4 class="font-semibold mb-4">Colis trouvé :</h4>
            <div class="border rounded-lg p-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <h5 class="font-semibold">${colis.code}</h5>
                        <p class="text-sm text-gray-600">Expéditeur: ${expediteur?.prenom} ${expediteur?.nom}</p>
                        <p class="text-sm text-gray-600">Destinataire: ${destinataire?.prenom} ${destinataire?.nom}</p>
                        <p class="text-sm text-gray-600">Type: ${colis.typeCargaison}</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-600">État: ${colis.etat}</p>
                        <p class="text-sm text-gray-600">Prix: ${colis.prix?.toLocaleString()} F</p>
                        <p class="text-sm text-gray-600">Créé le: ${new Date(colis.dateCreation).toLocaleDateString('fr-FR')}</p>
                    </div>
                </div>
            </div>
        `;
        
        searchResults.classList.remove('hidden');
    }

    afficherSuiviColis(colisData) {
        const suiviResults = document.getElementById('suiviResults');
        const suiviStatus = document.getElementById('suiviStatus');
        
        if (!suiviResults || !suiviStatus) return;

        const colis = colisData.colis || colisData;
        const expediteur = colisData.expediteur || (colis.expediteur ? colis.expediteur : window.clients?.find(c => c.id === colis.expediteurId));
        const destinataire = colisData.destinataire || (colis.destinataire ? colis.destinataire : window.clients?.find(c => c.id === colis.destinataireId));

        const statusIcons = {
            'EN_ATTENTE': 'fa-clock text-yellow-500',
            'EN_COURS': 'fa-truck text-blue-500',
            'ARRIVE': 'fa-check-circle text-green-500',
            'RECUPERE': 'fa-handshake text-purple-500',
            'PERDU': 'fa-times-circle text-red-500',
            'ARCHIVE': 'fa-archive text-gray-500'
        };
        
        const icon = statusIcons[colis.etat] || 'fa-question text-gray-500';
        
        suiviStatus.innerHTML = `
            <div>
                <i class="fas ${icon} text-6xl mb-4"></i>
                <h3 class="text-2xl font-semibold mb-2">${this.getStatutDetaille(colis.etat)}</h3>
                <div class="text-left max-w-md mx-auto space-y-2">
                    <p><strong>Code:</strong> ${colis.code}</p>
                    <p><strong>Destinataire:</strong> ${destinataire?.prenom} ${destinataire?.nom}</p>
                    <p><strong>Type de transport:</strong> ${colis.typeCargaison}</p>
                    <p><strong>Date d'expédition:</strong> ${new Date(colis.dateCreation).toLocaleDateString('fr-FR')}</p>
                    ${colis.dateArrivee ? `<p><strong>Date d'arrivée:</strong> ${new Date(colis.dateArrivee).toLocaleDateString('fr-FR')}</p>` : ''}
                </div>
            </div>
        `;
        
        suiviResults.classList.remove('hidden');
    }

    afficherErreurSuivi(message = null) {
        const suiviResults = document.getElementById('suiviResults');
        const suiviStatus = document.getElementById('suiviStatus');
        
        if (!suiviResults || !suiviStatus) return;

        const errorMessage = message || 'Ce code de suivi n\'existe pas ou le colis a été annulé.';

        suiviStatus.innerHTML = `
            <div class="text-red-600">
                <i class="fas fa-exclamation-triangle text-4xl mb-4"></i>
                <h3 class="text-xl font-semibold mb-2">Code introuvable</h3>
                <p>${errorMessage}</p>
            </div>
        `;
        
        suiviResults.classList.remove('hidden');
    }

    getStatutDetaille(etat) {
        const statuts = {
            'EN_ATTENTE': "En attente d'expédition",
            'EN_COURS': "En transit",
            'ARRIVE': "Arrivé à destination", 
            'RECUPERE': "Récupéré par le destinataire",
            'PERDU': "Colis perdu",
            'ARCHIVE': "Archivé",
            'ANNULE': "Annulé"
        };
        return statuts[etat] || "Statut inconnu";
    }

    closeModal(modalId) {
        document.getElementById(modalId)?.classList.add('hidden');
        const form = document.querySelector(`#${modalId} form`);
        if (form) form.reset();
    }

    showSuccess(message) {
        alert('✅ ' + message); // Peut être remplacé par une notification plus élégante
    }

    showError(message) {
        alert('❌ ' + message); // Peut être remplacé par une notification plus élégante
    }

    async deleteProduct(id) {
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;

        try {
            await this.apiService.deleteProduit(id);
            window.products = window.products.filter(p => p.id !== id);
            this.updateProductsTable();
            this.showSuccess('Produit supprimé');
        } catch (error) {
            this.showError('Erreur lors de la suppression: ' + error.message);
        }
    }

    async deleteCargo(id) {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette cargaison ?')) return;

        try {
            await this.apiService.deleteCargaison(id);
            window.cargaisons = window.cargaisons.filter(c => c.id !== id);
            this.updateCargaisonsGrid();
            this.updateDashboard();
            this.showSuccess('Cargaison supprimée');
        } catch (error) {
            this.showError('Erreur lors de la suppression: ' + error.message);
        }
    }

    async viewCargoDetails(id) {
        try {
            const response = await this.apiService.getCargaison(id);
            const cargaison = response.data || response;
            const details = `Détails de la cargaison ${cargaison.numero}:
Type: ${cargaison.type}
Distance: ${cargaison.distance} km
Trajet: ${cargaison.lieuDepart?.nom} → ${cargaison.lieuArrivee?.nom}
État: ${cargaison.etatAvancement} (${cargaison.etatGlobal})
Prix: ${(cargaison.prix || 0).toLocaleString()} F`;

            alert(details);
        } catch (error) {
            this.showError('Erreur lors du chargement des détails');
        }
    }

    voirRecu(code) {
        const colisItem = window.colisData?.find(item => (item.colis || item).code === code);
        if (!colisItem) return;

        const colis = colisItem.colis || colisItem;
        const expediteur = colisItem.expediteur || window.clients?.find(c => c.id === colis.expediteurId);
        const destinataire = colisItem.destinataire || window.clients?.find(c => c.id === colis.destinataireId);

        const recu = `
========================================
              REÇU D'EXPÉDITION
========================================
Code colis: ${colis.code}
Date: ${new Date(colis.dateCreation).toLocaleDateString('fr-FR')}

EXPÉDITEUR:
${expediteur?.prenom} ${expediteur?.nom}
${expediteur?.adresse}
Tél: ${expediteur?.telephone}
${expediteur?.email ? 'Email: ' + expediteur.email : ''}

DESTINATAIRE:
${destinataire?.prenom} ${destinataire?.nom}
${destinataire?.adresse}
Tél: ${destinataire?.telephone}
${destinataire?.email ? 'Email: ' + destinataire.email : ''}

DÉTAILS COLIS:
Nombre de colis: ${colis.nombreColis}
Type de cargaison: ${colis.typeCargaison}

PRIX: ${colis.prix?.toLocaleString()} F CFA

========================================
Code de suivi: ${colis.code}
Gardez ce reçu précieusement
========================================`;

        alert(recu);
    }
}

// Variables globales pour compatibilité
let appManager;

// Fonctions globales pour l'interface HTML
window.showTab = function(tabName) {
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.add('hidden'));

    document.getElementById(tabName).classList.remove('hidden');

    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.classList.remove('border-blue-500', 'text-blue-600', 'bg-blue-50', 'border-b-3');
        btn.classList.add('border-transparent', 'text-gray-500', 'border-b-2');
    });

    event.target.classList.remove('border-transparent', 'text-gray-500', 'border-b-2');
    event.target.classList.add('border-blue-500', 'text-blue-600', 'bg-blue-50', 'border-b-3');
};

window.openModal = function(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
};

window.closeModal = function(modalId) {
    if (appManager) appManager.closeModal(modalId);
};

window.rechercherCargaisons = function() {
    if (appManager) appManager.rechercherCargaisons();
};

window.rechercherColis = function() {
    if (appManager) appManager.rechercherColis();
};

window.suivreColis = function() {
    if (appManager) appManager.suivreColis();
};

window.changeUserMode = function() {
    const mode = document.getElementById('userMode').value;
    const gestionnaireNav = document.getElementById('gestionnaire-nav');
    const clientNav = document.getElementById('client-nav');
    const gestionnaireOnly = document.querySelectorAll('.gestionnaire-only');
    
    if (mode === 'client') {
        gestionnaireNav.classList.add('hidden');
        clientNav.classList.remove('hidden');
        gestionnaireOnly.forEach(el => el.style.display = 'none');
        showTab('suivi');
    } else {
        gestionnaireNav.classList.remove('hidden');
        clientNav.classList.add('hidden');
        gestionnaireOnly.forEach(el => el.style.display = '');
        showTab('dashboard');
    }
};

// Actions sur colis trouvé
window.marquerColisRecupere = async function() {
    if (!window.currentSearchedColis) return;
    try {
        await appManager.apiService.updateColis(window.currentSearchedColis.id, { etat: 'RECUPERE' });
        window.currentSearchedColis.etat = 'RECUPERE';
        appManager.updateColisTable();
        appManager.showSuccess('Colis marqué comme récupéré');
        rechercherColis();
    } catch (error) {
        appManager.showError('Erreur: ' + error.message);
    }
};

window.marquerColisPerdu = async function() {
    if (!window.currentSearchedColis) return;
    try {
        await appManager.apiService.updateColis(window.currentSearchedColis.id, { etat: 'PERDU' });
        window.currentSearchedColis.etat = 'PERDU';
        appManager.updateColisTable();
        appManager.showSuccess('Colis marqué comme perdu');
        rechercherColis();
    } catch (error) {
        appManager.showError('Erreur: ' + error.message);
    }
};

window.archiverColis = async function() {
    if (!window.currentSearchedColis) return;
    try {
        await appManager.apiService.updateColis(window.currentSearchedColis.id, { etat: 'ARCHIVE' });
        window.currentSearchedColis.etat = 'ARCHIVE';
        appManager.updateColisTable();
        appManager.showSuccess('Colis archivé');
        rechercherColis();
    } catch (error) {
        appManager.showError('Erreur: ' + error.message);
    }
};

document.addEventListener('DOMContentLoaded', function() {
    // Attendre que ApiService soit chargé
    setTimeout(() => {
        if (typeof ApiService !== 'undefined') {
            appManager = new AppManager();
            window.appManager = appManager;
        } else {
            console.error('ApiService non disponible, utilisation des données locales');
        }
    }, 100);
});

window.products = window.products || [];
window.cargaisons = window.cargaisons || [];


