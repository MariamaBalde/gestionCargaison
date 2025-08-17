import { Aerienne } from "./Aerienne.js";
import { Maritime } from "./Maritime.js";
import { Routiere } from "./Routiere.js";
export class Gestionnaire {
    constructor(id, nom, prenom, email, telephone, motDePasse) {
        this.cargaisons = [];
        this.colis = [];
        this.clients = [];
        this.id = id;
        this.nom = nom;
        this.prenom = prenom;
        this.email = email;
        this.telephone = telephone;
        this.motDePasse = motDePasse;
    }
    getId() { return this.id; }
    getNom() { return this.nom; }
    getPrenom() { return this.prenom; }
    getEmail() { return this.email; }
    getTelephone() { return this.telephone; }
    getNomComplet() { return `${this.prenom} ${this.nom}`; }
    verifierMotDePasse(motDePasse) {
        return this.motDePasse === motDePasse;
    }
    creerCargaison(type, distance, poidsMax = 1000) {
        let cargaison;
        switch (type.toLowerCase()) {
            case "maritime":
                cargaison = new Maritime(distance, poidsMax);
                break;
            case "aerienne":
            case "aérienne":
                cargaison = new Aerienne(distance, poidsMax);
                break;
            case "routiere":
            case "routière":
                cargaison = new Routiere(distance, poidsMax);
                break;
            default:
                return null;
        }
        this.cargaisons.push(cargaison);
        return cargaison;
    }
    fermerCargaison(cargaisonId) {
        const cargaison = this.cargaisons[cargaisonId];
        return cargaison ? cargaison.fermerCargaison() : false;
    }
    rouvrirCargaison(cargaisonId) {
        const cargaison = this.cargaisons[cargaisonId];
        return cargaison ? cargaison.rouvrirCargaison() : false;
    }
    rechercherCargaison(criteres) {
        let resultats = this.cargaisons;
        if (criteres.code) {
            resultats = resultats.filter(c => c.getNumero().includes(criteres.code));
        }
        if (criteres.type) {
            resultats = resultats.filter(c => c.getType().toLowerCase().includes(criteres.type.toLowerCase()));
        }
        if (criteres.lieuDepart) {
            resultats = resultats.filter(c => c.getLieuDepart().nom.toLowerCase().includes(criteres.lieuDepart.toLowerCase()));
        }
        if (criteres.lieuArrivee) {
            resultats = resultats.filter(c => c.getLieuArrivee().nom.toLowerCase().includes(criteres.lieuArrivee.toLowerCase()));
        }
        return resultats;
    }
    enregistrerColis(colis) {
        this.colis.push(colis);
        return true;
    }
    rechercherColis(code) {
        return this.colis.find(c => c.getCode() === code) || null;
    }
    changerEtatColis(colisId, etat) {
        const colis = this.colis[colisId];
        if (colis) {
            colis.setEtat(etat);
            return true;
        }
        return false;
    }
    marquerColisPerdu(colisId) {
        const colis = this.colis[colisId];
        if (colis) {
            colis.marquerCommePerdu();
            return true;
        }
        return false;
    }
    archiverColis(colisId) {
        const colis = this.colis[colisId];
        if (colis) {
            colis.archiver();
            return true;
        }
        return false;
    }
    annulerColis(colisId) {
        const colis = this.colis[colisId];
        return colis ? colis.annuler() : false;
    }
    enregistrerClient(client) {
        this.clients.push(client);
        return true;
    }
    getCargaisons() { return [...this.cargaisons]; }
    getColis() { return [...this.colis]; }
    getClients() { return [...this.clients]; }
}
