#!/bin/bash

# ==============================================================================
# UA Platform - Ubuntu Deployment Script
# ==============================================================================
# INSTRUCTIONS:
# 1. Fill in the required credentials safely inside the variables below before running.
# 2. Make the script executable: chmod +x deploy.sh
# 3. Run the script: ./deploy.sh
# ==============================================================================

# ─── CORE CONFIGURATION ────────────────────────────────────────────────────────
APP_PORT="3005"                       # Change this if port 3000 is already in use by another app
NEXTAUTH_URL="http://localhost:${APP_PORT}"  # Change to your production domain if deploying live
AUTH_SECRET="ua_platform_secret_key_32chars_dev_only" # Change to a secure random 32 character string

# ─── GOOGLE OAUTH ──────────────────────────────────────────────────────────────
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""

# ─── SMS OTP SYSTEM ────────────────────────────────────────────────────────────
FAST2SMS_KEY=""

# ─── GMAIL SMTP CONFIGURATION (App Passwords) ──────────────────────────────────
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER=""
SMTP_PASSWORD=""

# ─── AI MODELS (GEMINI & AWS) ──────────────────────────────────────────────────
GEMINI_API_KEY=""
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_REGION="ap-south-1"

# ─── PAYMENT GATEWAYS (CASHFREE) ───────────────────────────────────────────────
CASHFREE_APPID=""
CASHFREE_KEY=""

# ─── ZOHO CRM & PROBE DATA PROVIDERS ───────────────────────────────────────────
PROBE_KEY=""
ZOHO_CLIENT_ID=""
ZOHO_CLIENT_SECRET=""
ZOHO_REFRESH_TOKEN=""

# ==============================================================================
# DEPLOYMENT LOGIC BEGINS HERE (DO NOT EDIT BELOW THIS LINE)
# ==============================================================================
# Removing strict exit to ensure the script gracefully skips installed components
# rather than crashing out if a system dependency check returns non-zero.

# Colors for terminal styling
GREEN='\03---0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}Starting Unlisted Assets Ubuntu Deployment...${NC}"

# 1. Check and install Node.js safely
if ! command -v node &> /dev/null; then
    echo -e "${BLUE}Node.js is not installed. Installing Node.js LTS (v20.x)...${NC}"
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - || true
    sudo apt-get install -y nodejs || true
else
    echo -e "${GREEN}Node.js is already installed: $(node -v). Skipping installation.${NC}"
fi

# 2. Check and install PM2 safely
if ! command -v pm2 &> /dev/null; then
    echo -e "${BLUE}PM2 is not installed. Installing PM2 globally...${NC}"
    sudo npm install -g pm2 || true
else
    echo -e "${GREEN}PM2 is already installed. Skipping installation.${NC}"
fi

# 3. Create .env.local File
echo -e "${BLUE}Generating .env.local file from script credentials...${NC}"
cat <<EOF > .env.local
AUTH_SECRET=${AUTH_SECRET}
NEXTAUTH_URL=${NEXTAUTH_URL}
AUTH_URL=${NEXTAUTH_URL}
AUTH_TRUST_HOST=true

AUTH_GOOGLE_ID=${AUTH_GOOGLE_ID}
AUTH_GOOGLE_SECRET=${AUTH_GOOGLE_SECRET}

FAST2SMS_KEY=${FAST2SMS_KEY}

SMTP_HOST=${SMTP_HOST}
SMTP_PORT=${SMTP_PORT}
SMTP_USER=${SMTP_USER}
SMTP_PASSWORD=${SMTP_PASSWORD}

GEMINI_API_KEY=${GEMINI_API_KEY}
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
AWS_REGION=${AWS_REGION}

CASHFREE_APPID=${CASHFREE_APPID}
CASHFREE_KEY=${CASHFREE_KEY}

PROBE_KEY=${PROBE_KEY}
ZOHO_CLIENT_ID=${ZOHO_CLIENT_ID}
ZOHO_CLIENT_SECRET=${ZOHO_CLIENT_SECRET}
ZOHO_REFRESH_TOKEN=${ZOHO_REFRESH_TOKEN}
EOF
echo -e "${GREEN}.env.local successfully created!${NC}"

# 4. Install Dependencies
echo -e "${BLUE}Installing Project Dependencies...${NC}"
npm install --legacy-peer-deps

# 5. Build Next.js
echo -e "${BLUE}Building Next.js Application...${NC}"
npm run build

# 6. Start / Restart PM2
echo -e "${BLUE}Starting / Restarting application in PM2 on Port ${APP_PORT}...${NC}"
# We safely stop and delete any old versions of the process to ensure the port argument updates
pm2 delete "ua-platform" &> /dev/null || true
pm2 start npm --name "ua-platform" -- start -- -p ${APP_PORT}

# Save PM2 process list to reload automatically on server restart
pm2 save
sudo pm2 startup systemd -u $USER --hp $HOME || true

echo -e "${GREEN}==============================================================================${NC}"
echo -e "${GREEN}DEPLOYMENT COMPLETE!${NC}"
echo -e "${GREEN}Your platform is now running in the background managed by PM2.${NC}"
echo -e "${BLUE}View live logs anytime by running:${NC} pm2 logs ua-platform"
echo -e "${GREEN}==============================================================================${NC}"
