/**
 * Bridge Script: Claim Fees
 * Called by Hermes Agent to claim fees from an open position.
 * Usage: node bridge-claim.js <position_address>
 * Outputs JSON to stdout.
 */
import "../envcrypt.js";
import { executeTool } from "../tools/executor.js";

async function main() {
  const [positionAddress] = process.argv.slice(2);

  if (!positionAddress) {
    console.log(JSON.stringify({ success: false, error: "Usage: node bridge-claim.js <position_address>" }));
    process.exit(1);
  }

  try {
    const result = await executeTool("claim_fees", {
      position_address: positionAddress,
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
