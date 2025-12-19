#!/usr/bin/env node
/**
 * Figma Node Analysis Script
 * Analyzes node 1-349 in the "emin2eyt" channel
 */

const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    console.log('🚀 Starting Figma analysis...\n');

    // STEP 1: Join channel
    console.log('📌 Step 1: Joining "emin2eyt" channel...');
    await doc.joinChannel('emin2eyt');
    console.log('✅ Channel joined\n');

    // Wait for stability
    await new Promise(resolve => setTimeout(resolve, 500));

    // STEP 2: Set focus on target node
    console.log('📌 Step 2: Setting focus on node 1-349...');
    await doc.setFocus('1-349');
    console.log('✅ Focus set\n');

    await new Promise(resolve => setTimeout(resolve, 300));

    // STEP 3: Get node information
    console.log('📌 Step 3: Retrieving node information...');
    const nodeInfo = await doc.getNodeInfo('1-349');
    console.log('✅ Node info retrieved\n');

    // STEP 4: Get detailed design information
    console.log('📌 Step 4: Retrieving detailed design information...');
    const designInfo = await doc.readMyDesign();
    console.log('✅ Design info retrieved\n');

    // Display results
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 ANALYSIS RESULTS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.log('📋 Node Information:');
    console.log('──────────────────');
    console.log(`• Name: ${nodeInfo.name}`);
    console.log(`• Type: ${nodeInfo.type}`);
    console.log(`• ID: ${nodeInfo.id}`);

    if (nodeInfo.absoluteBoundingBox) {
      console.log(`• Position: X=${nodeInfo.absoluteBoundingBox.x}, Y=${nodeInfo.absoluteBoundingBox.y}`);
      console.log(`• Size: Width=${nodeInfo.absoluteBoundingBox.width}, Height=${nodeInfo.absoluteBoundingBox.height}`);
    }

    if (nodeInfo.children && nodeInfo.children.length > 0) {
      console.log(`• Children: ${nodeInfo.children.length} elements`);
      console.log('  Child nodes:');
      nodeInfo.children.forEach((child, index) => {
        console.log(`    ${index + 1}. ${child.name} (Type: ${child.type})`);
      });
    } else {
      console.log('• Children: None');
    }

    if (nodeInfo.visible !== undefined) {
      console.log(`• Visible: ${nodeInfo.visible}`);
    }

    console.log('\n📐 Design Details:');
    console.log('──────────────────');
    if (designInfo) {
      if (designInfo.fills && designInfo.fills.length > 0) {
        console.log('• Fill Colors:');
        designInfo.fills.forEach((fill, index) => {
          if (fill.color) {
            const color = fill.color;
            console.log(`  ${index + 1}. RGBA(${color.r}, ${color.g}, ${color.b}, ${color.a})`);
          }
        });
      }

      if (designInfo.strokes && designInfo.strokes.length > 0) {
        console.log('• Strokes:');
        designInfo.strokes.forEach((stroke, index) => {
          console.log(`  ${index + 1}. Width: ${stroke.strokeWeight}`);
        });
      }

      if (designInfo.layoutMode) {
        console.log(`• Layout Mode: ${designInfo.layoutMode}`);
      }

      if (designInfo.fontSize) {
        console.log(`• Font Size: ${designInfo.fontSize}`);
      }

      if (designInfo.fontFamily) {
        console.log(`• Font Family: ${designInfo.fontFamily}`);
      }

      if (designInfo.text) {
        console.log(`• Text Content: "${designInfo.text}"`);
      }
    }

    console.log('\n' + '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Analysis complete!');

  } catch (error) {
    console.error('❌ Error during analysis:', error.message);
    process.exit(1);
  }
})();
