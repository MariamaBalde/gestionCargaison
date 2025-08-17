import { Colis } from "./Colis.js";
import { EtatColis } from "./Enum/EtatColis.js";

/**
 * Interface pour les informations publiques d'un colis
 */
export interface ColisInfo {
    code: string;
    etat: EtatColis;
    typeCargaison: string;
    dateCreation: Date;
    dateArrivee?: Date;
    statut: string;
    destinataire: string; // Nom complet seulement pour la confidentialité
}

/**
 * Service public de suivi de colis - accessible sans authentification
 */
export class SuiviColis {
    private static instance: SuiviColis;
    private colisDatabase: Colis[] = [];

    private constructor() {}

    static getInstance(): SuiviColis {
        if (!SuiviColis.instance) {
            SuiviColis.instance = new SuiviColis();
        }
        return SuiviColis.instance;
    }

    /**
     * Ajoute un colis à la base de données de suivi
     */
    ajouterColis(colis: Colis): void {
        this.colisDatabase.push(colis);
    }

    /**
     * Recherche un colis par son code de suivi
     * Retourne des informations limitées pour la confidentialité
     */
    rechercherParCode(code: string): ColisInfo | null {
        const colis = this.colisDatabase.find(c => c.getCode() === code);
        
        if (!colis) {
            return null;
        }

        // Si le colis est annulé, on ne le retourne pas
        if (colis.getEtat() === EtatColis.ANNULE) {
            return null;
        }

        return {
            code: colis.getCode(),
            etat: colis.getEtat(),
            typeCargaison: colis.getTypeCargaison(),
            dateCreation: colis.getDateCreation(),
            dateArrivee: colis.getDateArrivee(),
            statut: this.obtenirEtatActuel(colis.getCode()),
            destinataire: colis.getDestinataire().getNomComplet()
        };
    }

    /**
     * Obtient l'état actuel détaillé d'un colis
     */
    obtenirEtatActuel(code: string): string {
        const colis = this.colisDatabase.find(c => c.getCode() === code);
        
        if (!colis) {
            return "Code de colis introuvable ou colis annulé.";
        }

        switch (colis.getEtat()) {
            case EtatColis.EN_ATTENTE:
                return "Votre colis est en attente d'expédition. Il sera bientôt pris en charge.";
                
            case EtatColis.EN_COURS:
                const joursEstimes = this.estimerJoursLivraison(colis.getTypeCargaison());
                const dateEstimee = new Date();
                dateEstimee.setDate(dateEstimee.getDate() + joursEstimes);
                return `Votre colis est en transit. Arrivée prévue vers le ${dateEstimee.toLocaleDateString('fr-FR')} (${joursEstimes} jour(s)).`;
                
            case EtatColis.ARRIVE:
                const dateArrivee = colis.getDateArrivee();
                const arriveeStr = dateArrivee ? dateArrivee.toLocaleDateString('fr-FR') : 'récemment';
                return `Votre colis est arrivé à destination le ${arriveeStr}. Vous pouvez le récupérer.`;
                
            case EtatColis.RECUPERE:
                const dateRecuperation = colis.getDateRecuperation();
                const recuperationStr = dateRecuperation ? dateRecuperation.toLocaleDateString('fr-FR') : 'récemment';
                return `Votre colis a été récupéré le ${recuperationStr}. Merci d'avoir utilisé nos services.`;
                
            case EtatColis.PERDU:
                return "Nous sommes désolés, votre colis semble être perdu. Veuillez contacter notre service client.";
                
            case EtatColis.ARCHIVE:
                return "Votre colis a été archivé. Pour plus d'informations, contactez notre service client.";
                
            case EtatColis.ANNULE:
                return "Ce colis a été annulé.";
                
            default:
                return "État du colis inconnu. Veuillez contacter notre service client.";
        }
    }

    /**
     * Estime le nombre de jours de livraison selon le type de cargaison
     */
    private estimerJoursLivraison(typeCargaison: string): number {
        switch (typeCargaison.toLowerCase()) {
            case "aérienne": return Math.floor(Math.random() * 3) + 1; // 1-3 jours
            case "routière": return Math.floor(Math.random() * 5) + 2; // 2-6 jours
            case "maritime": return Math.floor(Math.random() * 14) + 7; // 7-20 jours
            default: return 5;
        }
    }

    /**
     * Retourne le nombre total de colis en suivi
     */
    getNombreColisEnSuivi(): number {
        return this.colisDatabase.filter(c => c.getEtat() !== EtatColis.ANNULE).length;
    }

    /**
     * Recherche tous les colis d'un destinataire (pour usage interne)
     */
    rechercherParDestinataire(nomComplet: string): ColisInfo[] {
        return this.colisDatabase
            .filter(c => c.getDestinataire().getNomComplet().toLowerCase().includes(nomComplet.toLowerCase()))
            .filter(c => c.getEtat() !== EtatColis.ANNULE)
            .map(c => this.rechercherParCode(c.getCode())!)
            .filter(info => info !== null);
    }
}
