/**
 * Bridge Script: Portfolio
 * Called by Hermes Agent to check all open DLMM positions.
 * Outputs JSON to stdout.
 */
import "../envcrypt.js";
import { getMyPositions } from "../tools/dlmm.js";

async function main() {
  try {
    const result = await getMyPositions({ force: true });
    const positions = (result?.positions || []).map(p => ({
      position: p.position,
      pool: p.pool,
      pair: p.pair,
      in_range: p.in_range,
      pnl_pct: p.pnl_pct,
      total_value_usd: p.total_value_usd,
      unclaimed_fees_usd: p.unclaimed_fees_usd,
      fee_per_tvl_24h: p.fee_per_tvl_24h,
      age_minutes: p.age_minutes,
      minutes_out_of_range: p.minutes_out_of_range,
      lower_bin: p.lower_bin,
      upper_bin: p.upper_bin,
      active_bin: p.active_bin,
      instruction: p.instruction,
    }));

    console.log(JSON.stringify({
      success: true,
      total_positions: result?.total_positions || positions.length,
      positions,
    }, null, 2));
  } catch (error) {
    console.log(JSON.stringify({ success: false, error: error.message }));
    process.exit(1);
  }
}

main();
