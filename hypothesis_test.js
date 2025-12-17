#!/usr/bin/env node
/**
 * Hypothesis Test: _setChannel() 대신 명시적 "join" 메시지 전송
 *
 * 가설: socket.ts의 검증을 통과하려면 "join" 타입 메시지를 보내야 함
 * 테스트: figma-document-selection에서 명시적으로 "join"을 보냄
 */

const path = require('path');
const session = require(path.join(__dirname, '.claude/skills/figma-session-manager/scripts/figma_client.js'));

const CHANNEL_NAME = 'e1fn5n2x';

async function main() {
  try {
    console.log('🧪 HYPOTHESIS TEST: Explicit "join" Message\n');

    // Step 1: 채널 조인 (figma-session-manager)
    console.log('📍 Step 1: Joining channel via figma-session-manager...');
    await session.joinChannel(CHANNEL_NAME);
    console.log('✅ Joined successfully\n');

    // Step 2: 다른 WebSocket 클라이언트 생성 (figma-document-selection 시뮬레이션)
    console.log('📍 Step 2: Creating independent WebSocket client (simulating figma-document-selection)...');

    const WebSocket = require('ws');
    const { v4: uuidv4 } = require('uuid');

    const docWs = new WebSocket('ws://localhost:3055');
    const docPendingRequests = new Map();

    let docConnected = false;
    let docChannelJoined = false;

    docWs.on('open', () => {
      console.log('✅ WebSocket #2 connected');
      docConnected = true;
    });

    docWs.on('message', (data) => {
      try {
        const json = JSON.parse(data.toString());
        console.log(`📨 WebSocket #2 received:`, json.type);

        // Handle join response
        if (json.type === 'system' && json.message && json.message.id) {
          const msgId = json.message.id;
          if (docPendingRequests.has(msgId)) {
            const request = docPendingRequests.get(msgId);
            clearTimeout(request.timeout);
            docChannelJoined = true;
            console.log(`   ✓ Channel join response received: ${json.message.result}`);
            request.resolve(json.message);
            docPendingRequests.delete(msgId);
          }
        }

        // Handle command response
        if (json.type === 'broadcast' && json.message && json.message.id) {
          const msgId = json.message.id;
          if (docPendingRequests.has(msgId)) {
            const request = docPendingRequests.get(msgId);
            clearTimeout(request.timeout);
            console.log(`   ✓ Command response received for ID: ${msgId}`);
            request.resolve(json.message.result);
            docPendingRequests.delete(msgId);
          }
        }

        // Handle error
        if (json.type === 'error') {
          console.log(`   ❌ Error: ${json.message}`);
        }
      } catch (err) {
        console.error('Error parsing message:', err.message);
      }
    });

    docWs.on('error', (err) => {
      console.error('WebSocket error:', err.message);
    });

    // Wait for connection
    await new Promise(resolve => setTimeout(resolve, 500));

    if (!docConnected) {
      throw new Error('Failed to connect WebSocket #2');
    }

    // Step 3: 가설 테스트 - 명시적 "join" 메시지 전송
    console.log('\n📍 Step 3: HYPOTHESIS TEST - Sending explicit "join" message from WebSocket #2...');

    const joinId = uuidv4();
    const joinPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Join request timed out'));
      }, 5000);

      docPendingRequests.set(joinId, { resolve, reject, timeout });

      docWs.send(JSON.stringify({
        type: 'join',
        channel: CHANNEL_NAME,
        id: joinId
      }));
    });

    try {
      await joinPromise;
      console.log('✅ Join succeeded! WebSocket #2 is now registered in the channel\n');
    } catch (err) {
      throw new Error(`Join failed: ${err.message}`);
    }

    // Step 4: 이제 일반 명령 전송 시도
    console.log('📍 Step 4: Sending "get_selection" command from WebSocket #2...');

    const cmdId = uuidv4();
    const cmdPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Command request timed out'));
      }, 10000);

      docPendingRequests.set(cmdId, { resolve, reject, timeout });

      docWs.send(JSON.stringify({
        type: 'message',
        channel: CHANNEL_NAME,
        id: cmdId,
        message: {
          id: cmdId,
          command: 'get_selection',
          params: {}
        }
      }));
    });

    try {
      const result = await cmdPromise;
      console.log('✅ Command succeeded!');
      console.log(`   Result: ${JSON.stringify(result).substring(0, 100)}...\n`);

      console.log('🎉 HYPOTHESIS CONFIRMED!');
      console.log('   → Explicit "join" message DOES allow WebSocket #2 to send commands');
      console.log('   → socket.ts validation: channels.has(ws) ✓ PASSES');
      console.log('   → The problem was: _setChannel() never sends "join" message\n');

      return true;
    } catch (err) {
      console.log(`❌ Command failed: ${err.message}`);
      console.log('   This would indicate the hypothesis is wrong\n');
      throw err;
    }

  } catch (error) {
    console.error('❌ Test Error:', error.message);
    process.exit(1);
  }
}

setTimeout(() => {
  console.log('\n⏱️ Test timeout - closing');
  process.exit(1);
}, 20000);

main().then(() => {
  console.log('✅ Test completed successfully');
  process.exit(0);
}).catch(err => {
  console.error('Test failed:', err.message);
  process.exit(1);
});
