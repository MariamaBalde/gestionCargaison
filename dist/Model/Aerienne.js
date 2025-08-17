import { Cargaison } from "./Cargaison.js";
import { Alimentaire } from "./Alimentaire.js";
import { Chimique } from "./Chimique.js";
import { Materiel } from "./Materiel.js";
export class Aerienne extends Cargaison {
    getType() {
        return "Aérienne";
    }
    ajouterProduit(produit) {
        if (produit instanceof Chimique) {
            console.log("Produit chimique interdit en cargaison aérienne !");
            return false;
        }
        return super.ajouterProduit(produit);
    }
    calculerFrais() {
        let total = 0;
        for (const p of this.produits) {
            if (p instanceof Alimentaire || p instanceof Materiel) {
                total += p.getPoids() * this.distance * 1000;
            }
        }
        return total;
    }
    sommeTotale() {
        return this.calculerFrais();
    }
}
