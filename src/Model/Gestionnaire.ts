import { Cargaison } from "./Cargaison.js";
import { Colis } from "./Colis.js";
import { EtatAvancement } from "./Enum/EtatAvancement.js";
import { EtatGlobal } from "./Enum/EtatGlobal.js";
import { EtatColis } from "./Enum/EtatColis.js";
import { Client } from "./Client.js";
import { Aerienne } from "./Aerienne.js";
import { Maritime } from "./Maritime.js";
import { Routiere } from "./Routiere.js";
import { Parametres } from "./Parametres.js";


export class Gestionnaire {
    private id: number;
    private nom: string;
    private prenom: string;
    private email: string;
    private telephone: string;
    private motDePasse: string;
    private cargaisons: Cargaison[] = [];
    private colis: Colis[] = [];
    private clients: Client[] = [];

    constructor(
        id: number,
        nom: string,
        prenom: string,
        email: string,
        telephone: string,
        motDePasse: string
    ) {
        this.id = id;
        this.nom = nom;
        this.prenom = prenom;
        this.email = email;
        this.telephone = telephone;
        this.motDePasse = motDePasse;
    }

    getId(): number { return this.id; }
    getNom(): string { return this.nom; }
    getPrenom(): string { return this.prenom; }
    getEmail(): string { return this.email; }
    getTelephone(): string { return this.telephone; }
    getNomComplet(): string { return `${this.prenom} ${this.nom}`; }

    verifierMotDePasse(motDePasse: string): boolean {
        return this.motDePasse === motDePasse;
    }

    creerCargaison(type: string, distance: number, poidsMax: number = 1000): Cargaison | null {
        let cargaison: Cargaison;
        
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

    fermerCargaison(cargaisonId: number): boolean {
        const cargaison = this.cargaisons[cargaisonId];
        return cargaison ? cargaison.fermerCargaison() : false;
    }

    rouvrirCargaison(cargaisonId: number): boolean {
        const cargaison = this.cargaisons[cargaisonId];
        return cargaison ? cargaison.rouvrirCargaison() : false;
    }

    rechercherCargaison(criteres: {
        code?: string;
        type?: string;
        lieuDepart?: string;
        lieuArrivee?: string;
        dateDepart?: Date;
        dateArrivee?: Date;
    }): Cargaison[] {
        let resultats = this.cargaisons;

        if (criteres.code) {
            resultats = resultats.filter(c => c.getNumero().includes(criteres.code!));
        }
        if (criteres.type) {
            resultats = resultats.filter(c => c.getType().toLowerCase().includes(criteres.type!.toLowerCase()));
        }
        if (criteres.lieuDepart) {
            resultats = resultats.filter(c => 
                c.getLieuDepart().nom.toLowerCase().includes(criteres.lieuDepart!.toLowerCase())
            );
        }
        if (criteres.lieuArrivee) {
            resultats = resultats.filter(c => 
                c.getLieuArrivee().nom.toLowerCase().includes(criteres.lieuArrivee!.toLowerCase())
            );
        }

        return resultats;
    }

    enregistrerColis(colis: Colis): boolean {
        this.colis.push(colis);
        return true;
    }

    rechercherColis(code: string): Colis | null {
        return this.colis.find(c => c.getCode() === code) || null;
    }

    changerEtatColis(colisId: number, etat: EtatColis): boolean {
        const colis = this.colis[colisId];
        if (colis) {
            colis.setEtat(etat);
            return true;
        }
        return false;
    }

    marquerColisPerdu(colisId: number): boolean {
        const colis = this.colis[colisId];
        if (colis) {
            colis.marquerCommePerdu();
            return true;
        }
        return false;
    }

    archiverColis(colisId: number): boolean {
        const colis = this.colis[colisId];
        if (colis) {
            colis.archiver();
            return true;
        }
        return false;
    }

    annulerColis(colisId: number): boolean {
        const colis = this.colis[colisId];
        return colis ? colis.annuler() : false;
    }

    enregistrerClient(client: Client): boolean {
        this.clients.push(client);
        return true;
    }

    getCargaisons(): Cargaison[] { return [...this.cargaisons]; }
    getColis(): Colis[] { return [...this.colis]; }
    getClients(): Client[] { return [...this.clients]; }
}
