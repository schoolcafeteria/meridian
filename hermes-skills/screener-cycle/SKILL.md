---
name: screener-cycle
description: >
  Scheduled screening procedure for finding and deploying into new Meteora DLMM pools.
  Designed to be run as a cron job every 30 minutes.
version: 1.0.0
metadata:
  hermes:
    tags: [solana, screening, cron, automated]
    category: trading
    requires_toolsets: [terminal]
---

# Screener Cycle — Automated Pool Discovery

## When to Use
This skill is triggered automatically every 30 minutes by the cron scheduler.
It can also be invoked manually via `/screener-cycle`.

## Procedure

1. **Pre-flight Check**
   Run the health check first:
   ```bash
   cd ~/bot-meteora/meridian-engine && node scripts/bridge-health.js
   ```
   - If max positions reached → SKIP cycle, report why
   - If SOL balance < deployAmount + gasReserve → SKIP cycle, report why

2. **Scan Candidates**
   ```bash
   cd ~/bot-meteora/meridian-engine && node scripts/bridge-screener.js
   ```
   Review returned candidates against these thresholds:
   - fee/TVL ratio ≥ 5%
   - Organic score ≥ 60%
   - Holders ≥ 500
   - Market cap $150K–$10M
   - Volume ≥ $500
   - Bin step 80–125

3. **Evaluate Quality**
   - If 0 candidates pass → Report "⛔ NO DEPLOY" with reasons
   - If only 1 candidate → Be extra cautious. Only deploy if high conviction
   - If 2+ candidates → Pick the best one based on fee/TVL, organic, narrative

4. **Deploy Decision**
   If a worthy candidate is found:
   ```bash
   cd ~/bot-meteora/meridian-engine && node scripts/bridge-deploy.js <pool> bid_ask <amount> <bins>
   ```
   - Strategy: bid_ask (default) or spot
   - bins_below: 35-69 based on volatility
   - bins_above: 0 (single-side SOL deploy)
   - Amount: computed from wallet balance × positionSizePct

5. **Report**
   Format the result as:
   - 🚀 DEPLOYED: pool name, amount, strategy, range info, market data
   - ⛔ NO DEPLOY: best candidate name, why skipped, rejected list

## Pitfalls
- Don't deploy just because a candidate exists — quality over quantity
- Single candidate without narrative confirmation = skip
- Check for duplicate token exposure across existing positions
- Respect cooldown periods for recently closed positions
