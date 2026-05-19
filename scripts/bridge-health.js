/**
 * Bridge Script: Health Check
 * Called by Hermes Agent to get a full portfolio and wallet health summary.
 * Outputs JSON to stdout.
 */
import "../envcrypt.js";
import { getWalletBalances } from "../tools/wallet.js";
import { getMyPositions } from "../tools/dlmm.js";
import { config } from "../config.js";

async function main() {
  try {
    const [balances, positions] = await Promise.all([
      getWalletBalances(),
      getMyPositions({ force: true }).catch(() => ({ positions: [], total_positions: 0 })),
    ]);

    const positionList = positions?.positions || [];
    const totalValue = positionList.reduce((s, p) => s + (p.total_value_usd ?? 0), 0);
    const totalFees = positionList.reduce((s, p) => s + (p.unclaimed_fees_usd ?? 0), 0);
    const inRangeCount = positionList.filter(p => p.in_range).length;
    const oorCount = positionList.filter(p => !p.in_range).length;

    console.log(JSON.stringify({
      success: true,
      wallet: {
        sol: balances.sol,
        usdc: balances.usdc,
        total_usd: balances.total_usd,
      },
      portfolio: {
        total_positions: positionList.length,
        max_positions: config.risk.maxPositions,
        in_range: inRangeCount,
        out_of_range: oorCount,
        total_value_usd: totalValue,
        total_unclaimed_fees_usd: totalFees,
      },
      config: {
        dry_run: process.env.DRY_RUN === "true",
        deploy_amount_sol: config.management.deployAmountSol,
        gas_reserve: config.management.gasReserve,
        take_profit_pct: config.management.takeProfitPct,
        stop_loss_pct: config.management.stopLossPct,
      },
      positions: positionList.map(p => ({
        pair: p.pair,
        position: p.position,
        pnl_pct: p.pnl_pct,
        in_range: p.in_range,
        age_minutes: p.age_minutes,
        total_value_usd: p.total_value_usd,
        unclaimed_fees_usd: p.unclaimed_fees_usd,
      })),
    }, null, 2));
  } catch (error) {
    console.log(JSON.stringify({ success: false, error: error.message }));
    process.exit(1);
  }
}

main();
