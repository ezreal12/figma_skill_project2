const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    // Step 1: 채널 조인
    console.log('🔗 채널 "36ua496q"에 조인 중...');
    await doc.joinChannel('36ua496q');
    console.log('✅ 채널 조인 성공\n');

    await new Promise(resolve => setTimeout(resolve, 500));

    // Step 2: 프레임 1:349에 포커스 설정
    console.log('🎯 노드 1:349에 포커스 설정 중...');
    await doc.setFocus('1:349');
    console.log('✅ 포커스 설정 완료\n');

    await new Promise(resolve => setTimeout(resolve, 300));

    // Step 3: 노드 정보 조회
    console.log('📋 노드 정보 조회 중...\n');
    const nodeInfo = await doc.getNodeInfo('1:349');

    console.log('=== 기본 정보 ===');
    console.log('이름:', nodeInfo.name);
    console.log('타입:', nodeInfo.type);
    console.log('크기:', nodeInfo.absoluteBoundingBox?.width, 'x', nodeInfo.absoluteBoundingBox?.height);
    console.log('위치:', `(${nodeInfo.absoluteBoundingBox?.x}, ${nodeInfo.absoluteBoundingBox?.y})`);

    if (nodeInfo.children && nodeInfo.children.length > 0) {
      console.log('\n=== 자식 요소 ===');
      console.log('자식 개수:', nodeInfo.children.length);
      nodeInfo.children.slice(0, 5).forEach((child, idx) => {
        console.log(`  ${idx + 1}. ${child.name} (${child.type})`);
      });
      if (nodeInfo.children.length > 5) {
        console.log(`  ... 그 외 ${nodeInfo.children.length - 5}개`);
      }
    }

    if (nodeInfo.fills && nodeInfo.fills.length > 0) {
      console.log('\n=== 색상 정보 ===');
      nodeInfo.fills.forEach((fill, idx) => {
        if (fill.color) {
          const color = fill.color;
          const hex = `#${Math.round(color.r * 255).toString(16).padStart(2, '0')}${Math.round(color.g * 255).toString(16).padStart(2, '0')}${Math.round(color.b * 255).toString(16).padStart(2, '0')}`.toUpperCase();
          console.log(`  채우기 ${idx + 1}: ${hex}`);
        }
      });
    }

    if (nodeInfo.strokeFills && nodeInfo.strokeFills.length > 0) {
      console.log('\n=== 테두리 정보 ===');
      console.log('테두리 개수:', nodeInfo.strokeFills.length);
    }

    // Step 4: 상세 디자인 정보
    console.log('\n=== 상세 디자인 정보 ===');
    const designInfo = await doc.readMyDesign();
    if (designInfo) {
      console.log(JSON.stringify(designInfo, null, 2));
    }

    console.log('\n✅ 분석 완료!');

  } catch (error) {
    console.error('❌ 오류 발생:', error.message);
    process.exit(1);
  }
})();
