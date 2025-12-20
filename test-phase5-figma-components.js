const components = require('./.claude/skills/figma-components/scripts/figma_client.js');

async function testFigmaComponents() {
  try {
    // 테스트 1: joinChannel 확인
    console.log('=== Test 1: joinChannel ===');
    await components.joinChannel('test-channel');
    console.log('✅ Channel joined');

    // 테스트 2: getLocalComponents 확인
    console.log('\n=== Test 2: getLocalComponents ===');
    const componentsResult = await components.getLocalComponents();
    console.log('✅ getLocalComponents successful');
    console.log(`   Data type: ${Array.isArray(componentsResult.data) ? 'Array' : 'Not array'}`);
    console.log(`   Data length: ${componentsResult.data.length}`);
    console.log(`   Meta.componentCount: ${componentsResult.meta.componentCount}`);
    console.log(`   Meta.success: ${componentsResult.meta.success}`);
    console.log(`   Meta.message: ${componentsResult.meta.message}`);

    if (componentsResult.data.length > 0) {
      const firstComponent = componentsResult.data[0];
      console.log(`   First component: ${firstComponent.name} (${firstComponent.key})`);

      // 테스트 3: createComponentInstance 확인
      console.log('\n=== Test 3: createComponentInstance ===');
      const instanceResult = await components.createComponentInstance(firstComponent.key, 100, 200);
      console.log('✅ createComponentInstance successful');
      console.log(`   Data type: ${typeof instanceResult.data}`);
      console.log(`   Meta.instanceId: ${instanceResult.meta.instanceId}`);
      console.log(`   Meta.componentKey: ${instanceResult.meta.componentKey}`);
      console.log(`   Meta.position: ${JSON.stringify(instanceResult.meta.position)}`);
      console.log(`   Meta.message: ${instanceResult.meta.message}`);

      // 테스트 4: getInstanceOverrides 확인
      console.log('\n=== Test 4: getInstanceOverrides ===');
      const overridesResult = await components.getInstanceOverrides(instanceResult.meta.instanceId);
      console.log('✅ getInstanceOverrides successful');
      console.log(`   Data type: ${typeof overridesResult.data}`);
      console.log(`   Meta.sourceInstanceId: ${overridesResult.meta.sourceInstanceId}`);
      console.log(`   Meta.overrideCount: ${overridesResult.meta.overrideCount}`);
      console.log(`   Meta.message: ${overridesResult.meta.message}`);
    } else {
      console.log('\n⚠️  No components found to test createComponentInstance and getInstanceOverrides');
    }

    console.log('\n✅ All tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testFigmaComponents();
