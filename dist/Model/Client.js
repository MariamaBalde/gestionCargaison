export class Client {
    constructor(nom, prenom, telephone, adresse, email) {
        this.id = this.genererIdClient();
        this.nom = nom;
        this.prenom = prenom;
        this.telephone = telephone;
        this.adresse = adresse;
        this.email = email;
        this.dateEnregistrement = new Date();
    }
    genererIdClient() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `CLI-${timestamp}${random}`.toUpperCase();
    }
    // Getters
    getId() { return this.id; }
    getNom() { return this.nom; }
    getPrenom() { return this.prenom; }
    getTelephone() { return this.telephone; }
    getAdresse() { return this.adresse; }
    getEmail() { return this.email; }
    getDateEnregistrement() { return this.dateEnregistrement; }
    getNomComplet() {
        return `${this.prenom} ${this.nom}`;
    }
    // Setters
    setNom(nom) { this.nom = nom; }
    setPrenom(prenom) { this.prenom = prenom; }
    setTelephone(telephone) { this.telephone = telephone; }
    setAdresse(adresse) { this.adresse = adresse; }
    setEmail(email) { this.email = email; }
    /**
     * Valide les informations du client
     */
    valider() {
        return this.nom.length > 0 &&
            this.prenom.length > 0 &&
            this.telephone.length > 0 &&
            this.adresse.length > 0;
    }
    /**
     * Retourne une représentation textuelle du client
     */
    toString() {
        return `${this.getNomComplet()} - ${this.telephone}`;
    }
    /**
     * Méthode d'enregistrement (simulation)
     */
    enregistrer() {
        if (this.valider()) {
            console.log(`Client ${this.getNomComplet()} enregistré avec succès`);
            return true;
        }
        console.log("Données client invalides");
        return false;
    }
}
