# 📧 Configuration du Système d'Email Automatique - StartuperSchool

## 🎯 Fonctionnalités

Le système d'email automatique de StartuperSchool envoie automatiquement :
- ✅ **Email de confirmation** d'inscription
- 📅 **Planification automatique** d'un entretien (7 jours ouvrables après inscription)
- 🎨 **Template HTML professionnel** avec design responsive
- 🔒 **Sécurité renforcée** (rate limiting, validation, anti-spam)
- 📊 **Notification interne** pour l'équipe

## 🚀 Installation et Configuration

### 1. Installation des dépendances

```bash
cd StartuperSchool
npm install
```

### 2. Configuration des emails

1. **Copiez le fichier d'exemple :**
   ```bash
   cp .env.example .env
   ```

2. **Éditez le fichier `.env` avec vos informations :**
   ```env
   EMAIL_USER=votre-email@gmail.com
   EMAIL_PASS=votre-mot-de-passe-application
   ADMIN_EMAIL=admin@startuperschool.com
   PORT=3000
   ```

### 3. Configuration Gmail (Recommandée)

1. **Activez l'authentification à 2 facteurs** sur votre compte Gmail
2. **Générez un mot de passe d'application :**
   - Allez dans les paramètres de sécurité Google
   - Sélectionnez "Mots de passe des applications"
   - Choisissez "Autre" et nommez-le "StartuperSchool"
   - Utilisez ce mot de passe dans `EMAIL_PASS`

### 4. Autres services email supportés

Le système supporte aussi :
- **Outlook/Hotmail**
- **Yahoo Mail**
- **Services SMTP personnalisés**

Exemple pour Outlook :
```javascript
// Dans server.js, remplacez la configuration par :
const transporter = nodemailer.createTransporter({
  service: 'hotmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

## 🏃‍♂️ Démarrage

### Mode développement
```bash
npm run dev
```

### Mode production
```bash
npm start
```

Le serveur démarre sur `http://localhost:3000`

## 📋 Test du Système

### 1. Test manuel
1. Ouvrez `http://localhost:3000`
2. Cliquez sur "S'inscrire"
3. Remplissez le formulaire avec une vraie adresse email
4. Soumettez le formulaire
5. Vérifiez votre boîte email

### 2. Test de l'API directement
```bash
curl -X POST http://localhost:3000/api/inscription \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "nom=Test&prenom=User&email=test@example.com&formule=Formule Basic&motivation=Test&duree=1"
```

## 📧 Template d'Email

L'email automatique contient :
- 🎉 **Message de bienvenue personnalisé**
- 📋 **Récapitulatif de l'inscription**
- 📅 **Date d'entretien calculée automatiquement**
- 🎯 **Objectifs de l'entretien**
- 📞 **Informations de contact**
- 🎨 **Design responsive et professionnel**

## 🔒 Sécurité

Le système inclut :
- **Rate limiting** : 5 soumissions max par IP/15min
- **Protection anti-spam** : champ honeypot
- **Validation timestamp** : protection contre les bots
- **Validation des données** : email, champs requis
- **Headers de sécurité** : CSP, HSTS, etc.

## 🛠️ Personnalisation

### Modifier le template d'email
Éditez la fonction `generateEmailTemplate()` dans `server.js`

### Changer la logique de planification
Modifiez la fonction `generateInterviewDate()` dans `server.js`

### Ajouter des champs au formulaire
1. Ajoutez les champs dans `index.html`
2. Mettez à jour la validation dans `server.js`
3. Modifiez le template d'email si nécessaire

## 📊 Monitoring

### Logs du serveur
Les inscriptions sont loggées avec :
- Email de l'utilisateur
- Formule choisie
- Date d'entretien programmée

### Emails internes
L'équipe reçoit une notification pour chaque inscription avec tous les détails.

## 🚨 Dépannage

### Erreur "Authentication failed"
- Vérifiez que l'authentification 2FA est activée
- Utilisez un mot de passe d'application, pas votre mot de passe principal
- Vérifiez que `EMAIL_USER` et `EMAIL_PASS` sont corrects

### Emails non reçus
- Vérifiez les spams/courriers indésirables
- Testez avec différentes adresses email
- Vérifiez les logs du serveur pour les erreurs

### Erreur de port
- Changez le `PORT` dans `.env`
- Vérifiez qu'aucun autre service n'utilise le port

## 🔄 Déploiement

### Variables d'environnement requises
```env
EMAIL_USER=votre-email@gmail.com
EMAIL_PASS=votre-mot-de-passe-application
ADMIN_EMAIL=admin@startuperschool.com
PORT=3000
```

### Services recommandés
- **Heroku** (avec add-on SendGrid pour les emails)
- **Vercel** (avec service email externe)
- **DigitalOcean** (avec serveur SMTP)

## 📞 Support

Pour toute question ou problème :
- 📧 Email : contact.startuperschool@orga-africa.com
- 📞 Téléphone : +228 90 66 02 25

---

*Système développé pour StartuperSchool - École-action pour entrepreneurs* 🚀
