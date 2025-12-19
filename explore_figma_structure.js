#!/usr/bin/env node
/**
 * Figma Structure Explorer
 * Explores available nodes in the "emin2eyt" channel
 */

const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    console.log('🚀 Exploring Figma document structure...\n');

    // Join channel
    console.log('📌 Joining "emin2eyt" channel...');
    await doc.joinChannel('emin2eyt');
    console.log('✅ Channel joined\n');

    await new Promise(resolve => setTimeout(resolve, 500));

    // Get document info
    console.log('📌 Retrieving document information...');
    const docInfo = await doc.getDocumentInfo();
    console.log('✅ Document info retrieved\n');

    console.log('📄 Document Structure:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Document Name: ${docInfo.name}`);
    console.log(`Pages: ${docInfo.pages ? docInfo.pages.length : 0}`);

    if (docInfo.pages && docInfo.pages.length > 0) {
      docInfo.pages.forEach((page, pageIdx) => {
        console.log(`\n📑 Page ${pageIdx + 1}: ${page.name} (ID: ${page.id})`);
        if (page.children && page.children.length > 0) {
          console.log(`   Children: ${page.children.length}`);
          page.children.slice(0, 10).forEach((child, childIdx) => {
            console.log(`   ${childIdx + 1}. ${child.name} (ID: ${child.id}, Type: ${child.type})`);
          });
          if (page.children.length > 10) {
            console.log(`   ... and ${page.children.length - 10} more`);
          }
        }
      });
    }

    // Try both node ID formats
    console.log('\n\n🔍 Attempting to find node by ID...');
    const nodeIds = ['1:349', '1-349'];
    for (const nodeId of nodeIds) {
      try {
        console.log(`\n📌 Trying node ID format: "${nodeId}"`);
        const nodeInfo = await doc.getNodeInfo(nodeId);
        console.log(`✅ Found! Node: ${nodeInfo.name}`);
        console.log(JSON.stringify(nodeInfo, null, 2));
        break;
      } catch (err) {
        console.log(`❌ Not found with format "${nodeId}": ${err.message}`);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
