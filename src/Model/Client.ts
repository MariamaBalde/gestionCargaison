export class Client {
    private id: string;
    private nom: string;
    private prenom: string;
    private telephone: string;
    private adresse: string;
    private email?: string;
    private dateEnregistrement: Date;

    constructor(nom: string, prenom: string, telephone: string, adresse: string, email?: string) {
        this.id = this.genererIdClient();
        this.nom = nom;
        this.prenom = prenom;
        this.telephone = telephone;
        this.adresse = adresse;
        this.email = email;
        this.dateEnregistrement = new Date();
    }

    private genererIdClient(): string {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `CLI-${timestamp}${random}`.toUpperCase();
    }

    // Getters
    getId(): string { return this.id; }
    getNom(): string { return this.nom; }
    getPrenom(): string { return this.prenom; }
    getTelephone(): string { return this.telephone; }
    getAdresse(): string { return this.adresse; }
    getEmail(): string | undefined { return this.email; }
    getDateEnregistrement(): Date { return this.dateEnregistrement; }

    getNomComplet(): string {
        return `${this.prenom} ${this.nom}`;
    }

    // Setters
    setNom(nom: string): void { this.nom = nom; }
    setPrenom(prenom: string): void { this.prenom = prenom; }
    setTelephone(telephone: string): void { this.telephone = telephone; }
    setAdresse(adresse: string): void { this.adresse = adresse; }
    setEmail(email: string): void { this.email = email; }

    /**
     * Valide les informations du client
     */
    valider(): boolean {
        return this.nom.length > 0 && 
               this.prenom.length > 0 && 
               this.telephone.length > 0 && 
               this.adresse.length > 0;
    }

    /**
     * Retourne une représentation textuelle du client
     */
    toString(): string {
        return `${this.getNomComplet()} - ${this.telephone}`;
    }

    /**
     * Méthode d'enregistrement (simulation)
     */
    enregistrer(): boolean {
        if (this.valider()) {
            console.log(`Client ${this.getNomComplet()} enregistré avec succès`);
            return true;
        }
        console.log("Données client invalides");
        return false;
    }
}
