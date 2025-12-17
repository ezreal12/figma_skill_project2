#!/usr/bin/env node
/**
 * Debug script to check scanTextNodes response format
 */

const path = require('path');
const session = require(path.join(__dirname, '.claude/skills/figma-session-manager/scripts/figma_client.js'));
const scanning = require(path.join(__dirname, '.claude/skills/figma-scanning/scripts/figma_client.js'));

const CHANNEL_NAME = 'e1fn5n2x';
const TARGET_FRAME_ID = '1:71';

async function main() {
  try {
    console.log('🔍 Debugging scanTextNodes response format\n');

    // Join channel
    console.log('Step 1: Joining channel...');
    await session.joinChannel(CHANNEL_NAME);
    await scanning.joinChannel(CHANNEL_NAME);
    console.log('✅ Joined\n');

    // Call scanTextNodes
    console.log('Step 2: Calling scanTextNodes()...');
    const result = await scanning.scanTextNodes(TARGET_FRAME_ID);

    console.log('[DEBUG] Raw result:');
    console.log('  Type:', typeof result);
    console.log('  Is Array:', Array.isArray(result));
    console.log('  Keys:', Object.keys(result || {}));
    console.log('  JSON:', JSON.stringify(result, null, 2).substring(0, 500));

    // Try different access patterns
    console.log('\n[DEBUG] Access patterns:');
    console.log('  result.length:', result?.length);
    console.log('  result.data:', result?.data);
    console.log('  result[0]:', result?.[0]);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main().then(() => {
  console.log('\n✅ Debug complete');
  process.exit(0);
}).catch(err => {
  console.error('Test failed:', err.message);
  process.exit(1);
});
