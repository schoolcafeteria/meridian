/**
 * Bridge Script: Deploy
 * Called by Hermes Agent to deploy liquidity into a Meteora DLMM pool.
 * Usage: node bridge-deploy.js <pool_address> <strategy> <amount_sol> <bins_below>
 * Outputs JSON to stdout.
 */
import "../envcrypt.js";
import { executeTool } from "../tools/executor.js";

async function main() {
  const [poolAddress, strategy, amountSol, binsBelow] = process.argv.slice(2);

  if (!poolAddress) {
    console.log(JSON.stringify({ success: false, error: "Usage: node bridge-deploy.js <pool_address> <strategy> <amount_sol> <bins_below>" }));
    process.exit(1);
  }

  try {
    const result = await executeTool("deploy_position", {
      pool_address: poolAddress,
      strategy: strategy || "bid_ask",
      amount_y: parseFloat(amountSol) || 0.5,
      amount_x: 0,
      bins_below: parseInt(binsBelow) || 69,
      bins_above: 0,
    });

    console.log(JSON.stringify({
      success: true,
      result,
    }, null, 2));
  } catch (error) {
    console.log(JSON.stringify({ success: false, error: error.message }));
    process.exit(1);
  }
}

main();
