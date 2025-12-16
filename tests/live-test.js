#!/usr/bin/env node
/**
 * Live Test: Figma Skills Real-World Test
 * Channel: 4yyl6l1g
 * URL: https://www.figma.com/design/tOZPSmikcVAxn1fSaMBhJ0/_hs-U-%EC%9C%A0%EB%AA%A8%EB%B0%94%EC%9D%BC-%ED%99%94%EB%A9%B4--%EA%B3%B5%EC%9C%A0%EC%9A%A9---Copy-?node-id=1-71
 */

const path = require('path');

const SKILLS_DIR = path.join(__dirname, '../.claude/skills');

// Import skills
const session = require(path.join(SKILLS_DIR, 'figma-session-manager/scripts/figma_client.js'));
const doc = require(path.join(SKILLS_DIR, 'figma-document-selection/scripts/figma_client.js'));

async function runLiveTest() {
  console.log('🚀 Figma Skills Live Test\n');
  console.log('Target Channel: 4yyl6l1g');
  console.log('Target URL: https://www.figma.com/design/tOZPSmikcVAxn1fSaMBhJ0/...\n');

  try {
    // Step 1: Join Channel
    console.log('📡 Step 1: Joining channel "4yyl6l1g"...');
    const joinResult = await session.joinChannel('4yyl6l1g');
    console.log('✅ Channel joined:', joinResult);
    console.log('   Current channel:', session.getCurrentChannel());
    console.log('   Connected:', session.isConnected(), '\n');

    // Step 2: Get Document Info
    console.log('📄 Step 2: Getting document info...');
    const docInfo = await doc.getDocumentInfo();
    console.log('✅ Document info retrieved\n');
    console.log('=== DOCUMENT INFO ===');
    console.log(JSON.stringify(docInfo, null, 2));
    console.log('\n');

    // Step 3: Get Selection
    console.log('🎯 Step 3: Getting current selection...');
    const selection = await doc.getSelection();
    console.log('✅ Selection retrieved\n');
    console.log('=== SELECTION ===');
    console.log(JSON.stringify(selection, null, 2));
    console.log('\n');

    // Step 4: Read Design
    console.log('🔍 Step 4: Reading full design...');
    const design = await doc.readMyDesign();
    console.log('✅ Design read\n');
    console.log('=== DESIGN STRUCTURE ===');
    console.log(JSON.stringify(design, null, 2));
    console.log('\n');

    // Summary
    console.log('📊 === TEST SUMMARY ===');
    console.log(`Document Name: ${docInfo.name || 'N/A'}`);
    console.log(`Document ID: ${docInfo.id || 'N/A'}`);
    console.log(`Pages: ${docInfo.children ? docInfo.children.length : 0}`);
    console.log(`Selection Count: ${selection.length || 0}`);
    console.log(`Design Nodes: ${design ? 'Retrieved' : 'N/A'}`);
    console.log('\n✅ All tests completed successfully!');

    process.exit(0);

  } catch (err) {
    console.error('\n❌ Test failed:', err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
  }
}

runLiveTest();
