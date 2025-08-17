var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
export class ApiService {
    constructor(baseUrl = 'http://localhost:8001') {
        this.baseUrl = baseUrl;
    }
    request(endpoint_1) {
        return __awaiter(this, arguments, void 0, function* (endpoint, options = {}) {
            const url = `${this.baseUrl}${endpoint}`;
            const defaultOptions = {
                headers: Object.assign({ 'Content-Type': 'application/json' }, options.headers),
            };
            const config = Object.assign(Object.assign({}, defaultOptions), options);
            try {
                const response = yield fetch(url, config);
                if (!response.ok) {
                    const errorData = yield response.json().catch(() => ({}));
                    throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
                }
                return yield response.json();
            }
            catch (error) {
                console.error(`API Request failed: ${endpoint}`, error);
                throw error;
            }
        });
    }
    // Cargaisons
    getCargaisons(filters) {
        return __awaiter(this, void 0, void 0, function* () {
            const params = new URLSearchParams(filters || {}).toString();
            const endpoint = `/cargaisons${params ? `?${params}` : ''}`;
            return this.request(endpoint);
        });
    }
    getCargaison(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/cargaisons/${id}`);
        });
    }
    createCargaison(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/cargaisons', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        });
    }
    updateCargaison(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/cargaisons/${id}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        });
    }
    deleteCargaison(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/cargaisons/${id}`, {
                method: 'DELETE',
            });
        });
    }
    // Clients
    getClients() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/clients');
        });
    }
    getClient(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/clients/${id}`);
        });
    }
    createClient(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/clients', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        });
    }
    updateClient(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/clients/${id}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        });
    }
    deleteClient(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/clients/${id}`, {
                method: 'DELETE',
            });
        });
    }
    // Colis
    getColis() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/colis');
        });
    }
    getColisById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/colis/${id}`);
        });
    }
    createColis(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/colis', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        });
    }
    updateColis(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/colis/${id}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        });
    }
    deleteColis(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/colis/${id}`, {
                method: 'DELETE',
            });
        });
    }
    suivreColis(code) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/colis/suivi?code=${encodeURIComponent(code)}`);
        });
    }
    // Produits
    getProduits(filters) {
        return __awaiter(this, void 0, void 0, function* () {
            const params = new URLSearchParams(filters || {}).toString();
            const endpoint = `/produits${params ? `?${params}` : ''}`;
            return this.request(endpoint);
        });
    }
    getProduit(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/produits/${id}`);
        });
    }
    createProduit(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/produits', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        });
    }
    updateProduit(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/produits/${id}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        });
    }
    deleteProduit(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request(`/produits/${id}`, {
                method: 'DELETE',
            });
        });
    }
    // Recherche
    rechercherCargaisons(filters) {
        return __awaiter(this, void 0, void 0, function* () {
            const params = new URLSearchParams(Object.assign({ type: 'cargaisons' }, filters)).toString();
            return this.request(`/search?${params}`);
        });
    }
    rechercherColis(code) {
        return __awaiter(this, void 0, void 0, function* () {
            const params = new URLSearchParams({ type: 'colis', code }).toString();
            return this.request(`/search?${params}`);
        });
    }
    // Statistiques
    getStatistiques() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/stats');
        });
    }
}
export const apiService = new ApiService();
