require('dotenv').config();
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { z } = require('zod');
const { connectMongo } = require('../database/mongodb');
const memoryService = require('../memory/service');
const modulesRegistry = require('../modules');

// Exposes brand memory to any MCP-compatible agent over stdio.
const server = new McpServer({ name: 'mindmemo', version: '1.0.0' });

const asText = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });

server.tool(
  'search_brand_memory',
  'Ask a question about a business and get a grounded, cited answer from its memory.',
  { tenantId: z.number(), question: z.string() },
  async ({ tenantId, question }) => asText(await memoryService.query(tenantId, question))
);

server.tool(
  'get_business_profile',
  'Get the full structured business profile (identity, people, offerings, locations, etc.) for a tenant.',
  { tenantId: z.number() },
  async ({ tenantId }) => asText(await modulesRegistry.assemble(tenantId))
);

(async () => {
  await connectMongo();
  await server.connect(new StdioServerTransport());
  console.error('MindMemo MCP server running on stdio');
})();
