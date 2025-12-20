const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');

async function testFigmaScanning() {
  try {
    // 테스트 1: joinChannel 확인
    console.log('=== Test 1: joinChannel ===');
    await scanning.joinChannel('test-channel');
    console.log('✅ Channel joined');

    // 테스트 2: 특정 프레임 스캔
    console.log('\n=== Test 2: Frame scan (1:349) ===');
    const frameResult = await scanning.scanTextNodes('1:349');
    console.log('✅ Frame scan successful');
    console.log(`   Data type: ${Array.isArray(frameResult.data) ? 'Array' : 'Not array'}`);
    console.log(`   Data length: ${frameResult.data.length}`);
    console.log(`   Meta.autoChunked: ${frameResult.meta.autoChunked}`);
    console.log(`   Meta.totalNodes: ${frameResult.meta.totalNodes}`);

    // 테스트 3: 전체 페이지 스캔 (자동 분할)
    console.log('\n=== Test 3: Full page scan (0:1) with auto-chunk ===');
    const startTime = Date.now();
    const pageResult = await scanning.scanTextNodes('0:1');
    const elapsed = Date.now() - startTime;
    console.log('✅ Full page scan successful');
    console.log(`   Data type: ${Array.isArray(pageResult.data) ? 'Array' : 'Not array'}`);
    console.log(`   Data length: ${pageResult.data.length}`);
    console.log(`   Meta.autoChunked: ${pageResult.meta.autoChunked}`);
    console.log(`   Meta.frameCount: ${pageResult.meta.frameCount}`);
    console.log(`   Meta.totalNodes: ${pageResult.meta.totalNodes}`);
    console.log(`   Processing time: ${elapsed}ms`);

    // 테스트 4: scanNodesByTypes 테스트
    console.log('\n=== Test 4: scanNodesByTypes ===');
    const nodesResult = await scanning.scanNodesByTypes('1:349', ['TEXT']);
    console.log('✅ scanNodesByTypes successful');
    console.log(`   Data type: ${Array.isArray(nodesResult.data) ? 'Array' : 'Not array'}`);
    console.log(`   Data length: ${nodesResult.data.length}`);
    console.log(`   Meta structure present: ${nodesResult.meta ? 'Yes' : 'No'}`);

    console.log('\n✅ All tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

testFigmaScanning();
