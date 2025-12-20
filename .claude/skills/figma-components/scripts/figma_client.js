#!/usr/bin/env node
/**
 * Figma Components Client
 * Tools: get_local_components, create_component_instance,
 *        get_instance_overrides, set_instance_overrides
 */

const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// Configuration
const WS_URL = 'ws://localhost:3055';
const DEFAULT_TIMEOUT = 30000; // 30 seconds
const JOIN_CHANNEL_TIMEOUT = 15000; // 15 seconds for joining channel // 30 seconds

// State
let ws = null;
let currentChannel = null;
const pendingRequests = new Map();

/**
 * Connect to WebSocket server
 */
async function connectToFigma() {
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
 * Send command to Figma
 * @param {string} command - Command name
 * @param {object} params - Command parameters
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<any>} Command result
 */
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  await connectToFigma();

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma. Use figma-session-manager first.');
  }

  if (!currentChannel) {
    throw new Error('Must join a channel before sending commands. Use figma-session-manager.joinChannel() first.');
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
 * Join a Figma channel
 * @param {string} channel - Channel name
 * @param {number} timeoutMs - Timeout in milliseconds (default: 15000)
 * @returns {Promise<string>} Success message
 */
async function joinChannel(channel, timeoutMs = JOIN_CHANNEL_TIMEOUT) {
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
        reject(new Error(`Join channel request timed out after ${timeoutMs}ms`));
      }
    }, timeoutMs);

    pendingRequests.set(id, { resolve, reject, timeout, lastActivity: Date.now() });

    ws.send(JSON.stringify({
      type: 'join',
      channel: channel,
      id: id
    }));
  });
}

// Tool implementations

/**
 * Get all local components in the current file
 * @returns {Promise<{data: Array, meta: object}>} Standardized return value with data and meta
 */
async function getLocalComponents() {
  const result = await sendCommandToFigma('get_local_components');

  return {
    data: result || [],
    meta: {
      success: true,
      message: `Retrieved ${result?.length || 0} local components`,
      componentCount: result?.length || 0,
      timestamp: Date.now()
    }
  };
}

/**
 * Create an instance of a component
 * @param {string} componentKey - Component key to instantiate
 * @param {number} x - X position
 * @param {number} y - Y position
 * @returns {Promise<{data: object, meta: object}>} Standardized return value with instance data and meta
 */
async function createComponentInstance(componentKey, x, y) {
  const result = await sendCommandToFigma('create_component_instance', {
    componentKey,
    x,
    y
  });

  return {
    data: result,
    meta: {
      success: true,
      message: `Instance created at (${x}, ${y})`,
      instanceId: result?.id,
      componentKey: componentKey,
      position: { x, y },
      timestamp: Date.now()
    }
  };
}

/**
 * Get overrides from a component instance
 * @param {string} nodeId - Instance node ID (optional, uses selection if not provided)
 * @returns {Promise<{data: object, meta: object}>} Standardized return value with overrides data and meta
 */
async function getInstanceOverrides(nodeId) {
  const params = nodeId ? { nodeId } : {};
  const result = await sendCommandToFigma('get_instance_overrides', params);

  return {
    data: result?.overrides || {},
    meta: {
      success: true,
      message: 'Instance overrides retrieved',
      sourceInstanceId: result?.sourceInstanceId,
      overrideCount: Object.keys(result?.overrides || {}).length,
      timestamp: Date.now()
    }
  };
}

/**
 * Apply overrides from source instance to target instances
 * @param {string} sourceInstanceId - Source instance node ID
 * @param {string[]} targetNodeIds - Array of target instance node IDs
 * @returns {Promise<object>} Result of override application
 */
async function setInstanceOverrides(sourceInstanceId, targetNodeIds) {
  return await sendCommandToFigma('set_instance_overrides', {
    sourceInstanceId,
    targetNodeIds
  });
}

// Internal state setters (for session manager)
function _setChannel(channel) {
  currentChannel = channel;
}

function _setWebSocket(socket) {
  ws = socket;
}

module.exports = {
  getLocalComponents,
  createComponentInstance,
  getInstanceOverrides,
  setInstanceOverrides,
  joinChannel,
  _setChannel,
  _setWebSocket
};
