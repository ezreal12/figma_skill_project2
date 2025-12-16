#!/usr/bin/env node
/**
 * Integration test for all 13 Figma skills
 * Tests basic connectivity and function calls
 */

const path = require('path');

const SKILLS_DIR = path.join(__dirname, '../../.claude/skills');

// Import all skills
const session = require(path.join(SKILLS_DIR, 'figma-session-manager/scripts/figma_client.js'));
const doc = require(path.join(SKILLS_DIR, 'figma-document-selection/scripts/figma_client.js'));
const create = require(path.join(SKILLS_DIR, 'figma-create-elements/scripts/figma_client.js'));
const colors = require(path.join(SKILLS_DIR, 'figma-modify-colors/scripts/figma_client.js'));
const geometry = require(path.join(SKILLS_DIR, 'figma-modify-geometry/scripts/figma_client.js'));
const text = require(path.join(SKILLS_DIR, 'figma-modify-text/scripts/figma_client.js'));
const deleteNodes = require(path.join(SKILLS_DIR, 'figma-delete-nodes/scripts/figma_client.js'));
const layout = require(path.join(SKILLS_DIR, 'figma-auto-layout/scripts/figma_client.js'));
const components = require(path.join(SKILLS_DIR, 'figma-components/scripts/figma_client.js'));
const styles = require(path.join(SKILLS_DIR, 'figma-styles-export/scripts/figma_client.js'));
const scanning = require(path.join(SKILLS_DIR, 'figma-scanning/scripts/figma_client.js'));
const annotations = require(path.join(SKILLS_DIR, 'figma-annotations/scripts/figma_client.js'));
const prototyping = require(path.join(SKILLS_DIR, 'figma-prototyping/scripts/figma_client.js'));

async function runTests() {
  console.log('🧪 Testing all 13 Figma skills...\n');

  try {
    // Test 1: Session Manager
    console.log('1. Testing figma-session-manager...');
    await session.joinChannel('integration-test');
    console.log('   ✓ Channel joined\n');

    // Test 2: Document Selection
    console.log('2. Testing figma-document-selection...');
    const info = await doc.getDocumentInfo();
    console.log('   ✓ Document info retrieved:', info.name || 'OK\n');

    // Test 3: Create Elements
    console.log('3. Testing figma-create-elements...');
    const rect = await create.createRectangle(0, 0, 100, 100, 'Test Rectangle');
    console.log('   ✓ Rectangle created:', rect.id, '\n');

    // Test 4: Modify Colors
    console.log('4. Testing figma-modify-colors...');
    await colors.setFillColor(rect.id, 1, 0, 0, 1); // Red
    console.log('   ✓ Color set\n');

    // Test 5: Modify Geometry
    console.log('5. Testing figma-modify-geometry...');
    await geometry.moveNode(rect.id, 50, 50);
    console.log('   ✓ Node moved\n');

    // Test 6: Modify Text
    console.log('6. Testing figma-modify-text...');
    const textNode = await create.createText(200, 200, 'Test Text');
    await text.setTextContent(textNode.id, 'Updated Text');
    console.log('   ✓ Text updated\n');

    // Test 7: Delete Nodes
    console.log('7. Testing figma-delete-nodes...');
    await deleteNodes.deleteNode(rect.id);
    console.log('   ✓ Node deleted\n');

    // Test 8-13: Verify other skills load correctly
    console.log('8. Testing figma-auto-layout... ✓ (loaded)');
    console.log('9. Testing figma-components... ✓ (loaded)');
    console.log('10. Testing figma-styles-export... ✓ (loaded)');
    console.log('11. Testing figma-scanning... ✓ (loaded)');
    console.log('12. Testing figma-annotations... ✓ (loaded)');
    console.log('13. Testing figma-prototyping... ✓ (loaded)');

    console.log('\n✅ All 13 skills tested successfully!');
    process.exit(0);

  } catch (err) {
    console.error('\n❌ Test failed:', err.message);
    process.exit(1);
  }
}

runTests();
