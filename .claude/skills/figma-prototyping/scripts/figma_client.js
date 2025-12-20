#!/usr/bin/env node
/**
 * Figma Prototyping Client
 * Tools: get_reactions, set_default_connector, create_connections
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
 * Get prototype reactions for specified nodes
 * @param {string[]} nodeIds - Array of node IDs
 * @returns {Promise<{data: any[], meta: object}>} Reactions data with metadata
 */
async function getReactions(nodeIds) {
  const response = await sendCommandToFigma('get_reactions', { nodeIds });

  return {
    data: response.reactions || [],
    meta: {
      success: true,
      message: `Retrieved reactions for ${nodeIds.length} node(s)`,
      nodeCount: nodeIds.length,
      reactionCount: (response.reactions || []).length,
      timestamp: Date.now()
    }
  };
}

/**
 * Set default connector style for prototyping
 * @param {string} connectorId - Connector ID (optional)
 * @returns {Promise<{data: object, meta: object}>} Result with metadata
 */
async function setDefaultConnector(connectorId) {
  const response = await sendCommandToFigma('set_default_connector', { connectorId });

  return {
    data: {
      connectorId: connectorId
    },
    meta: {
      success: response.success !== false,
      message: response.message || 'Default connector set',
      timestamp: Date.now()
    }
  };
}

/**
 * Create prototype connections between nodes
 * @param {Array} connections - Array of connection objects
 * @returns {Promise<{data: object, meta: object}>} Result with metadata
 */
async function createConnections(connections) {
  const response = await sendCommandToFigma('create_connections', { connections });

  return {
    data: {
      connectionCount: connections.length,
      createdConnections: response.createdIds || []
    },
    meta: {
      success: response.success !== false,
      message: `Created ${connections.length} connection(s)`,
      timestamp: Date.now()
    }
  };
}

// Internal state setters (for session manager)
function _setChannel(channel) {
  currentChannel = channel;
}

function _setWebSocket(socket) {
  ws = socket;
}

module.exports = {
  getReactions,
  setDefaultConnector,
  createConnections,
  joinChannel,
  _setChannel,
  _setWebSocket
};
