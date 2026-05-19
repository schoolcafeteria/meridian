---
name: manager-cycle
description: >
  Scheduled management procedure for monitoring and acting on open LP positions.
  Designed to be run as a cron job every 10 minutes.
version: 1.0.0
metadata:
  hermes:
    tags: [solana, management, cron, automated]
    category: trading
    requires_toolsets: [terminal]
---

# Manager Cycle — Position Monitoring & Action

## When to Use
This skill is triggered automatically every 10 minutes by the cron scheduler.
It can also be invoked manually via `/manager-cycle`.

## Procedure

1. **Fetch All Open Positions**
   ```bash
   cd ~/bot-meteora/meridian-engine && node scripts/bridge-portfolio.js
   ```

2. **Evaluate Each Position**
   For every open position, check:

   **CLOSE conditions (highest priority):**
   - Stop Loss: PnL < -50% → CLOSE immediately
   - Emergency price drop > 50% → CLOSE immediately
   - Take Profit: PnL > 5% → CLOSE
   - Trailing TP triggered (peak PnL dropped by trailingDropPct) → CLOSE
   - Out of Range > 30 minutes → CLOSE

   **CLAIM conditions:**
   - Unclaimed fees > $5 → CLAIM fees
   ```bash
   cd ~/bot-meteora/meridian-engine && node scripts/bridge-claim.js <position>
   ```

   **STAY conditions:**
   - Position is in range
   - Fee yield is satisfactory
   - No exit signals

3. **Execute Actions**
   - For CLOSE:
   ```bash
   cd ~/bot-meteora/meridian-engine && node scripts/bridge-close.js <position> "<reason>"
   ```
   - For CLAIM: claim fees command above
   - For STAY: no action needed

4. **Post-Management**
   - If positions were closed and slots are available → trigger screener
   - Report summary of all positions and actions taken

## Report Format
```
🔄 Management Cycle

**PAIR_NAME** | Age: Xm | Val: $X | Fees: $X | PnL: X% | Yield: X% | 🟢 IN / 🔴 OOR

Summary: X positions | $X total | fees: $X | actions taken
```

## Pitfalls
- Never call claim_fees before close_position — close handles it internally
- Don't re-evaluate CLOSE decisions — rules already applied, just execute
- Track trailing TP peaks in memory across cycles
