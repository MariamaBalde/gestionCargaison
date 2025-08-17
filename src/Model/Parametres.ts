/**
 * Classe singleton pour gérer les paramètres système de l'application
 */
export class Parametres {
    private static instance: Parametres;
    
    private delaiArchivageAuto: number = 30; // jours
    private prixMinimum: number = 10000; // F CFA
    private deviseDefaut: string = "F CFA";
    
    // Paramètres de transport
    private tarifBaseAerien: number = 1000; // F par kg/km
    private tarifBaseMaritime: number = 100; // F par kg/km (alimentaire)
    private tarifMaritimeChimique: number = 500; // F par kg/km
    private tarifMaritimeMateriel: number = 800; // F par kg/km
    private tarifBaseRoutier: number = 300; // F par kg/km
    
    // Limites système
    private nombreMaxProduitsParCargaison: number = 10;
    private poidsMaxDefautCargaison: number = 1000; // kg
    
    // Notifications
    private emailNotificationsActives: boolean = true;
    private smsNotificationsActives: boolean = true;

    private constructor() {
        this.chargerParametres();
    }

    static getInstance(): Parametres {
        if (!Parametres.instance) {
            Parametres.instance = new Parametres();
        }
        return Parametres.instance;
    }

    // Getters pour délai d'archivage
    obtenirDelaiArchivage(): number {
        return this.delaiArchivageAuto;
    }

    setDelaiArchivage(jours: number): void {
        if (jours > 0) {
            this.delaiArchivageAuto = jours;
            this.sauvegarderParametres();
        }
    }

    // Getters pour prix minimum
    obtenirPrixMinimum(): number {
        return this.prixMinimum;
    }

    setPrixMinimum(prix: number): void {
        if (prix > 0) {
            this.prixMinimum = prix;
            this.sauvegarderParametres();
        }
    }

    // Devise
    getDeviseDefaut(): string {
        return this.deviseDefaut;
    }

    setDeviseDefaut(devise: string): void {
        this.deviseDefaut = devise;
        this.sauvegarderParametres();
    }

    // Tarifs de transport
    getTarifBaseAerien(): number { return this.tarifBaseAerien; }
    getTarifBaseMaritime(): number { return this.tarifBaseMaritime; }
    getTarifMaritimeChimique(): number { return this.tarifMaritimeChimique; }
    getTarifMaritimeMateriel(): number { return this.tarifMaritimeMateriel; }
    getTarifBaseRoutier(): number { return this.tarifBaseRoutier; }

    setTarifBaseAerien(tarif: number): void {
        if (tarif > 0) {
            this.tarifBaseAerien = tarif;
            this.sauvegarderParametres();
        }
    }

    setTarifBaseMaritime(tarif: number): void {
        if (tarif > 0) {
            this.tarifBaseMaritime = tarif;
            this.sauvegarderParametres();
        }
    }

    setTarifMaritimeChimique(tarif: number): void {
        if (tarif > 0) {
            this.tarifMaritimeChimique = tarif;
            this.sauvegarderParametres();
        }
    }

    setTarifMaritimeMateriel(tarif: number): void {
        if (tarif > 0) {
            this.tarifMaritimeMateriel = tarif;
            this.sauvegarderParametres();
        }
    }

    setTarifBaseRoutier(tarif: number): void {
        if (tarif > 0) {
            this.tarifBaseRoutier = tarif;
            this.sauvegarderParametres();
        }
    }

    // Limites système
    getNombreMaxProduitsParCargaison(): number {
        return this.nombreMaxProduitsParCargaison;
    }

    setNombreMaxProduitsParCargaison(nombre: number): void {
        if (nombre > 0) {
            this.nombreMaxProduitsParCargaison = nombre;
            this.sauvegarderParametres();
        }
    }

    getPoidsMaxDefautCargaison(): number {
        return this.poidsMaxDefautCargaison;
    }

    setPoidsMaxDefautCargaison(poids: number): void {
        if (poids > 0) {
            this.poidsMaxDefautCargaison = poids;
            this.sauvegarderParametres();
        }
    }

    // Notifications
    isEmailNotificationsActives(): boolean {
        return this.emailNotificationsActives;
    }

    setEmailNotifications(actives: boolean): void {
        this.emailNotificationsActives = actives;
        this.sauvegarderParametres();
    }

    isSmsNotificationsActives(): boolean {
        return this.smsNotificationsActives;
    }

    setSmsNotifications(actives: boolean): void {
        this.smsNotificationsActives = actives;
        this.sauvegarderParametres();
    }

    /**
     * Calcule le prix selon le type de cargaison, produit et distance
     */
    calculerPrix(typeCargaison: string, typeProduit: string, poids: number, distance: number): number {
        let tarif = 0;
        
        switch (typeCargaison.toLowerCase()) {
            case "aérienne":
                tarif = this.tarifBaseAerien;
                break;
            case "maritime":
                if (typeProduit.toLowerCase().includes("chimique")) {
                    tarif = this.tarifMaritimeChimique;
                } else if (typeProduit.toLowerCase().includes("materiel")) {
                    tarif = this.tarifMaritimeMateriel;
                } else {
                    tarif = this.tarifBaseMaritime;
                }
                break;
            case "routière":
                tarif = this.tarifBaseRoutier;
                break;
            default:
                tarif = this.tarifBaseRoutier; // Par défaut
        }
        
        const prixCalcule = poids * distance * tarif;
        return Math.max(prixCalcule, this.prixMinimum);
    }

    /**
     * Charge les paramètres depuis le stockage local
     */
    private chargerParametres(): void {
        try {
            const parametresSauvegardes = localStorage.getItem('cargoManagerParametres');
            if (parametresSauvegardes) {
                const parametres = JSON.parse(parametresSauvegardes);
                Object.assign(this, parametres);
            }
        } catch (error) {
            console.warn('Impossible de charger les paramètres sauvegardés:', error);
        }
    }

    /**
     * Sauvegarde les paramètres dans le stockage local
     */
    private sauvegarderParametres(): void {
        try {
            const parametresAExporter = {
                delaiArchivageAuto: this.delaiArchivageAuto,
                prixMinimum: this.prixMinimum,
                deviseDefaut: this.deviseDefaut,
                tarifBaseAerien: this.tarifBaseAerien,
                tarifBaseMaritime: this.tarifBaseMaritime,
                tarifMaritimeChimique: this.tarifMaritimeChimique,
                tarifMaritimeMateriel: this.tarifMaritimeMateriel,
                tarifBaseRoutier: this.tarifBaseRoutier,
                nombreMaxProduitsParCargaison: this.nombreMaxProduitsParCargaison,
                poidsMaxDefautCargaison: this.poidsMaxDefautCargaison,
                emailNotificationsActives: this.emailNotificationsActives,
                smsNotificationsActives: this.smsNotificationsActives
            };
            
            localStorage.setItem('cargoManagerParametres', JSON.stringify(parametresAExporter));
        } catch (error) {
            console.warn('Impossible de sauvegarder les paramètres:', error);
        }
    }

    /**
     * Réinitialise tous les paramètres aux valeurs par défaut
     */
    reinitialiser(): void {
        this.delaiArchivageAuto = 30;
        this.prixMinimum = 10000;
        this.deviseDefaut = "F CFA";
        this.tarifBaseAerien = 1000;
        this.tarifBaseMaritime = 100;
        this.tarifMaritimeChimique = 500;
        this.tarifMaritimeMateriel = 800;
        this.tarifBaseRoutier = 300;
        this.nombreMaxProduitsParCargaison = 10;
        this.poidsMaxDefautCargaison = 1000;
        this.emailNotificationsActives = true;
        this.smsNotificationsActives = true;
        
        this.sauvegarderParametres();
    }

    /**
     * Exporte tous les paramètres au format JSON
     */
    exporterParametres(): string {
        return JSON.stringify({
            delaiArchivageAuto: this.delaiArchivageAuto,
            prixMinimum: this.prixMinimum,
            deviseDefaut: this.deviseDefaut,
            tarifBaseAerien: this.tarifBaseAerien,
            tarifBaseMaritime: this.tarifBaseMaritime,
            tarifMaritimeChimique: this.tarifMaritimeChimique,
            tarifMaritimeMateriel: this.tarifMaritimeMateriel,
            tarifBaseRoutier: this.tarifBaseRoutier,
            nombreMaxProduitsParCargaison: this.nombreMaxProduitsParCargaison,
            poidsMaxDefautCargaison: this.poidsMaxDefautCargaison,
            emailNotificationsActives: this.emailNotificationsActives,
            smsNotificationsActives: this.smsNotificationsActives
        }, null, 2);
    }
}
