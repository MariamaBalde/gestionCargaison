import { Client } from "./Client.js";
import { Produit } from "./Produit.js";
import { EtatColis } from "./Enum/EtatColis.js";

export class Colis {
    private code: string;
    private expediteur: Client;
    private destinataire: Client;
    private produits: Produit[];
    private nombreColis: number;
    private poidsTotal: number;
    private typeCargaison: string;
    private prix: number;
    private etat: EtatColis;
    private dateCreation: Date;
    private dateArrivee?: Date;
    private dateRecuperation?: Date;
    private cargaisonId?: string;

    constructor(
        expediteur: Client,
        destinataire: Client,
        produits: Produit[],
        nombreColis: number,
        typeCargaison: string
    ) {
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

    private genererCode(): string {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 6);
        return `COL-${timestamp}-${random}`.toUpperCase();
    }

    private calculerPoidsTotal(): number {
        return this.produits.reduce((total, produit) => total + produit.getPoids(), 0);
    }

    private calculerPrix(): number {
        let prixCalcule = this.poidsTotal * 1000; // 1000 F par kg
        
        // Prix minimum de 10.000 F
        if (prixCalcule < 10000) {
            prixCalcule = 10000;
        }

        return prixCalcule;
    }

    // Getters
    getCode(): string { return this.code; }
    getExpediteur(): Client { return this.expediteur; }
    getDestinataire(): Client { return this.destinataire; }
    getProduits(): Produit[] { return this.produits; }
    getNombreColis(): number { return this.nombreColis; }
    getPoidsTotal(): number { return this.poidsTotal; }
    getTypeCargaison(): string { return this.typeCargaison; }
    getPrix(): number { return this.prix; }
    getEtat(): EtatColis { return this.etat; }
    getDateCreation(): Date { return this.dateCreation; }
    getDateArrivee(): Date | undefined { return this.dateArrivee; }
    getDateRecuperation(): Date | undefined { return this.dateRecuperation; }
    getCargaisonId(): string | undefined { return this.cargaisonId; }

    // Setters
    setEtat(etat: EtatColis): void {
        this.etat = etat;
        
        if (etat === EtatColis.ARRIVE) {
            this.dateArrivee = new Date();
        } else if (etat === EtatColis.RECUPERE) {
            this.dateRecuperation = new Date();
        }
    }

    setCargaisonId(id: string): void {
        this.cargaisonId = id;
    }

    marquerCommePerdu(): void {
        this.setEtat(EtatColis.PERDU);
    }

    marquerCommeRecupere(): void {
        this.setEtat(EtatColis.RECUPERE);
    }

    archiver(): void {
        this.setEtat(EtatColis.ARCHIVE);
    }

    annuler(): boolean {
        if (this.etat === EtatColis.EN_ATTENTE) {
            this.setEtat(EtatColis.ANNULE);
            return true;
        }
        return false;
    }

    getStatutDetaille(): string {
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

    private estimerJoursLivraison(): number {
        // Estimation basée sur le type de cargaison
        switch (this.typeCargaison.toLowerCase()) {
            case "aérienne": return Math.floor(Math.random() * 3) + 1; // 1-3 jours
            case "routière": return Math.floor(Math.random() * 5) + 2; // 2-6 jours
            case "maritime": return Math.floor(Math.random() * 14) + 7; // 7-20 jours
            default: return 5;
        }
    }

    genererRecu(): string {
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
