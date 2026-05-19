---
name: learner
description: >
  Analyzes closed LP positions and evolves screening/management thresholds.
  Designed to be run daily as a cron job.
version: 1.0.0
metadata:
  hermes:
    tags: [solana, learning, evolution, automated]
    category: trading
    requires_toolsets: [terminal]
---

# Learner — Performance Analysis & Evolution

## When to Use
This skill runs daily at midnight to analyze trading performance and evolve
the bot's decision-making thresholds.

## Procedure

1. **Gather Performance Data**
   ```bash
   cd ~/bot-meteora/meridian-engine && node -e "
   import { getPerformanceSummary } from './lessons.js';
   const summary = getPerformanceSummary();
   console.log(JSON.stringify(summary, null, 2));
   "
   ```

2. **Analyze Patterns**
   Look for:
   - Which pool characteristics correlated with profit vs loss
   - Average hold time for winners vs losers
   - Fee/TVL thresholds that separated good from bad trades
   - Organic score patterns
   - Bin step preferences that worked

3. **Generate Lessons**
   Write concrete, actionable rules. Examples:
   - "PREFER: pools with fee/TVL > 8% consistently outperform"
   - "AVOID: tokens with organic score < 65% tend to lose"
   - "TIMING: closing OOR positions before 45min produces better results"

4. **Store Lessons in Memory**
   Use your persistent memory to save these insights. They will inform
   future screening and management decisions.

5. **Report**
   Summarize:
   - Total positions analyzed
   - Win rate (% profitable)
   - Average PnL
   - Top 3 lessons learned
   - Any threshold adjustment recommendations

## Pitfalls
- Don't overfit to recent data — consider at least 10+ trades before adjusting
- Don't make drastic threshold changes — adjust by small increments (5-10%)
- If win rate is above 60%, don't change much — the system is working
