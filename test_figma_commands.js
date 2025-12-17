#!/usr/bin/env node
/**
 * Test Figma commands to check what's available
 */

const path = require('path');
const session = require(path.join(__dirname, '.claude/skills/figma-session-manager/scripts/figma_client.js'));
const doc = require(path.join(__dirname, '.claude/skills/figma-document-selection/scripts/figma_client.js'));

const CHANNEL_NAME = 'e1fn5n2x';

async function main() {
  try {
    console.log('🧪 Testing Figma Commands\n');

    // Join channel
    console.log('📍 Step 1: Joining channel...');
    await session.joinChannel(CHANNEL_NAME);
    console.log('✅ Connected\n');

    // Set channel for doc skill
    doc._setChannel(CHANNEL_NAME);

    // Try simple commands
    console.log('📍 Step 2: Testing getSelection()...');
    try {
      const selection = await doc.getSelection();
      console.log('✅ getSelection() result:');
      console.log(JSON.stringify(selection, null, 2));
    } catch (err) {
      console.log('❌ getSelection() failed:', err.message);
    }

    console.log('\n📍 Step 3: Testing readMyDesign()...');
    try {
      const design = await doc.readMyDesign();
      console.log('✅ readMyDesign() result:');
      console.log(JSON.stringify(design, null, 2));
    } catch (err) {
      console.log('❌ readMyDesign() failed:', err.message);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

setTimeout(() => {
  console.log('\n⏱️ Timeout - test completed');
  process.exit(0);
}, 15000);

main();
