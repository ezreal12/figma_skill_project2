const styles = require('./.claude/skills/figma-styles-export/scripts/figma_client.js');

async function testFigmaStylesExport() {
  try {
    // 테스트 1: joinChannel 확인
    console.log('=== Test 1: joinChannel ===');
    await styles.joinChannel('test-channel');
    console.log('✅ Channel joined');

    // 테스트 2: getStyles() 테스트
    console.log('\n=== Test 2: getStyles() ===');
    const stylesResult = await styles.getStyles();
    console.log('✅ getStyles() successful');
    console.log(`   Data type: ${typeof stylesResult.data}`);
    console.log(`   Has textStyles: ${stylesResult.data.textStyles ? 'Yes' : 'No'}`);
    console.log(`   Has colorStyles: ${stylesResult.data.colorStyles ? 'Yes' : 'No'}`);
    console.log(`   Has effectStyles: ${stylesResult.data.effectStyles ? 'Yes' : 'No'}`);
    console.log(`   Has gridStyles: ${stylesResult.data.gridStyles ? 'Yes' : 'No'}`);
    console.log(`   Meta.textStyleCount: ${stylesResult.meta.textStyleCount}`);
    console.log(`   Meta.colorStyleCount: ${stylesResult.meta.colorStyleCount}`);
    console.log(`   Meta.effectStyleCount: ${stylesResult.meta.effectStyleCount}`);
    console.log(`   Meta.gridStyleCount: ${stylesResult.meta.gridStyleCount}`);
    console.log(`   Meta.success: ${stylesResult.meta.success}`);
    console.log(`   Meta.message: ${stylesResult.meta.message}`);

    // 테스트 3: exportNodeAsImage() 테스트 (PNG)
    console.log('\n=== Test 3: exportNodeAsImage() - PNG ===');
    const pngResult = await styles.exportNodeAsImage('1:349', 'PNG', 1);
    console.log('✅ exportNodeAsImage(PNG) successful');
    console.log(`   Data type: ${typeof pngResult.data}`);
    console.log(`   Data.nodeId: ${pngResult.data.nodeId}`);
    console.log(`   Data.format: ${pngResult.data.format}`);
    console.log(`   Data.scale: ${pngResult.data.scale}`);
    console.log(`   Has imageData: ${pngResult.data.imageData ? 'Yes' : 'No'}`);
    console.log(`   Meta.success: ${pngResult.meta.success}`);
    console.log(`   Meta.message: ${pngResult.meta.message}`);

    // 테스트 4: exportNodeAsImage() 테스트 (SVG)
    console.log('\n=== Test 4: exportNodeAsImage() - SVG ===');
    const svgResult = await styles.exportNodeAsImage('1:349', 'SVG', 1);
    console.log('✅ exportNodeAsImage(SVG) successful');
    console.log(`   Data.format: ${svgResult.data.format}`);
    console.log(`   Meta.message: ${svgResult.meta.message}`);

    // 테스트 5: 반환값 구조 검증
    console.log('\n=== Test 5: Return structure validation ===');
    console.log('✅ Validating return structure');

    // getStyles() 구조 검증
    if (!stylesResult.data || !stylesResult.meta) {
      throw new Error('getStyles() missing data or meta');
    }
    if (!Array.isArray(stylesResult.data.textStyles)) {
      throw new Error('getStyles().data.textStyles is not an array');
    }
    if (typeof stylesResult.meta.success !== 'boolean') {
      throw new Error('getStyles().meta.success is not a boolean');
    }
    console.log('   ✅ getStyles() structure valid');

    // exportNodeAsImage() 구조 검증
    if (!pngResult.data || !pngResult.meta) {
      throw new Error('exportNodeAsImage() missing data or meta');
    }
    if (typeof pngResult.data.nodeId !== 'string') {
      throw new Error('exportNodeAsImage().data.nodeId is not a string');
    }
    if (typeof pngResult.meta.success !== 'boolean') {
      throw new Error('exportNodeAsImage().meta.success is not a boolean');
    }
    console.log('   ✅ exportNodeAsImage() structure valid');

    console.log('\n✅ All tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

testFigmaStylesExport();
