#!/usr/bin/env node
/**
 * Figma Auto Layout Client
 * Tools: set_layout_mode, set_padding, set_axis_align, set_layout_sizing, set_item_spacing
 */

const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// Configuration
const WS_URL = 'ws://localhost:3055';
const DEFAULT_TIMEOUT = 30000; // 30 seconds

// State
let ws = null;
let currentChannel = null;
const pendingRequests = new Map();

/**
 * Connect to WebSocket server
 */
function connectToFigma() {
  if (ws && ws.readyState === WebSocket.OPEN) {
    return; // Already connected
  }

  ws = new WebSocket(WS_URL);

  ws.on('open', () => {
    console.error('[INFO] Connected to Figma WebSocket server');
  });

  ws.on('message', (data) => {
    try {
      const json = JSON.parse(data.toString());

      // Handle responses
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

      // Handle progress updates (extend timeout)
      if (json.type === 'progress_update') {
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
  });

  ws.on('close', () => {
    console.error('[WARN] Disconnected from Figma WebSocket server');
    ws = null;
  });
}

/**
 * Join a Figma channel
 * @param {string} channel - Channel name
 * @returns {Promise<string>} Success message
 */
async function joinChannel(channel) {
  connectToFigma();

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

// Tool implementations

/**
 * Set layout mode for auto-layout
 * @param {string} nodeId - Node ID
 * @param {string} layoutMode - Layout mode: "HORIZONTAL" | "VERTICAL" | "NONE"
 * @param {string} layoutWrap - Layout wrap: "NO_WRAP" | "WRAP"
 */
async function setLayoutMode(nodeId, layoutMode, layoutWrap) {
  return await sendCommandToFigma('set_layout_mode', { nodeId, layoutMode, layoutWrap });
}

/**
 * Set padding for auto-layout
 * @param {string} nodeId - Node ID
 * @param {number} top - Top padding
 * @param {number} right - Right padding
 * @param {number} bottom - Bottom padding
 * @param {number} left - Left padding
 */
async function setPadding(nodeId, top, right, bottom, left) {
  return await sendCommandToFigma('set_padding', { nodeId, top, right, bottom, left });
}

/**
 * Set axis alignment for auto-layout
 * @param {string} nodeId - Node ID
 * @param {string} primary - Primary axis alignment: "MIN" | "CENTER" | "MAX" | "SPACE_BETWEEN"
 * @param {string} counter - Counter axis alignment: "MIN" | "CENTER" | "MAX"
 */
async function setAxisAlign(nodeId, primary, counter) {
  return await sendCommandToFigma('set_axis_align', { nodeId, primaryAxisAlignItems: primary, counterAxisAlignItems: counter });
}

/**
 * Set layout sizing mode
 * @param {string} nodeId - Node ID
 * @param {string} horizontal - Horizontal sizing: "FIXED" | "HUG" | "FILL"
 * @param {string} vertical - Vertical sizing: "FIXED" | "HUG" | "FILL"
 */
async function setLayoutSizing(nodeId, horizontal, vertical) {
  return await sendCommandToFigma('set_layout_sizing', { nodeId, horizontalSizing: horizontal, verticalSizing: vertical });
}

/**
 * Set item spacing for auto-layout
 * @param {string} nodeId - Node ID
 * @param {number} itemSpacing - Spacing between items
 * @param {number} counterAxisSpacing - Counter axis spacing (for wrapped layouts)
 */
async function setItemSpacing(nodeId, itemSpacing, counterAxisSpacing) {
  return await sendCommandToFigma('set_item_spacing', { nodeId, itemSpacing, counterAxisSpacing });
}

module.exports = {
  joinChannel,
  setLayoutMode,
  setPadding,
  setAxisAlign,
  setLayoutSizing,
  setItemSpacing
};
