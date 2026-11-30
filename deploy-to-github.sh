#!/bin/bash
set -e

echo "🚀 Préparation du déploiement GitHub Pages pour fbve..."

# Vérification du build local
npm run lint
npm run build
cp dist/index.html dist/404.html

echo "📦 Ajout des fichiers modifiés..."
git add -A

if git diff-index --quiet HEAD --; then
  echo "ℹ️ Aucun nouveau changement à commiter."
else
  git commit -m "fix(pages): restore GitHub Pages deployment, PWA icons, and /fbve/ base path"
fi

echo "📤 Envoi vers GitHub (branche main)..."
git push origin main

echo "✅ Code envoyé avec succès sur GitHub ! Le workflow GitHub Pages est en cours d'exécution."
echo "🔗 Surveillez le déploiement sur : https://github.com/jeancymif/fbve/actions"
echo "🌐 Votre site sera en ligne sur : https://jeancymif.github.io/fbve"
