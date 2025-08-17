import { Colis, EtatColis } from "./Colis.js";
import { Client } from "./Client.js";
import { Aerienne } from "./Aerienne.js";
import { Maritime } from "./Maritime.js";
import { Routiere } from "./Routiere.js";
export class GestionnaireService {
    constructor() {
        this.cargaisons = [];
        this.colis = [];
        this.clients = [];
    }
    // Gestion des cargaisons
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
    fermerCargaison(numeroOuIndex) {
        const cargaison = this.trouverCargaison(numeroOuIndex);
        return cargaison ? cargaison.fermerCargaison() : false;
    }
    rouvrirCargaison(numeroOuIndex) {
        const cargaison = this.trouverCargaison(numeroOuIndex);
        return cargaison ? cargaison.rouvrirCargaison() : false;
    }
    trouverCargaison(numeroOuIndex) {
        if (typeof numeroOuIndex === "number") {
            return this.cargaisons[numeroOuIndex] || null;
        }
        return this.cargaisons.find(c => c.getNumero() === numeroOuIndex) || null;
    }
    // Recherche de cargaisons
    rechercherCargaisonParCode(code) {
        return this.cargaisons.find(c => c.getNumero() === code) || null;
    }
    rechercherCargaisonParLieu(lieu, type) {
        return this.cargaisons.filter(c => {
            const lieuCible = type === 'depart' ? c.getLieuDepart() : c.getLieuArrivee();
            return lieuCible.nom.toLowerCase().includes(lieu.toLowerCase());
        });
    }
    rechercherCargaisonParType(type) {
        return this.cargaisons.filter(c => c.getType().toLowerCase().includes(type.toLowerCase()));
    }
    rechercherCargaisonParDate(date, type) {
        return this.cargaisons.filter(c => {
            const dateCible = type === 'depart' ? c.getDateDepart() : c.getDateArrivee();
            if (!dateCible)
                return false;
            return dateCible.toDateString() === date.toDateString();
        });
    }
    // Gestion des colis
    rechercherColisParCode(code) {
        return this.colis.find(c => c.getCode() === code) || null;
    }
    marquerColisRecupere(code) {
        const colis = this.rechercherColisParCode(code);
        if (colis && colis.getEtat() === EtatColis.ARRIVE) {
            colis.marquerCommeRecupere();
            return true;
        }
        return false;
    }
    marquerColisPerdu(code) {
        const colis = this.rechercherColisParCode(code);
        if (colis) {
            colis.marquerCommePerdu();
            return true;
        }
        return false;
    }
    archiverColis(code) {
        const colis = this.rechercherColisParCode(code);
        if (colis) {
            colis.archiver();
            return true;
        }
        return false;
    }
    changerEtatColis(code, nouvelEtat) {
        const colis = this.rechercherColisParCode(code);
        if (colis) {
            colis.setEtat(nouvelEtat);
            return true;
        }
        return false;
    }
    // Enregistrement client et colis
    enregistrerClient(nom, prenom, telephone, adresse, email) {
        const client = new Client(nom, prenom, telephone, adresse, email);
        this.clients.push(client);
        return client;
    }
    creerColis(expediteur, destinataire, produits, nombreColis, typeCargaison) {
        const colis = new Colis(expediteur, destinataire, produits, nombreColis, typeCargaison);
        this.colis.push(colis);
        return colis;
    }
    annulerColis(code) {
        const colis = this.rechercherColisParCode(code);
        return colis ? colis.annuler() : false;
    }
    // Suivi de colis pour expéditeurs
    suivreColis(code) {
        const colis = this.rechercherColisParCode(code);
        if (!colis) {
            return "Code de colis introuvable ou colis annulé.";
        }
        return colis.getStatutDetaille();
    }
    // Archivage automatique
    archiverColisAutomatiquement(delaiJours = 30) {
        let nombreArchives = 0;
        const maintenant = new Date();
        for (const colis of this.colis) {
            if (colis.getEtat() === EtatColis.ARRIVE && colis.getDateArrivee()) {
                const joursDepuisArrivee = Math.floor((maintenant.getTime() - colis.getDateArrivee().getTime()) / (1000 * 60 * 60 * 24));
                if (joursDepuisArrivee >= delaiJours) {
                    colis.archiver();
                    nombreArchives++;
                }
            }
        }
        return nombreArchives;
    }
    // Getters pour les listes
    getCargaisons() {
        return [...this.cargaisons];
    }
    getColis() {
        return [...this.colis];
    }
    getClients() {
        return [...this.clients];
    }
    // Statistiques
    getStatistiques() {
        return {
            totalCargaisons: this.cargaisons.length,
            cargaisonsOuvertes: this.cargaisons.filter(c => c.getEtatGlobal() === "OUVERT").length,
            cargaisonsFermees: this.cargaisons.filter(c => c.getEtatGlobal() === "FERME").length,
            totalColis: this.colis.length,
            colisEnAttente: this.colis.filter(c => c.getEtat() === EtatColis.EN_ATTENTE).length,
            colisEnCours: this.colis.filter(c => c.getEtat() === EtatColis.EN_COURS).length,
            colisArives: this.colis.filter(c => c.getEtat() === EtatColis.ARRIVE).length,
            colisRecuperes: this.colis.filter(c => c.getEtat() === EtatColis.RECUPERE).length,
            colisPerdus: this.colis.filter(c => c.getEtat() === EtatColis.PERDU).length,
            colisArchives: this.colis.filter(c => c.getEtat() === EtatColis.ARCHIVE).length,
            totalClients: this.clients.length
        };
    }
}
