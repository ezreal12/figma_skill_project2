#!/usr/bin/env node
/**
 * WebSocket Client Template for Figma Skills
 *
 * Adapted from cursor-talk-to-figma-mcp/src/talk_to_figma_mcp/server.ts
 * Minimal modifications: TypeScript → JavaScript conversion only
 */

const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// Configuration
const WS_URL = 'ws://localhost:3055';
const DEFAULT_TIMEOUT = 30000; // 30 seconds
const JOIN_CHANNEL_TIMEOUT = 15000; // 15 seconds for joining channel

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
      resolve(); // Already connected
      return;
    }

    if (ws && ws.readyState === WebSocket.CONNECTING) {
      // Wait for connection
      const checkState = () => {
        if (ws.readyState === WebSocket.OPEN) {
          resolve();
        } else if (ws.readyState === WebSocket.CLOSED) {
          reject(new Error('WebSocket connection failed'));
        } else {
          setTimeout(checkState, 50);
        }
      };
      checkState();
      return;
    }

    ws = new WebSocket(WS_URL);

    ws.on('open', () => {
      console.error('[INFO] Connected to Figma WebSocket server');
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

        // Handle system/success responses (for join, etc.)
        if ((json.type === 'system' || json.type === 'success') && json.message) {
          // Check if message has an id field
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

        // Handle progress updates (extend timeout)
        if (json.type === 'progress_update' && json.message) {
          const msgId = json.message.id;
          const request = pendingRequests.get(msgId);

          if (request) {
            request.lastActivity = Date.now();
            clearTimeout(request.timeout);

            // Reset timeout
            request.timeout = setTimeout(() => {
              if (pendingRequests.has(msgId)) {
                pendingRequests.delete(msgId);
                request.reject(new Error('Request to Figma timed out'));
              }
            }, DEFAULT_TIMEOUT);
          }
        }
      } catch (err) {
        console.error('[ERROR] Failed to parse WebSocket message:', err);
      }
    });

    ws.on('error', (err) => {
      console.error('[ERROR] WebSocket error:', err);
      reject(err);
    });

    ws.on('close', () => {
      console.error('[WARN] Disconnected from Figma WebSocket server');
      ws = null;
    });

    // Timeout after 5 seconds
    setTimeout(() => {
      if (ws && ws.readyState !== WebSocket.OPEN) {
        reject(new Error('WebSocket connection timeout'));
      }
    }, 5000);
  });
}

/**
 * Join a Figma channel
 * @param {string} channel - Channel name
 * @returns {Promise<string>} Success message
 */
async function joinChannel(channel) {
  await connectToFigma();

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to WebSocket server');
  }

  const id = uuidv4();
  currentChannel = channel;

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error('Join channel request timed out'));
      }
    }, 5000);

    pendingRequests.set(id, { resolve, reject, timeout, lastActivity: Date.now() });

    ws.send(JSON.stringify({
      type: 'join',
      channel: channel,
      id: id
    }));
  });
}

/**
 * Send command to Figma
 * @param {string} command - Command name
 * @param {object} params - Command parameters
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<any>} Command result
 */
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  await connectToFigma();

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma. Please connect first.');
  }

  if (!currentChannel) {
    throw new Error('Must join a channel before sending commands. Use joinChannel() first.');
  }

  const id = uuidv4();

  return new Promise((resolve, reject) => {
    const timeoutHandle = setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error(`Request to Figma timed out after ${timeout}ms`));
      }
    }, timeout);

    pendingRequests.set(id, {
      resolve,
      reject,
      timeout: timeoutHandle,
      lastActivity: Date.now()
    });

    ws.send(JSON.stringify({
      type: 'message',
      channel: currentChannel,
      message: {
        id: id,
        command: command,
        params: params
      }
    }));
  });
}

/**
 * Get current channel
 * @returns {string|null} Current channel name
 */
function getCurrentChannel() {
  return currentChannel;
}

/**
 * Check if connected
 * @returns {boolean} Connection status
 */
function isConnected() {
  return ws !== null && ws.readyState === WebSocket.OPEN;
}

module.exports = {
  joinChannel,
  sendCommandToFigma,
  getCurrentChannel,
  isConnected,
  connectToFigma
};
