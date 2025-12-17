#!/usr/bin/env node
/**
 * Figma Frame Analysis Script
 * Uses figma-session-manager, figma-document-selection, and figma-scanning skills
 */

const path = require('path');

// Import skills
const session = require(path.join(__dirname, '.claude/skills/figma-session-manager/scripts/figma_client.js'));
const doc = require(path.join(__dirname, '.claude/skills/figma-document-selection/scripts/figma_client.js'));
const scanning = require(path.join(__dirname, '.claude/skills/figma-scanning/scripts/figma_client.js'));

const CHANNEL_NAME = 'e1fn5n2x';
const TARGET_FRAME_ID = '1:71'; // From URL: node-id=1-71

async function main() {
  try {
    console.log('🚀 Starting Figma Frame Analysis...\n');

    // Step 1: Join channel (session manager)
    console.log(`📍 Step 1: Joining channel "${CHANNEL_NAME}"...`);
    await session.joinChannel(CHANNEL_NAME);
    console.log(`✅ Connected to channel: ${CHANNEL_NAME}\n`);

    // Step 1b: Each skill explicitly joins the channel via WebSocket
    console.log('📍 Step 1b: 스킬들이 채널에 명시적으로 join 중...');
    try {
      await doc.joinChannel(CHANNEL_NAME);
      console.log('✅ figma-document-selection joined');
      await scanning.joinChannel(CHANNEL_NAME);
      console.log('✅ figma-scanning joined');
    } catch (err) {
      console.error('⚠️ Some skills failed to join:', err.message);
    }
    console.log('✅ All skills connected\n');

    // Step 2: Get document info
    console.log('📍 Step 2: Retrieving document structure...');
    const documentInfo = await doc.getDocumentInfo();
    console.log(`✅ Document loaded: ${documentInfo.name}`);
    console.log(`   Pages: ${documentInfo.pages.length}\n`);

    // Step 3: Focus on target frame
    console.log(`📍 Step 3: Focusing on frame (ID: ${TARGET_FRAME_ID})...`);
    await doc.setFocus(TARGET_FRAME_ID);
    console.log('✅ Frame selected\n');

    // Step 4: Get frame details
    console.log('📍 Step 4: Analyzing frame structure...');
    const frameInfo = await doc.getNodeInfo(TARGET_FRAME_ID);
    console.log(`✅ Frame name: ${frameInfo.name}`);
    console.log(`   Position: (${frameInfo.x}, ${frameInfo.y})`);
    console.log(`   Size: ${frameInfo.width}x${frameInfo.height}\n`);

    // Step 5: Scan frame content
    console.log('📍 Step 5: Scanning frame content...');

    // Scan text nodes
    const scanResult = await scanning.scanTextNodes(TARGET_FRAME_ID);
    const textNodes = Array.isArray(scanResult) ? scanResult : (scanResult.textNodes || []);
    console.log(`✅ Found ${textNodes.length} text nodes:`);
    textNodes.forEach((node, idx) => {
      console.log(`   [${idx + 1}] "${node.name}": "${node.characters.substring(0, 50)}${node.characters.length > 50 ? '...' : ''}"`);
    });
    console.log();

    // Scan all node types
    const allTypes = ['FRAME', 'RECTANGLE', 'GROUP', 'COMPONENT', 'INSTANCE', 'ELLIPSE', 'LINE', 'VECTOR', 'POLYGON', 'STAR', 'TEXT'];
    console.log('📍 Step 6: Scanning node types...');
    const nodesByType = {};
    for (const type of allTypes) {
      const scanTypeResult = await scanning.scanNodesByTypes(TARGET_FRAME_ID, [type]);
      const nodes = Array.isArray(scanTypeResult) ? scanTypeResult : (scanTypeResult.nodes || scanTypeResult.nodesByType?.[type] || []);
      if (nodes.length > 0) {
        nodesByType[type] = nodes;
        console.log(`✅ Found ${nodes.length} ${type} nodes`);
      }
    }
    console.log();

    // Step 7: Generate report
    console.log('📋 ANALYSIS REPORT\n');
    console.log('='.repeat(60));
    console.log(`Document: ${documentInfo.name}`);
    console.log(`Frame: ${frameInfo.name} (ID: ${TARGET_FRAME_ID})`);
    console.log(`Position: (${frameInfo.x}, ${frameInfo.y})`);
    console.log(`Dimensions: ${frameInfo.width}x${frameInfo.height}`);
    console.log('='.repeat(60));

    console.log('\n📊 Content Summary:');
    console.log(`   • Text nodes: ${textNodes.length}`);
    Object.entries(nodesByType).forEach(([type, nodes]) => {
      console.log(`   • ${type}: ${nodes.length}`);
    });

    console.log('\n📝 Text Content:');
    if (textNodes.length > 0) {
      textNodes.forEach((node, idx) => {
        console.log(`   ${idx + 1}. [${node.name}]`);
        console.log(`      "${node.characters}"`);
      });
    } else {
      console.log('   (No text found)');
    }

    console.log('\n🎨 Design Elements:');
    Object.entries(nodesByType).forEach(([type, nodes]) => {
      console.log(`   ${type}:`);
      nodes.slice(0, 5).forEach((node, idx) => {
        const size = node.width && node.height ? ` (${node.width}x${node.height})` : '';
        console.log(`      ${idx + 1}. ${node.name}${size}`);
      });
      if (nodes.length > 5) {
        console.log(`      ... and ${nodes.length - 5} more`);
      }
    });

    console.log('\n✅ Analysis complete!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('Not connected') || error.message.includes('WebSocket')) {
      console.error('\n⚠️  WebSocket server might not be running.');
      console.error('   Please ensure:');
      console.error('   1. WebSocket server is running: bun run src/socket.ts');
      console.error('   2. Figma plugin is active and connected');
    }
    process.exit(1);
  }
}

main();
