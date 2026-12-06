#!/bin/sh
# Uso: sh evidencias/registrar.sh <nombre> <script npm>
# Guarda la salida (sin colores) con fecha, versión de Node y commit en evidencias/<nombre>.txt
nombre=$1; script=${2:-test}
{
  echo "\$ npm run $script"
  echo "# fecha: $(date '+%Y-%m-%d %H:%M:%S %z') | node $(node -v) | commit $(git rev-parse --short HEAD)"
  NO_COLOR=1 FORCE_COLOR=0 npm run --silent "$script" 2>&1
  echo "# código de salida: $?"
} | sed 's/\x1b\[[0-9;]*m//g' > "evidencias/$nombre.txt"
cat "evidencias/$nombre.txt"
