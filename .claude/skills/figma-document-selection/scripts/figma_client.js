#!/usr/bin/env node
/**
 * Figma Document & Selection Client
 * Tools: get_document_info, get_selection, read_my_design, get_node_info,
 *        get_nodes_info, set_focus, set_selections
 */

const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// [Copy entire WebSocket client code from template]
const WS_URL = 'ws://localhost:3055';
const DEFAULT_TIMEOUT = 30000;
let ws = null;
let currentChannel = null;
let isChannelJoined = false;
const pendingRequests = new Map();

function connectToFigma() {
  return new Promise((resolve, reject) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      resolve();
      return;
    }
    if (ws && ws.readyState === WebSocket.CONNECTING) {
      const checkState = () => {
        if (ws.readyState === WebSocket.OPEN) resolve();
        else if (ws.readyState === WebSocket.CLOSED) reject(new Error('Connection failed'));
        else setTimeout(checkState, 50);
      };
      checkState();
      return;
    }
    ws = new WebSocket(WS_URL);
    ws.on('open', () => { console.error('[INFO] Connected to Figma WebSocket'); resolve(); });
    ws.on('message', (data) => {
      try {
        const json = JSON.parse(data.toString());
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
        // Also handle system/success responses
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
      } catch (err) {
        console.error('[ERROR] Failed to parse message:', err);
      }
    });
    ws.on('error', (err) => { console.error('[ERROR] WebSocket error:', err); reject(err); });
    ws.on('close', () => { console.error('[WARN] Disconnected'); ws = null; });
    setTimeout(() => {
      if (ws && ws.readyState !== WebSocket.OPEN) reject(new Error('Connection timeout'));
    }, 5000);
  });
}

async function joinChannel(channel) {
  if (!channel) {
    throw new Error('Channel name required');
  }

  currentChannel = channel;  // Set channel from parameter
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

async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  await connectToFigma();
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma. Use figma-session-manager first.');
  }
  if (!currentChannel) {
    throw new Error('Must join a channel first. Use figma-session-manager.joinChannel()');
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
        reject(new Error(`Request timed out after ${timeout}ms`));
      }
    }, timeout);

    pendingRequests.set(id, { resolve, reject, timeout: timeoutHandle, lastActivity: Date.now() });
    ws.send(JSON.stringify({
      type: 'message',
      channel: currentChannel,
      message: { id, command, params }
    }));
  });
}

// Tool implementations

/**
 * Get information about the current Figma document
 * @returns {Promise<{data: Object, meta: Object}>} Document info with metadata
 */
async function getDocumentInfo() {
  const result = await sendCommandToFigma('get_document_info');

  return {
    data: result,
    meta: {
      success: true,
      message: 'Document info retrieved',
      pageCount: result?.pages?.length || 0,
      timestamp: Date.now()
    }
  };
}

/**
 * Get information about the current selection
 * @returns {Promise<{data: Array, meta: Object}>} Selected nodes with metadata
 */
async function getSelection() {
  const result = await sendCommandToFigma('get_selection');

  // Handle result structure - may be array or object with nodes property
  const nodes = Array.isArray(result) ? result : (result?.nodes || []);

  return {
    data: nodes,
    meta: {
      success: true,
      message: `Retrieved ${nodes.length} selected nodes`,
      nodeCount: nodes.length,
      timestamp: Date.now()
    }
  };
}

/**
 * Get detailed information about the current selection
 */
async function readMyDesign() {
  return await sendCommandToFigma('read_my_design');
}

/**
 * Get detailed information about a specific node
 * @param {string} nodeId - Node ID
 * @returns {Promise<{data: Object, meta: Object}>} Node info with metadata
 */
async function getNodeInfo(nodeId) {
  const result = await sendCommandToFigma('get_node_info', { nodeId });

  return {
    data: result,
    meta: {
      success: true,
      message: `Retrieved info for node ${nodeId}`,
      nodeId: nodeId,
      nodeType: result?.type,
      timestamp: Date.now()
    }
  };
}

/**
 * Get information about multiple nodes
 * @param {string[]} nodeIds - Array of node IDs
 */
async function getNodesInfo(nodeIds) {
  return await sendCommandToFigma('get_nodes_info', { nodeIds });
}

/**
 * Set focus on a specific node (select and scroll)
 * @param {string} nodeId - Node ID
 */
async function setFocus(nodeId) {
  return await sendCommandToFigma('set_focus', { nodeId });
}

/**
 * Set selection to multiple nodes
 * @param {string[]} nodeIds - Array of node IDs
 */
async function setSelections(nodeIds) {
  return await sendCommandToFigma('set_selections', { nodeIds });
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
  getDocumentInfo,
  getSelection,
  readMyDesign,
  getNodeInfo,
  getNodesInfo,
  setFocus,
  setSelections,
  joinChannel,
  _setChannel,
  _setWebSocket
};
