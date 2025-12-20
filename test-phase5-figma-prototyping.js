#!/usr/bin/env node
/**
 * Test script for Phase 5: figma-prototyping return value structure
 */

const proto = require('./.claude/skills/figma-prototyping/scripts/figma_client.js');

async function testFigmaPrototyping() {
  try {
    console.log('=== Phase 5 Test: figma-prototyping ===\n');

    // Test 1: joinChannel
    console.log('=== Test 1: joinChannel ===');
    await proto.joinChannel('test-channel');
    console.log('✅ Channel joined\n');

    // Test 2: getReactions() 반환값 구조 검증
    console.log('=== Test 2: getReactions() return structure ===');
    const reactionResult = await proto.getReactions(['1:123', '1:124']);

    console.log('✅ getReactions() successful');
    console.log(`   Has 'data' property: ${reactionResult.hasOwnProperty('data') ? 'Yes' : 'No'}`);
    console.log(`   Has 'meta' property: ${reactionResult.hasOwnProperty('meta') ? 'Yes' : 'No'}`);
    console.log(`   Data type: ${Array.isArray(reactionResult.data) ? 'Array' : typeof reactionResult.data}`);
    console.log(`   Meta.success: ${reactionResult.meta.success}`);
    console.log(`   Meta.message: ${reactionResult.meta.message}`);
    console.log(`   Meta.nodeCount: ${reactionResult.meta.nodeCount}`);
    console.log(`   Meta.reactionCount: ${reactionResult.meta.reactionCount}`);
    console.log(`   Meta.timestamp: ${reactionResult.meta.timestamp}\n`);

    // Test 3: setDefaultConnector() 반환값 구조 검증
    console.log('=== Test 3: setDefaultConnector() return structure ===');
    const connectorResult = await proto.setDefaultConnector('connector-id-test');

    console.log('✅ setDefaultConnector() successful');
    console.log(`   Has 'data' property: ${connectorResult.hasOwnProperty('data') ? 'Yes' : 'No'}`);
    console.log(`   Has 'meta' property: ${connectorResult.hasOwnProperty('meta') ? 'Yes' : 'No'}`);
    console.log(`   Data type: ${typeof connectorResult.data}`);
    console.log(`   Data.connectorId: ${connectorResult.data.connectorId}`);
    console.log(`   Meta.success: ${connectorResult.meta.success}`);
    console.log(`   Meta.message: ${connectorResult.meta.message}`);
    console.log(`   Meta.timestamp: ${connectorResult.meta.timestamp}\n`);

    // Test 4: createConnections() 반환값 구조 검증
    console.log('=== Test 4: createConnections() return structure ===');
    const connections = [
      {
        sourceNodeId: '1:100',
        destinationNodeId: '1:101',
        trigger: 'ON_CLICK',
        action: 'NAVIGATE'
      },
      {
        sourceNodeId: '1:101',
        destinationNodeId: '1:102',
        trigger: 'ON_CLICK',
        action: 'NAVIGATE'
      }
    ];
    const connectionResult = await proto.createConnections(connections);

    console.log('✅ createConnections() successful');
    console.log(`   Has 'data' property: ${connectionResult.hasOwnProperty('data') ? 'Yes' : 'No'}`);
    console.log(`   Has 'meta' property: ${connectionResult.hasOwnProperty('meta') ? 'Yes' : 'No'}`);
    console.log(`   Data type: ${typeof connectionResult.data}`);
    console.log(`   Data.connectionCount: ${connectionResult.data.connectionCount}`);
    console.log(`   Data.createdConnections type: ${Array.isArray(connectionResult.data.createdConnections) ? 'Array' : 'Not array'}`);
    console.log(`   Data.createdConnections length: ${connectionResult.data.createdConnections.length}`);
    console.log(`   Meta.success: ${connectionResult.meta.success}`);
    console.log(`   Meta.message: ${connectionResult.meta.message}`);
    console.log(`   Meta.timestamp: ${connectionResult.meta.timestamp}\n`);

    // Test 5: 표준 반환값 구조 일관성 검증
    console.log('=== Test 5: Standard return value structure consistency ===');
    const allResults = [reactionResult, connectorResult, connectionResult];
    const allValid = allResults.every(result =>
      result.hasOwnProperty('data') &&
      result.hasOwnProperty('meta') &&
      result.meta.hasOwnProperty('success') &&
      result.meta.hasOwnProperty('message') &&
      result.meta.hasOwnProperty('timestamp')
    );

    if (allValid) {
      console.log('✅ All functions return standard { data, meta } structure');
    } else {
      console.log('❌ Some functions do not return standard structure');
      process.exit(1);
    }

    console.log('\n✅ All Phase 5 tests passed!');
    console.log('✅ figma-prototyping return value structure is standardized\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

testFigmaPrototyping();
