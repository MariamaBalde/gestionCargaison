import { Aerienne } from "./Model/Aerienne.js";
import { Maritime } from "./Model/Maritime.js";
import { Routiere } from "./Model/Routiere.js";
import { Alimentaire } from "./Model/Alimentaire.js";
import { Chimique } from "./Model/Chimique.js";
import { Fragile } from "./Model/Fragile.js";
import { Incassable } from "./Model/Incassable.js";
import { Client } from "./Model/Client.js";
import { Colis } from "./Model/Colis.js";
import { Gestionnaire } from "./Model/Gestionnaire.js";
import { EtatColis } from "./Model/Enum/EtatColis.js";
import { EtatAvancement, EtatGlobal } from "./Model/Enum/index.js";
import { ApiService, apiService } from "./ApiService.js";

export { 
    Aerienne, Maritime, Routiere, 
    Alimentaire, Chimique, Fragile, Incassable,
    Client, Colis, EtatColis,
    Gestionnaire,
    EtatAvancement, EtatGlobal,
    ApiService, apiService
};

const cargaisonAerienne = new Aerienne(10);  
const cargaisonMaritime = new Maritime(20);   
const cargaisonRoutiere = new Routiere(15); 

const prodAlim = new Alimentaire("Riz", 2);
const prodChim = new Chimique("Acide", 1, 5);
const prodFragile = new Fragile("Vase", 3);
const prodIncassable = new Incassable("Marteau", 4);

function ajouterEtAfficher(cargaison: any, produit: any) {
    const ok = cargaison.ajouterProduit(produit);
    if (ok) {
        console.log(`Produit ajouté: ${produit.getLibelle()} dans cargaison (${cargaison.constructor.name})`);
        console.log(`Montant actuel de la cargaison: ${cargaison.sommeTotale()} F`);
        console.log(`Nombre de produits: ${cargaison.nbProduit()}`);
    }
}

ajouterEtAfficher(cargaisonAerienne, prodAlim);      
ajouterEtAfficher(cargaisonAerienne, prodChim);      
ajouterEtAfficher(cargaisonAerienne, prodFragile);   
ajouterEtAfficher(cargaisonAerienne, prodIncassable);

ajouterEtAfficher(cargaisonMaritime, prodAlim);      
ajouterEtAfficher(cargaisonMaritime, prodChim);      
ajouterEtAfficher(cargaisonMaritime, prodFragile);   
ajouterEtAfficher(cargaisonMaritime, prodIncassable);

ajouterEtAfficher(cargaisonRoutiere, prodAlim);      
ajouterEtAfficher(cargaisonRoutiere, prodChim);    
ajouterEtAfficher(cargaisonRoutiere, prodFragile);  
ajouterEtAfficher(cargaisonRoutiere, prodIncassable);


for (let i = 0; i < 10; i++) {
    ajouterEtAfficher(cargaisonAerienne, new Alimentaire("Produit" + i, 1));
}

console.log(`Aerienne: Somme totale = ${cargaisonAerienne.sommeTotale()} F, Nombre de produits = ${cargaisonAerienne.nbProduit()}`);
console.log(`Maritime: Somme totale = ${cargaisonMaritime.sommeTotale()} F, Nombre de produits = ${cargaisonMaritime.nbProduit()}`);
console.log(`Routiere: Somme totale = ${cargaisonRoutiere.sommeTotale()} F, Nombre de produits = ${cargaisonRoutiere.nbProduit()}`);

export const gestionnaire = new Gestionnaire(1, "Diallo", "Mamadou", "test@example.com", "123456789", "password123");

export const cargaisons = [
    new Aerienne(10),
    new Maritime(20),
    new Routiere(15)
];

export const produits: any[] = [];

export function ajouterProduitGlobal(produit: any) {
    produits.push(produit);
}

export function getStats() {
    return {
        totalProduits: produits.length,
        cargaisonsActives: cargaisons.length,
        totalCargaisons: gestionnaire.getCargaisons().length,
        totalColis: gestionnaire.getColis().length,
        totalClients: gestionnaire.getClients().length
    };
}