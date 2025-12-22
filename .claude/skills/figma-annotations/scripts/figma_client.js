#!/usr/bin/env node
/**
 * Figma Annotations Client
 * Tools: get_annotations, set_annotation, set_multiple_annotations
 */

const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// Configuration
const WS_URL = 'ws://localhost:3055';
const DEFAULT_TIMEOUT = 120000; // 120 seconds - extended to handle large documents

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
 * Get annotations from a node
 * @param {string} nodeId - Node ID
 * @param {string[]} [includeCategories] - Optional categories to filter
 * @returns {Promise<any>} Annotations data
 */
async function getAnnotations(nodeId, includeCategories) {
  const params = { nodeId };
  if (includeCategories) {
    params.includeCategories = includeCategories;
  }
  return await sendCommandToFigma('get_annotations', params);
}

/**
 * Set annotation on a single node
 * @param {string} nodeId - Node ID
 * @param {string} labelMarkdown - Markdown content for the annotation
 * @param {object} [options] - Optional settings (category, etc.)
 * @returns {Promise<any>} Result
 */
async function setAnnotation(nodeId, labelMarkdown, options) {
  const params = { nodeId, labelMarkdown };
  if (options) {
    Object.assign(params, options);
  }
  return await sendCommandToFigma('set_annotation', params);
}

/**
 * Set multiple annotations at once
 * @param {Array<{nodeId: string, labelMarkdown: string, options?: object}>} annotations - Array of annotation objects
 * @returns {Promise<any>} Result
 */
async function setMultipleAnnotations(annotations) {
  return await sendCommandToFigma('set_multiple_annotations', { annotations });
}

module.exports = {
  joinChannel,
  getAnnotations,
  setAnnotation,
  setMultipleAnnotations
};
