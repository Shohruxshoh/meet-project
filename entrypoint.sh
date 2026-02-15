#!/bin/sh
set -e

echo "🚀 MeetAI — Starting up..."

# Generate SSL certificates if they don't exist
if [ ! -f /app/certs/cert.pem ] || [ ! -f /app/certs/key.pem ]; then
  echo "🔐 Generating self-signed SSL certificates..."
  python generate_certs.py
fi

echo "✅ SSL certificates ready."
echo "🌐 Starting MeetAI on https://0.0.0.0:8443"

# Start Uvicorn with SSL
exec uvicorn main:app \
  --host 0.0.0.0 \
  --port 8443 \
  --ssl-keyfile /app/certs/key.pem \
  --ssl-certfile /app/certs/cert.pem \
  --log-level info
