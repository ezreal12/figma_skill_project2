#!/usr/bin/env node
/**
 * Figma Scanning Client
 * Tools: scan_text_nodes, scan_nodes_by_types
 */

const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// Configuration
const WS_URL = 'ws://localhost:3055';
const DEFAULT_TIMEOUT = 30000; // 30 seconds

// State
let ws = null;
let currentChannel = null;
let isChannelJoined = false;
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
 * Join a channel for sending commands
 * @param {string} channel - Channel name to join
 * @returns {Promise<void>}
 */
async function joinChannel(channel) {
  if (!channel) {
    throw new Error('Channel name required');
  }

  currentChannel = channel;
  isChannelJoined = false;

  if (isChannelJoined) {
    console.error('[INFO] Already joined channel:', currentChannel);
    return;
  }

  await connectToFigma();
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('WebSocket not connected');
  }

  return new Promise((resolve, reject) => {
    const timeoutHandle = setTimeout(() => {
      console.error('[WARN] Channel join timeout, continuing anyway (plugin may have joined already)');
      isChannelJoined = true;
      resolve();
    }, 5000);

    // Send join message
    ws.send(JSON.stringify({
      type: 'join',
      channel: currentChannel
    }));

    // Wait a bit for join confirmation, then resolve
    setTimeout(() => {
      clearTimeout(timeoutHandle);
      isChannelJoined = true;
      console.error('[INFO] Joined channel:', currentChannel);
      resolve();
    }, 100);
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

  // Auto-join if not already joined
  if (!isChannelJoined) {
    try {
      await joinChannel(currentChannel);
    } catch (err) {
      console.error('[WARN] Auto-join failed, continuing anyway:', err.message);
    }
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

// Tool implementations

/**
 * Scan all text nodes within a node
 * @param {string} nodeId - Node ID to start scanning from
 * @returns {Promise<Array>} Array of text nodes with their content
 */
async function scanTextNodes(nodeId) {
  return await sendCommandToFigma('scan_text_nodes', { nodeId });
}

/**
 * Scan nodes by specific types
 * @param {string} nodeId - Node ID to start scanning from
 * @param {string[]} types - Array of node types to filter (e.g., ['RECTANGLE', 'FRAME', 'TEXT'])
 * @returns {Promise<Array>} Array of nodes matching the specified types
 */
async function scanNodesByTypes(nodeId, types) {
  return await sendCommandToFigma('scan_nodes_by_types', { nodeId, types });
}

// Internal state setters (for session manager)
async function _setChannel(channel) {
  currentChannel = channel;
  isChannelJoined = false; // Reset join state when channel changes

  // Auto-join the new channel
  try {
    await joinChannel(channel);
  } catch (err) {
    console.error('[WARN] Auto-join after _setChannel failed:', err.message);
  }
}

function _setWebSocket(socket) {
  ws = socket;
}

module.exports = {
  scanTextNodes,
  scanNodesByTypes,
  joinChannel,
  _setChannel,
  _setWebSocket
};
