#!/bin/bash
# ═══════════════════════════════════════════════════════════════
#  HERMES AGENT 2 — VPS Ubuntu Setup Script
#  Installs Hermes Agent (Nous Research) + Meridian Engine
# ═══════════════════════════════════════════════════════════════

set -e

echo "═══════════════════════════════════════════════════════"
echo "  HERMES AGENT 2 — Full VPS Installation"
echo "═══════════════════════════════════════════════════════"

# ── Step 1: System dependencies ──────────────────────────────
echo ""
echo "[1/6] Installing system dependencies..."
sudo apt-get update -qq
sudo apt-get install -y curl git build-essential

# ── Step 2: Install Node.js 20 (for Meridian Engine) ─────────
echo ""
echo "[2/6] Installing Node.js 20..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi
echo "Node.js $(node --version) installed"

# ── Step 3: Install Hermes Agent (Nous Research) ─────────────
echo ""
echo "[3/6] Installing Hermes Agent..."
if ! command -v hermes &> /dev/null; then
    curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash
    source ~/.bashrc 2>/dev/null || true
fi
echo "Hermes Agent installed"

# ── Step 4: Setup Meridian Engine ────────────────────────────
WORK_DIR="$HOME/bot-meteora"
MERIDIAN_DIR="$WORK_DIR/meridian-engine"

echo ""
echo "[4/6] Setting up Meridian Engine at $MERIDIAN_DIR..."
mkdir -p "$WORK_DIR"

if [ ! -d "$MERIDIAN_DIR" ]; then
    git clone https://github.com/yunus-0x/meridian "$MERIDIAN_DIR"
    cd "$MERIDIAN_DIR"
    git checkout experimental
    npm install
else
    echo "Meridian engine already exists, updating..."
    cd "$MERIDIAN_DIR"
    git pull
    npm install
fi

# ── Step 5: Copy Skills & Plugin to Hermes ───────────────────
echo ""
echo "[5/6] Installing custom skills & plugin..."

HERMES_HOME="${HERMES_HOME:-$HOME/.hermes}"
SKILLS_DIR="$HERMES_HOME/skills/solana-lp"
PLUGIN_DIR="$HERMES_HOME/plugins/meridian-solana"

# Copy skills
mkdir -p "$SKILLS_DIR"
if [ -d "$WORK_DIR/hermes-skills" ]; then
    cp -r "$WORK_DIR/hermes-skills/"* "$HERMES_HOME/skills/" 2>/dev/null || true
    echo "Skills copied to $HERMES_HOME/skills/"
fi

# Copy plugin
mkdir -p "$PLUGIN_DIR"
if [ -d "$WORK_DIR/hermes-plugin/meridian-solana" ]; then
    cp -r "$WORK_DIR/hermes-plugin/meridian-solana/"* "$PLUGIN_DIR/" 2>/dev/null || true
    echo "Plugin copied to $PLUGIN_DIR/"
fi

# ── Step 6: Create .env template if not exists ───────────────
echo ""
echo "[6/6] Checking configuration..."

ENV_FILE="$MERIDIAN_DIR/.env"
if [ ! -f "$ENV_FILE" ]; then
    cat > "$ENV_FILE" << 'ENVEOF'
# ── Wallet ──────────────────────────────────────────────────
WALLET_PRIVATE_KEY=YOUR_BASE58_PRIVATE_KEY_HERE

# ── Solana RPC ──────────────────────────────────────────────
HELIUS_API_KEY=YOUR_HELIUS_API_KEY_HERE
RPC_URL=https://mainnet.helius-rpc.com/?api-key=YOUR_HELIUS_API_KEY_HERE

# ── LLM Provider (OpenRouter) ──────────────────────────────
OPENROUTER_API_KEY=YOUR_OPENROUTER_API_KEY_HERE

# ── Telegram (optional) ────────────────────────────────────
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
TELEGRAM_ALLOWED_USER_IDS=

# ── Safety ──────────────────────────────────────────────────
DRY_RUN=true
LOG_LEVEL=info
ALLOW_SELF_UPDATE=false
ENVEOF
    echo "Created .env template at $ENV_FILE"
    echo "⚠️  IMPORTANT: Edit $ENV_FILE with your actual API keys!"
else
    echo ".env already exists"
fi

echo ""
echo "═══════════════════════════════════════════════════════"
echo "  ✅ Installation Complete!"
echo ""
echo "  Next steps:"
echo "  1. Edit API keys:  nano $ENV_FILE"
echo "  2. Configure Hermes: hermes setup"
echo "  3. Select model:   hermes model (choose OpenRouter)"
echo "  4. Setup cron jobs: bash $WORK_DIR/setup/setup-cron.sh"
echo "  5. Start gateway:  hermes gateway"
echo "═══════════════════════════════════════════════════════"
