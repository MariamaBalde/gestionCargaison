import { EtatColis } from "./Enum/EtatColis.js";
export class Colis {
    constructor(expediteur, destinataire, produits, nombreColis, typeCargaison) {
        this.code = this.genererCode();
        this.expediteur = expediteur;
        this.destinataire = destinataire;
        this.produits = produits;
        this.nombreColis = nombreColis;
        this.typeCargaison = typeCargaison;
        this.poidsTotal = this.calculerPoidsTotal();
        this.prix = this.calculerPrix();
        this.etat = EtatColis.EN_ATTENTE;
        this.dateCreation = new Date();
    }
    genererCode() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 6);
        return `COL-${timestamp}-${random}`.toUpperCase();
    }
    calculerPoidsTotal() {
        return this.produits.reduce((total, produit) => total + produit.getPoids(), 0);
    }
    calculerPrix() {
        let prixCalcule = this.poidsTotal * 1000; // 1000 F par kg
        // Prix minimum de 10.000 F
        if (prixCalcule < 10000) {
            prixCalcule = 10000;
        }
        return prixCalcule;
    }
    // Getters
    getCode() { return this.code; }
    getExpediteur() { return this.expediteur; }
    getDestinataire() { return this.destinataire; }
    getProduits() { return this.produits; }
    getNombreColis() { return this.nombreColis; }
    getPoidsTotal() { return this.poidsTotal; }
    getTypeCargaison() { return this.typeCargaison; }
    getPrix() { return this.prix; }
    getEtat() { return this.etat; }
    getDateCreation() { return this.dateCreation; }
    getDateArrivee() { return this.dateArrivee; }
    getDateRecuperation() { return this.dateRecuperation; }
    getCargaisonId() { return this.cargaisonId; }
    // Setters
    setEtat(etat) {
        this.etat = etat;
        if (etat === EtatColis.ARRIVE) {
            this.dateArrivee = new Date();
        }
        else if (etat === EtatColis.RECUPERE) {
            this.dateRecuperation = new Date();
        }
    }
    setCargaisonId(id) {
        this.cargaisonId = id;
    }
    marquerCommePerdu() {
        this.setEtat(EtatColis.PERDU);
    }
    marquerCommeRecupere() {
        this.setEtat(EtatColis.RECUPERE);
    }
    archiver() {
        this.setEtat(EtatColis.ARCHIVE);
    }
    annuler() {
        if (this.etat === EtatColis.EN_ATTENTE) {
            this.setEtat(EtatColis.ANNULE);
            return true;
        }
        return false;
    }
    getStatutDetaille() {
        switch (this.etat) {
            case EtatColis.EN_ATTENTE:
                return "En attente d'expédition";
            case EtatColis.EN_COURS:
                const joursEstimes = this.estimerJoursLivraison();
                return `En transit - Arrivée prévue dans ${joursEstimes} jour(s)`;
            case EtatColis.ARRIVE:
                return "Arrivé à destination";
            case EtatColis.RECUPERE:
                return "Récupéré par le destinataire";
            case EtatColis.PERDU:
                return "Colis perdu";
            case EtatColis.ARCHIVE:
                return "Archivé";
            case EtatColis.ANNULE:
                return "Annulé";
            default:
                return "Statut inconnu";
        }
    }
    estimerJoursLivraison() {
        // Estimation basée sur le type de cargaison
        switch (this.typeCargaison.toLowerCase()) {
            case "aérienne": return Math.floor(Math.random() * 3) + 1; // 1-3 jours
            case "routière": return Math.floor(Math.random() * 5) + 2; // 2-6 jours
            case "maritime": return Math.floor(Math.random() * 14) + 7; // 7-20 jours
            default: return 5;
        }
    }
    genererRecu() {
        return `
========================================
              REÇU D'EXPÉDITION
========================================
Code colis: ${this.code}
Date: ${this.dateCreation.toLocaleDateString('fr-FR')}

EXPÉDITEUR:
${this.expediteur.getNomComplet()}
${this.expediteur.getAdresse()}
Tél: ${this.expediteur.getTelephone()}
${this.expediteur.getEmail() ? 'Email: ' + this.expediteur.getEmail() : ''}

DESTINATAIRE:
${this.destinataire.getNomComplet()}
${this.destinataire.getAdresse()}
Tél: ${this.destinataire.getTelephone()}
${this.destinataire.getEmail() ? 'Email: ' + this.destinataire.getEmail() : ''}

DÉTAILS COLIS:
Nombre de colis: ${this.nombreColis}
Poids total: ${this.poidsTotal} kg
Type de cargaison: ${this.typeCargaison}

PRIX: ${this.prix.toLocaleString()} F CFA

========================================
Code de suivi: ${this.code}
Gardez ce reçu précieusement
========================================
        `;
    }
}
