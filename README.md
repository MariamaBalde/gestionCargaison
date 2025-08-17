# CargoManager Pro - Système de Gestion des Cargaisons

Une application complète de gestion des cargaisons développée en TypeScript et PHP avec persistance des données.

## 🚀 Fonctionnalités

### Gestion des Cargaisons
- ✅ Création de cargaisons (Maritime, Aérienne, Routière)
- ✅ Numérotation automatique unique
- ✅ Gestion des états (Ouvert/Fermé, En attente/En cours/Arrivé)
- ✅ Coordonnées géographiques de départ/arrivée
- ✅ Poids maximum configurable
- ✅ Fermeture et réouverture conditionnelle

### Gestion des Clients et Colis
- ✅ Enregistrement complet des clients
- ✅ Création de colis avec expéditeur/destinataire
- ✅ Code de suivi unique auto-généré
- ✅ Calcul automatique des prix (minimum 10,000 F CFA)
- ✅ Génération de reçus d'expédition

### Recherche et Suivi
- ✅ Recherche avancée des cargaisons et colis
- ✅ Suivi public sans connexion
- ✅ Actions de gestion (récupéré, perdu, archivé)

### Interface Moderne
- ✅ Design responsive avec Tailwind CSS
- ✅ Navigation intuitive par onglets
- ✅ Animations et effets visuels
- ✅ Charte graphique professionnelle

## 🏗️ Architecture

### Frontend
- **TypeScript** : Logique métier orientée objet
- **HTML5/CSS3** : Interface utilisateur moderne
- **Tailwind CSS** : Framework CSS utilitaire
- **Font Awesome** : Icônes

### Backend
- **PHP** : API REST pour la gestion des données
- **JSON** : Base de données fichier
- **Apache/Nginx** : Serveur web

## 📁 Structure du Projet

```
gestioncargaison/
├── src/
│   ├── Model/
│   │   ├── Cargaison.ts          # Classe abstraite des cargaisons
│   │   ├── Aerienne.ts           # Cargaison aérienne
│   │   ├── Maritime.ts           # Cargaison maritime
│   │   ├── Routiere.ts           # Cargaison routière
│   │   ├── Client.ts             # Classe client
│   │   ├── Colis.ts              # Classe colis
│   │   ├── Produit.ts            # Classe abstraite produit
│   │   ├── Alimentaire.ts        # Produit alimentaire
│   │   ├── Chimique.ts           # Produit chimique
│   │   ├── Materiel.ts           # Produit matériel
│   │   ├── Fragile.ts            # Matériel fragile
│   │   ├── Incassable.ts         # Matériel incassable
│   │   └── GestionnaireService.ts # Service de gestion
│   └── test.ts                   # Point d'entrée principal
├── api/
│   ├── config.php                # Configuration et utilitaires
│   ├── index.php                 # Routeur principal
│   ├── cargaisons.php           # API cargaisons
│   ├── clients.php              # API clients
│   ├── colis.php                # API colis
│   ├── produits.php             # API produits
│   └── .htaccess                # Configuration Apache
├── dist/                        # Fichiers TypeScript compilés
├── db.json                      # Base de données JSON
├── index.html                   # Interface utilisateur
├── package.json                 # Configuration npm
├── tsconfig.json               # Configuration TypeScript
└── README.md                   # Documentation
```

## 🚦 Installation et Démarrage

### Prérequis
- Node.js (v16+)
- PHP (v7.4+)
- Serveur web (Apache/Nginx) ou PHP built-in server

### 1. Installation des dépendances
```bash
npm install
```

### 2. Compilation TypeScript
```bash
npm run build
# ou en mode watch
npm run dev
```

### 3. Démarrage du serveur
#### Option A : Serveur PHP intégré
```bash
# Serveur principal (port 8000)
npm run serve

# Serveur API séparé (port 8001)
npm run serve-api
```

#### Option B : JSON Server (alternative)
```bash
npm run json-server
```

### 4. Accès à l'application
- Interface : `http://localhost:8000`
- API : `http://localhost:8001/api`

## 📡 API Endpoints

### Cargaisons
- `GET /api/cargaisons` - Liste des cargaisons
- `GET /api/cargaisons/{id}` - Détails d'une cargaison
- `POST /api/cargaisons` - Créer une cargaison
- `PUT /api/cargaisons/{id}` - Modifier une cargaison
- `DELETE /api/cargaisons/{id}` - Supprimer une cargaison

### Clients
- `GET /api/clients` - Liste des clients
- `GET /api/clients/{id}` - Détails d'un client
- `POST /api/clients` - Créer un client
- `PUT /api/clients/{id}` - Modifier un client
- `DELETE /api/clients/{id}` - Supprimer un client

### Colis
- `GET /api/colis` - Liste des colis
- `GET /api/colis/{id}` - Détails d'un colis
- `GET /api/colis/suivi?code={code}` - Suivi public
- `POST /api/colis` - Créer un colis
- `PUT /api/colis/{id}` - Modifier un colis
- `DELETE /api/colis/{id}` - Supprimer un colis

### Recherche
- `GET /api/search?type=cargaisons&code={code}` - Recherche cargaisons
- `GET /api/search?type=colis&code={code}` - Recherche colis

### Statistiques
- `GET /api/stats` - Statistiques globales

## 📊 Base de Données

La base de données est stockée dans le fichier `db.json` avec la structure suivante :

```json
{
  "cargaisons": [...],
  "clients": [...],
  "colis": [...],
  "produits": [...],
  "parametres": {
    "prixMinimum": 10000,
    "delaiArchivageJours": 30,
    "deviseDefaut": "F CFA"
  }
}
```

## 🔧 Configuration

### Paramètres PHP
Modifiez `api/config.php` pour ajuster :
- Chemin de la base de données
- Headers CORS
- Configuration des erreurs

### Paramètres TypeScript
Modifiez `tsconfig.json` pour ajuster :
- Target ES version
- Module system
- Output directory

## 🎨 Personnalisation

### Thème et couleurs
Modifiez les classes Tailwind dans `index.html` :
- `bg-blue-600` : Couleur principale
- `text-white` : Couleur du texte
- `shadow-lg` : Ombres

### Logo et branding
Remplacez les icônes FontAwesome dans le header :
```html
<i class="fas fa-shipping-fast text-2xl text-blue-600"></i>
```

## 📱 Utilisation

### Pour les gestionnaires
1. **Tableau de bord** : Vue d'ensemble des statistiques
2. **Produits** : Gestion du catalogue
3. **Cargaisons** : Création et suivi des cargaisons
4. **Clients & Colis** : Enregistrement et gestion
5. **Recherche** : Outils de recherche avancée

### Pour les expéditeurs
1. Accéder à l'onglet **Suivi Colis**
2. Saisir le code de suivi reçu
3. Consulter l'état en temps réel

## 🔒 Sécurité

- Validation des données côté serveur
- Protection contre l'injection SQL (données JSON)
- Headers CORS configurables
- Validation des types et formats

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit (`git commit -am 'Ajouter nouvelle fonctionnalité'`)
4. Push (`git push origin feature/nouvelle-fonctionnalite`)
5. Créer une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👥 Support

Pour toute question ou support :
- Créer une issue sur GitHub
- Contacter l'équipe de développement

---

**CargoManager Pro** - Solution complète de gestion des cargaisons
