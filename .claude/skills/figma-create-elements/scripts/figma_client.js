#!/usr/bin/env node
/**
 * Figma Create Elements Client
 * Tools: createRectangle, createFrame, createText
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
 * Create a rectangle
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} width - Width
 * @param {number} height - Height
 * @param {string} name - Optional name
 * @param {string} parentId - Optional parent node ID
 * @returns {Promise<object>} Created node
 */
async function createRectangle(x, y, width, height, name, parentId) {
  const params = { x, y, width, height };
  if (name) params.name = name;
  if (parentId) params.parentId = parentId;
  return await sendCommandToFigma('create_rectangle', params);
}

/**
 * Create a frame
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} width - Width
 * @param {number} height - Height
 * @param {object} options - Optional properties (name, parentId, etc.)
 * @returns {Promise<object>} Created frame
 */
async function createFrame(x, y, width, height, options = {}) {
  const params = { x, y, width, height, ...options };
  return await sendCommandToFigma('create_frame', params);
}

/**
 * Create a text node
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {string} text - Text content
 * @param {object} options - Optional properties (fontSize, fontWeight, name, parentId, etc.)
 * @returns {Promise<object>} Created text node
 */
async function createText(x, y, text, options = {}) {
  const params = { x, y, text, ...options };
  return await sendCommandToFigma('create_text', params);
}

// Internal state setters (for session manager)
function _setChannel(channel) {
  currentChannel = channel;
}

function _setWebSocket(socket) {
  ws = socket;
}

module.exports = {
  joinChannel,
  createRectangle,
  createFrame,
  createText,
  _setChannel,
  _setWebSocket
};
