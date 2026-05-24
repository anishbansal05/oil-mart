#!/bin/bash

# AuraOil Mart - Database & GUI Client Migration Script
# This script installs PostgreSQL, creates the database, migrates the schema/seeds, and installs DBeaver.

# Colors for elegant logging
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${CYAN}================================================================${NC}"
echo -e "${CYAN}           AuraOil Mart Database Migration Tool                 ${NC}"
echo -e "${CYAN}================================================================${NC}"
echo ""

# 1. DETECT OPERATING SYSTEM & PACKAGE MANAGER
echo -e "${CYAN}[1/5] Detecting package manager...${NC}"
if [ -x "$(command -v apt-get)" ]; then
    PM="apt"
    echo -e "${GREEN}  [✓] Debian/Ubuntu-based system detected (apt-get).${NC}"
elif [ -x "$(command -v dnf)" ]; then
    PM="dnf"
    echo -e "${GREEN}  [✓] Fedora-based system detected (dnf).${NC}"
elif [ -x "$(command -v pacman)" ]; then
    PM="pacman"
    echo -e "${GREEN}  [✓] Arch-based system detected (pacman).${NC}"
else
    echo -e "${RED}  [!] Unsupported Linux distribution. Please install PostgreSQL manually.${NC}"
    exit 1
fi

# 2. INSTALL POSTGRESQL IF MISSING
echo -e "${CYAN}[2/5] Checking PostgreSQL status...${NC}"
if [ -x "$(command -v psql)" ]; then
    echo -e "${GREEN}  [✓] PostgreSQL is already installed.${NC}"
else
    echo -e "${YELLOW}  [i] PostgreSQL is not installed. Installing now...${NC}"
    if [ "$PM" == "apt" ]; then
        sudo apt-get update
        sudo apt-get install -y postgresql postgresql-contrib
    elif [ "$PM" == "dnf" ]; then
        sudo dnf install -y postgresql-server postgresql-contrib
        sudo postgresql-setup --initdb
    elif [ "$PM" == "pacman" ]; then
        sudo pacman -Syu --noconfirm postgresql
    fi
fi

# 3. START & ENABLE POSTGRESQL SERVICE
echo -e "${CYAN}[3/5] Launching PostgreSQL service...${NC}"
sudo systemctl daemon-reload
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Wait for database startup
sleep 2
if pg_isready >/dev/null 2>&1 || sudo -u postgres pg_isready >/dev/null 2>&1; then
    echo -e "${GREEN}  [✓] PostgreSQL server is active and running!${NC}"
else
    echo -e "${RED}  [!] PostgreSQL failed to start. Check system logs using: sudo journalctl -u postgresql${NC}"
    exit 1
fi

# 4. CONFIGURE ROLE, CREATE DATABASE & MIGRATE SCHEMA/SEEDS
echo -e "${CYAN}[4/5] Migrating database schema and seeds...${NC}"

# Set postgres user password to 'postgres'
echo -e "${YELLOW}  [i] Configuring postgres user credentials (password: 'postgres')...${NC}"
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"

# Create database 'oil_mart' if not exists
echo -e "${YELLOW}  [i] Creating 'oil_mart' database...${NC}"
sudo -u postgres psql -c "CREATE DATABASE oil_mart;" 2>/dev/null || echo "      Database already exists, skipping creation."

# Run schema migration
echo -e "${YELLOW}  [i] Importing tables schema...${NC}"
sudo -u postgres psql -d oil_mart -f database/schema.sql

# Run seed data population
echo -e "${YELLOW}  [i] Seeding premium oils and default accounts...${NC}"
sudo -u postgres psql -d oil_mart -f database/seeds.sql

echo -e "${GREEN}  [✓] AuraOil database successfully migrated to PostgreSQL!${NC}"

# 5. INSTALL DBEAVER COMMUNITY EDITION IF MISSING
echo -e "${CYAN}[5/5] Checking DBeaver GUI database client...${NC}"
if [ -x "$(command -v dbeaver)" ] || [ -x "$(command -v dbeaver-ce)" ]; then
    echo -e "${GREEN}  [✓] DBeaver is already installed on your system.${NC}"
else
    echo -e "${YELLOW}  [i] DBeaver is missing. Installing DBeaver Community Edition via snap...${NC}"
    if [ -x "$(command -v snap)" ]; then
        sudo snap install dbeaver-ce
        echo -e "${GREEN}  [✓] DBeaver Community Edition successfully installed!${NC}"
    else
        echo -e "${YELLOW}  [i] snapd is not available. Attempting alternative install method...${NC}"
        if [ "$PM" == "apt" ]; then
            wget -O - https://dbeaver.io/debs/dbeaver.gpg.key | sudo apt-key add -
            echo "deb https://dbeaver.io/debs/dbeaver-ce /" | sudo tee /etc/apt/sources.list.d/dbeaver.list
            sudo apt-get update && sudo apt-get install -y dbeaver-ce
            echo -e "${GREEN}  [✓] DBeaver Community Edition successfully installed!${NC}"
        else
            echo -e "${RED}  [!] snapd not found. Please install DBeaver manually from https://dbeaver.io/download/${NC}"
        fi
    fi
fi

echo ""
echo -e "${GREEN}================================================================${NC}"
echo -e "${GREEN}  🎉 CONGRATULATIONS! ALL DB MIGRATIONS COMPLETE!              ${NC}"
echo -e "${GREEN}================================================================${NC}"
echo ""
echo -e "You can now connect DBeaver using these credentials:"
echo -e "  - ${CYAN}Database Type:${NC} PostgreSQL"
echo -e "  - ${CYAN}Host:${NC}          localhost"
echo -e "  - ${CYAN}Port:${NC}          5432"
echo -e "  - ${CYAN}Database:${NC}      oil_mart"
echo -e "  - ${CYAN}Username:${NC}      postgres"
echo -e "  - ${CYAN}Password:${NC}      postgres"
echo ""
echo -e "To start your Express API Server, run in your terminal:"
echo -e "  ${YELLOW}npm start${NC}"
echo ""
