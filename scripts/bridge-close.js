/**
 * Bridge Script: Close Position
 * Called by Hermes Agent to close an LP position on Meteora DLMM.
 * Usage: node bridge-close.js <position_address> [reason]
 * Outputs JSON to stdout.
 */
import "../envcrypt.js";
import { executeTool } from "../tools/executor.js";

async function main() {
  const [positionAddress, ...reasonParts] = process.argv.slice(2);
  const reason = reasonParts.join(" ") || "closed by hermes agent";

  if (!positionAddress) {
    console.log(JSON.stringify({ success: false, error: "Usage: node bridge-close.js <position_address> [reason]" }));
    process.exit(1);
  }

  try {
    const result = await executeTool("close_position", {
      position_address: positionAddress,
      reason,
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
