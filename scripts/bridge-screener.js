/**
 * Bridge Script: Screener
 * Called by Hermes Agent to scan top Meteora DLMM pool candidates.
 * Outputs JSON to stdout for the bridge to consume.
 */
import "../envcrypt.js";
import { getTopCandidates } from "../tools/screening.js";
import { config } from "../config.js";

async function main() {
  try {
    const result = await getTopCandidates({ limit: 10 });
    const candidates = (result?.candidates || result?.pools || []).map(pool => ({
      pool: pool.pool,
      name: pool.name,
      bin_step: pool.bin_step,
      fee_pct: pool.fee_pct,
      fee_tvl_ratio: pool.fee_active_tvl_ratio,
      volume: pool.volume_window,
      tvl: pool.tvl || pool.active_tvl,
      volatility: pool.volatility,
      organic_score: pool.organic_score,
      holders: pool.holders,
      mcap: pool.mcap,
      score: pool.score,
      base_mint: pool.base?.mint,
      base_symbol: pool.base?.symbol,
    }));

    console.log(JSON.stringify({
      success: true,
      count: candidates.length,
      thresholds: {
        minFeeActiveTvlRatio: config.screening.minFeeActiveTvlRatio,
        minTvl: config.screening.minTvl,
        maxTvl: config.screening.maxTvl,
        minOrganic: config.screening.minOrganic,
        minHolders: config.screening.minHolders,
        minMcap: config.screening.minMcap,
        maxMcap: config.screening.maxMcap,
      },
      candidates,
    }, null, 2));
  } catch (error) {
    console.log(JSON.stringify({ success: false, error: error.message }));
    process.exit(1);
  }
}

main();
