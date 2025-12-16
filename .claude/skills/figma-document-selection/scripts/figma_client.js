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
const pendingRequests = new Map();

function connectToFigma() {
  if (ws && ws.readyState === WebSocket.OPEN) return;
  ws = new WebSocket(WS_URL);
  ws.on('open', () => console.error('[INFO] Connected to Figma WebSocket'));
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
    } catch (err) {
      console.error('[ERROR] Failed to parse message:', err);
    }
  });
  ws.on('error', (err) => console.error('[ERROR] WebSocket error:', err));
  ws.on('close', () => { console.error('[WARN] Disconnected'); ws = null; });
}

async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  connectToFigma();
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma. Use figma-session-manager first.');
  }
  if (!currentChannel) {
    throw new Error('Must join a channel first. Use figma-session-manager.joinChannel()');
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
 */
async function getDocumentInfo() {
  return await sendCommandToFigma('get_document_info');
}

/**
 * Get information about the current selection
 */
async function getSelection() {
  return await sendCommandToFigma('get_selection');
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
 */
async function getNodeInfo(nodeId) {
  return await sendCommandToFigma('get_node_info', { nodeId });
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
function _setChannel(channel) {
  currentChannel = channel;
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
  _setChannel,
  _setWebSocket
};
