import { Produit } from "./Produit.js";
import { EtatAvancement } from "./Enum/EtatAvancement.js";
import { EtatGlobal } from "./Enum/EtatGlobal.js";
import { Coordonnee } from "./Coordonnee.js";

// Interface pour les coordonnées simples
export interface CoordonneeSimple {
    latitude: number;
    longitude: number;
    nom: string;
}

export abstract class Cargaison {
    protected numero: string;
    protected poidsMax: number;
    protected produits: Produit[] = [];
    protected distance: number;
    protected lieuDepart: CoordonneeSimple;
    protected lieuArrivee: CoordonneeSimple;
    protected etatAvancement: EtatAvancement;
    protected etatGlobal: EtatGlobal;
    protected dateCreation: Date;
    protected dateDepart?: Date;
    protected dateArrivee?: Date;

    constructor(distance: number, poidsMax: number = 1000) {
        this.numero = this.genererNumero();
        this.distance = distance;
        this.poidsMax = poidsMax;
        this.etatAvancement = EtatAvancement.EN_ATTENTE;
        this.etatGlobal = EtatGlobal.OUVERT;
        this.dateCreation = new Date();
        this.lieuDepart = { latitude: 0, longitude: 0, nom: "Non défini" };
        this.lieuArrivee = { latitude: 0, longitude: 0, nom: "Non défini" };
    }

    private genererNumero(): string {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `CG-${timestamp}-${random}`.toUpperCase();
    }

    // Getters
    getNumero(): string { return this.numero; }
    getPoidsMax(): number { return this.poidsMax; }
    getDistance(): number { return this.distance; }
    getLieuDepart(): CoordonneeSimple { return this.lieuDepart; }
    getLieuArrivee(): CoordonneeSimple { return this.lieuArrivee; }
    getEtatAvancement(): EtatAvancement { return this.etatAvancement; }
    getEtatGlobal(): EtatGlobal { return this.etatGlobal; }
    getDateCreation(): Date { return this.dateCreation; }
    getDateDepart(): Date | undefined { return this.dateDepart; }
    getDateArrivee(): Date | undefined { return this.dateArrivee; }
    getProduits(): Produit[] { return this.produits; }

    // Setters
    setDistance(distance: number): void { this.distance = distance; }
    setPoidsMax(poidsMax: number): void { this.poidsMax = poidsMax; }
    setLieuDepart(lieu: CoordonneeSimple): void { this.lieuDepart = lieu; }
    setLieuArrivee(lieu: CoordonneeSimple): void { this.lieuArrivee = lieu; }
    setDateDepart(date: Date): void { this.dateDepart = date; }
    setDateArrivee(date: Date): void { this.dateArrivee = date; }

    setEtatAvancement(etat: EtatAvancement): void {
        this.etatAvancement = etat;
    }

    nbProduit(): number {
        return this.produits.length;
    }

    poidsTotal(): number {
        return this.produits.reduce((total, produit) => total + produit.getPoids(), 0);
    }

    ajouterProduit(produit: Produit): boolean {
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

    fermerCargaison(): boolean {
        if (this.etatGlobal === EtatGlobal.FERME) {
            return false;
        }
        this.etatGlobal = EtatGlobal.FERME;
        return true;
    }

    rouvrirCargaison(): boolean {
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

    abstract getType(): string;
    abstract calculerFrais(): number;
    abstract sommeTotale(): number;
}
