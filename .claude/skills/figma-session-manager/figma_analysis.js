#!/usr/bin/env node
/**
 * Figma Analysis Script
 * Joins channel and retrieves node information
 */

const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// Configuration
const WS_URL = 'ws://localhost:3055';
const DEFAULT_TIMEOUT = 30000;
const CHANNEL_NAME = 'emin2eyt';
const NODE_ID = '1:349';

// State
let ws = null;
let currentChannel = null;
const pendingRequests = new Map();

/**
 * Connect to WebSocket server
 */
function connectToFigma() {
  return new Promise((resolve, reject) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      resolve();
      return;
    }

    ws = new WebSocket(WS_URL);

    ws.on('open', () => {
      console.log('[INFO] Connected to Figma WebSocket server');
      resolve();
    });

    ws.on('message', (data) => {
      try {
        const json = JSON.parse(data.toString());

        // Handle broadcast responses
        if (json.type === 'broadcast' && json.message) {
          const msgId = json.message.id;
          const request = pendingRequests.get(msgId);

          if (request) {
            clearTimeout(request.timeout);

            if (json.message.error) {
              request.reject(new Error(json.message.error));
            } else {
              request.resolve(json.message.result);
            }

            pendingRequests.delete(msgId);
          }
        }

        // Handle system/success responses
        if ((json.type === 'system' || json.type === 'success') && json.message) {
          if (typeof json.message === 'object' && json.message.id) {
            const msgId = json.message.id;
            const request = pendingRequests.get(msgId);
            if (request) {
              clearTimeout(request.timeout);
              request.resolve(json.message.result || json.message);
              pendingRequests.delete(msgId);
            }
          }
        }
      } catch (error) {
        console.error('[ERROR] Message handling error:', error);
      }
    });

    ws.on('error', (error) => {
      console.error('[ERROR] WebSocket error:', error);
      reject(error);
    });

    ws.on('close', () => {
      console.log('[INFO] WebSocket connection closed');
    });

    setTimeout(() => {
      if (ws.readyState !== WebSocket.OPEN) {
        reject(new Error('WebSocket connection timeout'));
      }
    }, 10000);
  });
}

/**
 * Send message to Figma
 */
function sendToFigma(action, params = {}, timeout = DEFAULT_TIMEOUT) {
  return new Promise((resolve, reject) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      reject(new Error('Not connected to WebSocket server'));
      return;
    }

    if (!currentChannel) {
      reject(new Error('Must join a channel first'));
      return;
    }

    const id = uuidv4();
    const message = { id, action, ...params };

    const timeoutHandle = setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error(`Request timeout: ${action}`));
      }
    }, timeout);

    pendingRequests.set(id, { resolve, reject, timeout: timeoutHandle });

    ws.send(JSON.stringify({
      type: 'message',
      channel: currentChannel,
      message
    }));
  });
}

/**
 * Join channel
 */
function joinChannel(channelName) {
  return new Promise((resolve, reject) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      reject(new Error('Not connected to WebSocket server'));
      return;
    }

    const id = uuidv4();
    const timeoutHandle = setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error('Join channel request timed out'));
      }
    }, 10000);

    pendingRequests.set(id, {
      resolve: (result) => {
        currentChannel = channelName;
        resolve(`Connected to channel: ${channelName}`);
      },
      reject,
      timeout: timeoutHandle
    });

    ws.send(JSON.stringify({
      type: 'join',
      channel: channelName,
      message: { id }
    }));
  });
}

/**
 * Get document info
 */
async function getDocumentInfo() {
  return sendToFigma('getDocumentInfo');
}

/**
 * Get node info
 */
async function getNodeInfo(nodeId) {
  return sendToFigma('getNodeInfo', { nodeId });
}

/**
 * Set focus on node
 */
async function setFocus(nodeId) {
  return sendToFigma('setFocus', { nodeId });
}

/**
 * Main execution
 */
async function main() {
  try {
    // Connect
    await connectToFigma();
    console.log('✓ Connected to WebSocket');

    // Join channel
    const joinResult = await joinChannel(CHANNEL_NAME);
    console.log('✓', joinResult);

    // Get document info
    console.log('\n--- Document Info ---');
    const docInfo = await getDocumentInfo();
    console.log(JSON.stringify(docInfo, null, 2));

    // Set focus on target node
    console.log('\n--- Focusing on node', NODE_ID, '---');
    await setFocus(NODE_ID);
    console.log('✓ Focus set');

    // Get node info
    console.log('\n--- Node Info ---');
    const nodeInfo = await getNodeInfo(NODE_ID);
    console.log(JSON.stringify(nodeInfo, null, 2));

    // Close connection
    ws.close();
    process.exit(0);

  } catch (error) {
    console.error('[ERROR]', error.message);
    if (ws) ws.close();
    process.exit(1);
  }
}

main();
