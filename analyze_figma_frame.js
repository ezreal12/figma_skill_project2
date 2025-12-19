#!/usr/bin/env node
/**
 * Figma 프레임 분석 스크립트
 * 1. m6pllarq 채널 조인
 * 2. 문서 정보 조회
 * 3. 특정 노드(1:349) 분석
 */

const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    console.log('🔗 [STEP 1] 채널 조인: m6pllarq');
    await doc.joinChannel('m6pllarq');
    console.log('✓ 채널 조인 성공\n');

    // 안정성을 위해 500ms 대기
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log('📄 [STEP 2] 문서 정보 조회');
    const docInfo = await doc.getDocumentInfo();
    console.log('✓ 문서 정보 조회 완료');
    console.log('   문서명:', docInfo.name);
    console.log('   페이지 수:', docInfo.pages?.length || 0);
    console.log('\n');

    // 300ms 대기
    await new Promise(resolve => setTimeout(resolve, 300));

    console.log('🎯 [STEP 3] 노드 1:349 포커스 및 분석');
    await doc.setFocus('1:349');
    console.log('✓ 포커스 설정 완료');

    // 안정성을 위해 300ms 대기
    await new Promise(resolve => setTimeout(resolve, 300));

    console.log('📋 [STEP 4] 노드 1:349 상세 정보 조회');
    const nodeInfo = await doc.getNodeInfo('1:349');
    console.log('✓ 노드 정보 조회 완료');
    console.log('   노드명:', nodeInfo.name);
    console.log('   타입:', nodeInfo.type);
    console.log('   위치:', nodeInfo.absoluteBoundingBox);
    console.log('   자식 요소:', nodeInfo.children?.length || 0);
    console.log('\n');

    console.log('✨ [STEP 5] 현재 선택 요소 조회');
    const selection = await doc.getSelection();
    console.log('✓ 선택 정보 조회 완료');
    console.log('   선택된 요소:', selection.count);
    if (selection.nodes && selection.nodes.length > 0) {
      console.log('   선택된 노드:', selection.nodes.map(n => n.name).join(', '));
    }
    console.log('\n');

    console.log('📊 === 분석 완료 ===');
    console.log('\n📝 요약:');
    console.log('  ✓ 채널 조인 성공: m6pllarq');
    console.log('  ✓ 문서명:', docInfo.name);
    console.log('  ✓ 분석 노드: 1:349 (' + nodeInfo.name + ')');
    console.log('  ✓ 노드 타입:', nodeInfo.type);
    console.log('  ✓ 자식 요소 수:', nodeInfo.children?.length || 0);

    process.exit(0);
  } catch (error) {
    console.error('❌ 오류 발생:', error.message);
    console.error('상세:', error);
    process.exit(1);
  }
})();
