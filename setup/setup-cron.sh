#!/bin/bash
# ═══════════════════════════════════════════════════════════════
#  Setup Hermes Agent Cron Jobs for Solana LP Bot
#  Run this AFTER hermes setup and hermes model are configured
# ═══════════════════════════════════════════════════════════════

set -e

echo "Setting up Hermes Agent cron jobs for Solana LP Bot..."
echo ""

# Manager Cycle — every 10 minutes
echo "[1/4] Creating Manager Cycle (every 10m)..."
hermes cron create "every 10m" \
  "Run the LP manager cycle: check all open positions, evaluate STAY/CLOSE/CLAIM, execute actions, and report results via Telegram." \
  --skill manager-cycle \
  --skill solana-lp \
  --name "LP-Manager" \
  --workdir "$HOME/bot-meteora/meridian-engine"

# Screener Cycle — every 30 minutes
echo "[2/4] Creating Screener Cycle (every 30m)..."
hermes cron create "every 30m" \
  "Run the LP screener cycle: scan Meteora DLMM pools for new opportunities, evaluate candidates, and deploy if a high-conviction opportunity is found." \
  --skill screener-cycle \
  --skill solana-lp \
  --name "LP-Screener" \
  --workdir "$HOME/bot-meteora/meridian-engine"

# Health Check — every 1 hour
echo "[3/4] Creating Health Check (every 1h)..."
hermes cron create "every 1h" \
  "Run full portfolio health check: wallet balance, all position PnL, total fees earned, risk assessment. Report summary." \
  --skill solana-lp \
  --name "LP-HealthCheck" \
  --workdir "$HOME/bot-meteora/meridian-engine"

# Learner — every day
echo "[4/4] Creating Learner (daily)..."
hermes cron create "1d" \
  "Analyze all closed positions from the past 24 hours. Identify patterns in profitable vs unprofitable trades. Update your memory with concrete, actionable lessons. Suggest threshold adjustments if performance is consistently poor." \
  --skill solana-lp \
  --name "LP-Learner" \
  --workdir "$HOME/bot-meteora/meridian-engine"

echo ""
echo "═══════════════════════════════════════════════════════"
echo "  ✅ All 4 cron jobs created!"
echo ""
echo "  Verify with: hermes cron list"
echo "  Start gateway: hermes gateway"
echo "═══════════════════════════════════════════════════════"
