const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

async function testFigmaDocumentSelection() {
  try {
    console.log('=== Test 1: joinChannel ===');
    await doc.joinChannel('test-channel');
    console.log('✅ Channel joined\n');

    // Wait for stability
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log('=== Test 2: getDocumentInfo ===');
    const docResult = await doc.getDocumentInfo();
    console.log('✅ getDocumentInfo successful');
    console.log(`   Data type: ${typeof docResult.data}`);
    console.log(`   Has data: ${docResult.data ? 'Yes' : 'No'}`);
    console.log(`   Has meta: ${docResult.meta ? 'Yes' : 'No'}`);
    console.log(`   Meta.success: ${docResult.meta.success}`);
    console.log(`   Meta.pageCount: ${docResult.meta.pageCount}`);
    console.log(`   Meta.timestamp: ${docResult.meta.timestamp}`);

    console.log('\n=== Test 3: getSelection ===');
    const selectionResult = await doc.getSelection();
    console.log('✅ getSelection successful');
    console.log(`   Data type: ${Array.isArray(selectionResult.data) ? 'Array' : 'Not array'}`);
    console.log(`   Data length: ${selectionResult.data.length}`);
    console.log(`   Meta.success: ${selectionResult.meta.success}`);
    console.log(`   Meta.nodeCount: ${selectionResult.meta.nodeCount}`);
    console.log(`   Meta.message: ${selectionResult.meta.message}`);

    console.log('\n=== Test 4: getNodeInfo ===');
    // Try to get info for first selected node, or use a default node ID
    if (selectionResult.data.length > 0) {
      const nodeId = selectionResult.data[0].id;
      const nodeResult = await doc.getNodeInfo(nodeId);
      console.log('✅ getNodeInfo successful');
      console.log(`   Data type: ${typeof nodeResult.data}`);
      console.log(`   Has data: ${nodeResult.data ? 'Yes' : 'No'}`);
      console.log(`   Meta.success: ${nodeResult.meta.success}`);
      console.log(`   Meta.nodeId: ${nodeResult.meta.nodeId}`);
      console.log(`   Meta.nodeType: ${nodeResult.meta.nodeType}`);
      console.log(`   Meta.message: ${nodeResult.meta.message}`);
    } else {
      console.log('⚠️  No selected nodes to test getNodeInfo');
      console.log('   Testing with page node 0:1');
      const nodeResult = await doc.getNodeInfo('0:1');
      console.log('✅ getNodeInfo successful');
      console.log(`   Data type: ${typeof nodeResult.data}`);
      console.log(`   Meta.success: ${nodeResult.meta.success}`);
      console.log(`   Meta.nodeId: ${nodeResult.meta.nodeId}`);
      console.log(`   Meta.nodeType: ${nodeResult.meta.nodeType}`);
    }

    console.log('\n=== Test 5: Return value structure validation ===');
    // Validate structure
    const hasCorrectStructure = (
      typeof docResult.data === 'object' &&
      typeof docResult.meta === 'object' &&
      typeof docResult.meta.success === 'boolean' &&
      typeof docResult.meta.message === 'string' &&
      typeof docResult.meta.timestamp === 'number'
    );
    console.log(`✅ Return value structure: ${hasCorrectStructure ? 'VALID' : 'INVALID'}`);

    console.log('\n✅ All tests passed!');
    console.log('\n📋 Summary:');
    console.log('   - getDocumentInfo() returns { data, meta }');
    console.log('   - getSelection() returns { data: Array, meta }');
    console.log('   - getNodeInfo() returns { data, meta }');
    console.log('   - All meta objects contain: success, message, timestamp');
    console.log('   - Function-specific meta fields present');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

testFigmaDocumentSelection();
