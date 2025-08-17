import { EtatAvancement } from "./Enum/EtatAvancement.js";
import { EtatGlobal } from "./Enum/EtatGlobal.js";
export class Cargaison {
    constructor(distance, poidsMax = 1000) {
        this.produits = [];
        this.numero = this.genererNumero();
        this.distance = distance;
        this.poidsMax = poidsMax;
        this.etatAvancement = EtatAvancement.EN_ATTENTE;
        this.etatGlobal = EtatGlobal.OUVERT;
        this.dateCreation = new Date();
        this.lieuDepart = { latitude: 0, longitude: 0, nom: "Non défini" };
        this.lieuArrivee = { latitude: 0, longitude: 0, nom: "Non défini" };
    }
    genererNumero() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `CG-${timestamp}-${random}`.toUpperCase();
    }
    // Getters
    getNumero() { return this.numero; }
    getPoidsMax() { return this.poidsMax; }
    getDistance() { return this.distance; }
    getLieuDepart() { return this.lieuDepart; }
    getLieuArrivee() { return this.lieuArrivee; }
    getEtatAvancement() { return this.etatAvancement; }
    getEtatGlobal() { return this.etatGlobal; }
    getDateCreation() { return this.dateCreation; }
    getDateDepart() { return this.dateDepart; }
    getDateArrivee() { return this.dateArrivee; }
    getProduits() { return this.produits; }
    // Setters
    setDistance(distance) { this.distance = distance; }
    setPoidsMax(poidsMax) { this.poidsMax = poidsMax; }
    setLieuDepart(lieu) { this.lieuDepart = lieu; }
    setLieuArrivee(lieu) { this.lieuArrivee = lieu; }
    setDateDepart(date) { this.dateDepart = date; }
    setDateArrivee(date) { this.dateArrivee = date; }
    setEtatAvancement(etat) {
        this.etatAvancement = etat;
    }
    nbProduit() {
        return this.produits.length;
    }
    poidsTotal() {
        return this.produits.reduce((total, produit) => total + produit.getPoids(), 0);
    }
    ajouterProduit(produit) {
        if (this.etatGlobal === EtatGlobal.FERME) {
            console.log("Impossible d'ajouter un produit à une cargaison fermée !");
            return false;
        }
        if (this.produits.length >= 10) {
            console.log("Cargaison pleine !");
            return false;
        }
        if (this.poidsTotal() + produit.getPoids() > this.poidsMax) {
            console.log("Poids maximum dépassé !");
            return false;
        }
        this.produits.push(produit);
        return true;
    }
    fermerCargaison() {
        if (this.etatGlobal === EtatGlobal.FERME) {
            return false;
        }
        this.etatGlobal = EtatGlobal.FERME;
        return true;
    }
    rouvrirCargaison() {
        if (this.etatGlobal === EtatGlobal.OUVERT) {
            return false;
        }
        if (this.etatAvancement !== EtatAvancement.EN_ATTENTE) {
            console.log("Impossible de rouvrir une cargaison qui n'est pas en attente");
            return false;
        }
        this.etatGlobal = EtatGlobal.OUVERT;
        return true;
    }
}
