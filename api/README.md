# API Backend PHP - CargoManager Pro

Backend PHP complet pour le système de gestion des cargaisons.

## 🚀 Démarrage Rapide

```bash
# Depuis la racine du projet
php -S localhost:8001 -t .

# Tester l'API
curl http://localhost:8001/api/
```

## 📁 Structure

```
api/
├── .htaccess           # Configuration Apache/Nginx
├── config.php          # Configuration et utilitaires
├── index.php           # Routeur principal
├── cargaisons.php      # API Cargaisons (CRUD)
├── clients.php         # API Clients (CRUD)
├── colis.php           # API Colis (CRUD + suivi)
├── produits.php        # API Produits (CRUD)
└── README.md           # Cette documentation
```

## 🎯 Endpoints Disponibles

### 📋 Informations API
- `GET /api/` - Informations sur l'API
- `GET /api/stats` - Statistiques globales

### 🚢 Cargaisons
- `GET /api/cargaisons` - Liste toutes les cargaisons
- `GET /api/cargaisons/{id}` - Détails d'une cargaison
- `POST /api/cargaisons` - Créer une cargaison
- `PUT /api/cargaisons/{id}` - Modifier une cargaison
- `DELETE /api/cargaisons/{id}` - Supprimer une cargaison

### 👥 Clients
- `GET /api/clients` - Liste tous les clients
- `GET /api/clients/{id}` - Détails d'un client
- `POST /api/clients` - Créer un client
- `PUT /api/clients/{id}` - Modifier un client
- `DELETE /api/clients/{id}` - Supprimer un client

### 📦 Colis
- `GET /api/colis` - Liste tous les colis
- `GET /api/colis/{id}` - Détails d'un colis
- `GET /api/colis/suivi?code={code}` - Suivi public
- `POST /api/colis` - Créer un colis
- `PUT /api/colis/{id}` - Modifier un colis
- `DELETE /api/colis/{id}` - Supprimer un colis

### 🏷️ Produits
- `GET /api/produits` - Liste tous les produits
- `GET /api/produits/{id}` - Détails d'un produit
- `POST /api/produits` - Créer un produit
- `PUT /api/produits/{id}` - Modifier un produit
- `DELETE /api/produits/{id}` - Supprimer un produit

### 🔍 Recherche
- `GET /api/search?type=cargaisons&code={code}` - Recherche cargaisons
- `GET /api/search?type=colis&code={code}` - Recherche colis
- `GET /api/search?type=clients&q={query}` - Recherche clients

## 📊 Exemples d'Utilisation

### Créer une Cargaison
```bash
curl -X POST http://localhost:8001/api/cargaisons \
  -H "Content-Type: application/json" \
  -d '{
    "type": "Maritime",
    "poidsMax": 5000,
    "lieuDepart": {
      "latitude": 14.6928,
      "longitude": -17.4467,
      "nom": "Dakar"
    },
    "lieuArrivee": {
      "latitude": 48.8566,
      "longitude": 2.3522,
      "nom": "Paris"
    }
  }'
```

### Créer un Client
```bash
curl -X POST http://localhost:8001/api/clients \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Sarr",
    "prenom": "Moussa",
    "telephone": "+221701234567",
    "email": "moussa.sarr@email.com",
    "adresse": "Guediawaye, Dakar, Sénégal"
  }'
```

### Suivi Public d'un Colis
```bash
curl "http://localhost:8001/api/colis/suivi?code=COL-L9X2N3-AB4C5D"
```

## ⚙️ Fonctionnalités

### 🔒 Sécurité
- Headers CORS configurés
- Validation des données d'entrée
- Protection contre l'injection
- Gestion des erreurs centralisée

### 📝 Validation
- Emails et téléphones
- Types de cargaisons/produits
- États et transitions
- Contraintes métier

### 🧮 Calculs Automatiques
- Distance géographique
- Prix des colis
- Capacités de cargaisons
- Statistiques en temps réel

### 🎨 Utilitaires
- Génération d'IDs uniques
- Codes de suivi automatiques
- Timestamps ISO 8601
- Réponses JSON standardisées

## 🗃️ Base de Données

Utilise `db.json` comme base de données fichier avec:
- **Cargaisons** : Maritime, Aérienne, Routière
- **Clients** : Informations complètes + statistiques
- **Colis** : Suivi complet avec états
- **Produits** : Catalogue avec types spécialisés

## 🚦 États des Entités

### Cargaisons
- **Global** : `OUVERT`, `FERME`
- **Avancement** : `EN_ATTENTE`, `EN_COURS`, `ARRIVE`

### Colis
- `EN_ATTENTE`, `EN_COURS`, `LIVRE`, `PERDU`, `ARCHIVE`

## 🛠️ Configuration

Modifiez `config.php` pour:
- Chemin base de données
- Headers CORS
- Paramètres de prix
- Logging d'erreurs

## 🧪 Tests

```bash
# Vérification de la syntaxe
php -l api/config.php

# Test des fonctionnalités
php start-server.php

# Test des endpoints
curl http://localhost:8001/api/stats
```

## 📈 Monitoring

L'API génère automatiquement:
- Logs d'erreurs dans `api/error.log`
- Statistiques temps réel
- Historiques d'utilisation

---

**CargoManager Pro API** - Backend PHP robuste et scalable
