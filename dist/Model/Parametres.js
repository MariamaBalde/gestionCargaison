/**
 * Classe singleton pour gérer les paramètres système de l'application
 */
export class Parametres {
    constructor() {
        this.delaiArchivageAuto = 30; // jours
        this.prixMinimum = 10000; // F CFA
        this.deviseDefaut = "F CFA";
        // Paramètres de transport
        this.tarifBaseAerien = 1000; // F par kg/km
        this.tarifBaseMaritime = 100; // F par kg/km (alimentaire)
        this.tarifMaritimeChimique = 500; // F par kg/km
        this.tarifMaritimeMateriel = 800; // F par kg/km
        this.tarifBaseRoutier = 300; // F par kg/km
        // Limites système
        this.nombreMaxProduitsParCargaison = 10;
        this.poidsMaxDefautCargaison = 1000; // kg
        // Notifications
        this.emailNotificationsActives = true;
        this.smsNotificationsActives = true;
        this.chargerParametres();
    }
    static getInstance() {
        if (!Parametres.instance) {
            Parametres.instance = new Parametres();
        }
        return Parametres.instance;
    }
    // Getters pour délai d'archivage
    obtenirDelaiArchivage() {
        return this.delaiArchivageAuto;
    }
    setDelaiArchivage(jours) {
        if (jours > 0) {
            this.delaiArchivageAuto = jours;
            this.sauvegarderParametres();
        }
    }
    // Getters pour prix minimum
    obtenirPrixMinimum() {
        return this.prixMinimum;
    }
    setPrixMinimum(prix) {
        if (prix > 0) {
            this.prixMinimum = prix;
            this.sauvegarderParametres();
        }
    }
    // Devise
    getDeviseDefaut() {
        return this.deviseDefaut;
    }
    setDeviseDefaut(devise) {
        this.deviseDefaut = devise;
        this.sauvegarderParametres();
    }
    // Tarifs de transport
    getTarifBaseAerien() { return this.tarifBaseAerien; }
    getTarifBaseMaritime() { return this.tarifBaseMaritime; }
    getTarifMaritimeChimique() { return this.tarifMaritimeChimique; }
    getTarifMaritimeMateriel() { return this.tarifMaritimeMateriel; }
    getTarifBaseRoutier() { return this.tarifBaseRoutier; }
    setTarifBaseAerien(tarif) {
        if (tarif > 0) {
            this.tarifBaseAerien = tarif;
            this.sauvegarderParametres();
        }
    }
    setTarifBaseMaritime(tarif) {
        if (tarif > 0) {
            this.tarifBaseMaritime = tarif;
            this.sauvegarderParametres();
        }
    }
    setTarifMaritimeChimique(tarif) {
        if (tarif > 0) {
            this.tarifMaritimeChimique = tarif;
            this.sauvegarderParametres();
        }
    }
    setTarifMaritimeMateriel(tarif) {
        if (tarif > 0) {
            this.tarifMaritimeMateriel = tarif;
            this.sauvegarderParametres();
        }
    }
    setTarifBaseRoutier(tarif) {
        if (tarif > 0) {
            this.tarifBaseRoutier = tarif;
            this.sauvegarderParametres();
        }
    }
    // Limites système
    getNombreMaxProduitsParCargaison() {
        return this.nombreMaxProduitsParCargaison;
    }
    setNombreMaxProduitsParCargaison(nombre) {
        if (nombre > 0) {
            this.nombreMaxProduitsParCargaison = nombre;
            this.sauvegarderParametres();
        }
    }
    getPoidsMaxDefautCargaison() {
        return this.poidsMaxDefautCargaison;
    }
    setPoidsMaxDefautCargaison(poids) {
        if (poids > 0) {
            this.poidsMaxDefautCargaison = poids;
            this.sauvegarderParametres();
        }
    }
    // Notifications
    isEmailNotificationsActives() {
        return this.emailNotificationsActives;
    }
    setEmailNotifications(actives) {
        this.emailNotificationsActives = actives;
        this.sauvegarderParametres();
    }
    isSmsNotificationsActives() {
        return this.smsNotificationsActives;
    }
    setSmsNotifications(actives) {
        this.smsNotificationsActives = actives;
        this.sauvegarderParametres();
    }
    /**
     * Calcule le prix selon le type de cargaison, produit et distance
     */
    calculerPrix(typeCargaison, typeProduit, poids, distance) {
        let tarif = 0;
        switch (typeCargaison.toLowerCase()) {
            case "aérienne":
                tarif = this.tarifBaseAerien;
                break;
            case "maritime":
                if (typeProduit.toLowerCase().includes("chimique")) {
                    tarif = this.tarifMaritimeChimique;
                }
                else if (typeProduit.toLowerCase().includes("materiel")) {
                    tarif = this.tarifMaritimeMateriel;
                }
                else {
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
    chargerParametres() {
        try {
            const parametresSauvegardes = localStorage.getItem('cargoManagerParametres');
            if (parametresSauvegardes) {
                const parametres = JSON.parse(parametresSauvegardes);
                Object.assign(this, parametres);
            }
        }
        catch (error) {
            console.warn('Impossible de charger les paramètres sauvegardés:', error);
        }
    }
    /**
     * Sauvegarde les paramètres dans le stockage local
     */
    sauvegarderParametres() {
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
        }
        catch (error) {
            console.warn('Impossible de sauvegarder les paramètres:', error);
        }
    }
    /**
     * Réinitialise tous les paramètres aux valeurs par défaut
     */
    reinitialiser() {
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
    exporterParametres() {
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
