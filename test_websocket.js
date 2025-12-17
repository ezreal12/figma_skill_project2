#!/usr/bin/env node
/**
 * WebSocket Connection Test
 */

const WebSocket = require('ws');

async function test() {
  console.log('🧪 Testing WebSocket connection to ws://localhost:3055...\n');

  try {
    const ws = new WebSocket('ws://localhost:3055');

    ws.on('open', () => {
      console.log('✅ Connected to WebSocket server!\n');

      // Try to join channel
      console.log('Attempting to join channel "e1fn5n2x"...');
      ws.send(JSON.stringify({
        type: 'join',
        channel: 'e1fn5n2x',
        id: 'test-connection'
      }));
    });

    ws.on('message', (data) => {
      console.log('📨 Message received:');
      try {
        const json = JSON.parse(data.toString());
        console.log(JSON.stringify(json, null, 2));
      } catch (e) {
        console.log(data.toString());
      }
    });

    ws.on('error', (err) => {
      console.error('❌ WebSocket error:', err.message);
    });

    ws.on('close', () => {
      console.log('\n✅ Test completed (connection closed)');
    });

    // Timeout after 10 seconds
    setTimeout(() => {
      console.log('\n⏱️ Timeout - closing test connection');
      ws.close();
      process.exit(0);
    }, 10000);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

test();
