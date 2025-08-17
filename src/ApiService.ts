export class ApiService {
    private baseUrl: string;

    constructor(baseUrl: string = 'http://localhost:8001') {
        this.baseUrl = baseUrl;
    }

    private async request(endpoint: string, options: RequestInit = {}): Promise<any> {
        const url = `${this.baseUrl}${endpoint}`;
        
        const defaultOptions: RequestInit = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        };

        const config = { ...defaultOptions, ...options };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API Request failed: ${endpoint}`, error);
            throw error;
        }
    }

    // Cargaisons
    async getCargaisons(filters?: any): Promise<any[]> {
        const params = new URLSearchParams(filters || {}).toString();
        const endpoint = `/cargaisons${params ? `?${params}` : ''}`;
        return this.request(endpoint);
    }

    async getCargaison(id: string): Promise<any> {
        return this.request(`/cargaisons/${id}`);
    }

    async createCargaison(data: any): Promise<any> {
        return this.request('/cargaisons', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateCargaison(id: string, data: any): Promise<any> {
        return this.request(`/cargaisons/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteCargaison(id: string): Promise<any> {
        return this.request(`/cargaisons/${id}`, {
            method: 'DELETE',
        });
    }

    // Clients
    async getClients(): Promise<any[]> {
        return this.request('/clients');
    }

    async getClient(id: string): Promise<any> {
        return this.request(`/clients/${id}`);
    }

    async createClient(data: any): Promise<any> {
        return this.request('/clients', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateClient(id: string, data: any): Promise<any> {
        return this.request(`/clients/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteClient(id: string): Promise<any> {
        return this.request(`/clients/${id}`, {
            method: 'DELETE',
        });
    }

    // Colis
    async getColis(): Promise<any[]> {
        return this.request('/colis');
    }

    async getColisById(id: string): Promise<any> {
        return this.request(`/colis/${id}`);
    }

    async createColis(data: any): Promise<any> {
        return this.request('/colis', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateColis(id: string, data: any): Promise<any> {
        return this.request(`/colis/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteColis(id: string): Promise<any> {
        return this.request(`/colis/${id}`, {
            method: 'DELETE',
        });
    }

    async suivreColis(code: string): Promise<any> {
        return this.request(`/colis/suivi?code=${encodeURIComponent(code)}`);
    }

    // Produits
    async getProduits(filters?: any): Promise<any[]> {
        const params = new URLSearchParams(filters || {}).toString();
        const endpoint = `/produits${params ? `?${params}` : ''}`;
        return this.request(endpoint);
    }

    async getProduit(id: string): Promise<any> {
        return this.request(`/produits/${id}`);
    }

    async createProduit(data: any): Promise<any> {
        return this.request('/produits', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateProduit(id: string, data: any): Promise<any> {
        return this.request(`/produits/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteProduit(id: string): Promise<any> {
        return this.request(`/produits/${id}`, {
            method: 'DELETE',
        });
    }

    // Recherche
    async rechercherCargaisons(filters: any): Promise<any[]> {
        const params = new URLSearchParams({ type: 'cargaisons', ...filters }).toString();
        return this.request(`/search?${params}`);
    }

    async rechercherColis(code: string): Promise<any> {
        const params = new URLSearchParams({ type: 'colis', code }).toString();
        return this.request(`/search?${params}`);
    }

    // Statistiques
    async getStatistiques(): Promise<any> {
        return this.request('/stats');
    }
}

export const apiService = new ApiService();
