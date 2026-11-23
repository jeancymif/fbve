#!/bin/bash
set -e

echo "🚀 Préparation du déploiement GitHub Pages pour fbve..."

# Vérification du build local
npm run lint
npm run build
cp dist/index.html dist/404.html

echo "📦 Ajout des fichiers modifiés..."
git add .github/workflows/deploy.yml package-lock.json vite.config.ts src/App.tsx

if git diff-index --quiet HEAD --; then
  echo "ℹ️ Aucun nouveau changement à commiter."
else
  git commit -m "fix(ci): fix GitHub Actions deploy workflow, add package-lock and legacy-peer-deps"
fi

echo "📤 Envoi vers GitHub (branche main)..."
git push origin main

echo "✅ Code envoyé avec succès sur GitHub ! Le workflow GitHub Pages est en cours d'exécution."
echo "🔗 Surveillez le déploiement sur : https://github.com/jeancymif/fbve/actions"
echo "🌐 Votre site sera en ligne sur : https://jeancymif.github.io/fbve"
