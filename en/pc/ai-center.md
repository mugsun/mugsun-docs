# AI center

The AI center brings model routing, knowledge-base RAG, visual app orchestration, and bidirectional MCP integration into one tenant-isolated workspace.

On the backend, `mugsun-boot-ai` runs on Spring AI and exposes an authenticated MCP Server at `POST /api/mcp`. Below is the full screen map and step-by-step setup.

## Which pages there are

Click "AI Center" in the top navigation. The sidebar contains four groups:

| Group | Page | Purpose |
| --- | --- | --- |
| Apps | Assistant | Streaming chat with optional knowledge-base grounding |
| Apps | Apps | Create and visually orchestrate AI apps, see [Designers](/en/pc/designer#ai-app-orchestration) |
| Apps | Knowledge bases | Upload documents and text, segment, vectorize and hit-test |
| Apps | Data Q&A | Query registered read-only databases in plain language and build dashboards |
| Tools | Models | Register chat, embedding, image and audio models |
| Tools | Prompts | Store reusable system prompts |
| Tools | MCP toolbox | Register external MCP tools and inspect the built-in MCP Server |
| Tools | Vector stores | Manage vector stores; ships with built-in pgvector support |
| Tools | Data sources | Register read-only databases for Data Q&A |
| Tools | Message channels | Configure WeCom, DingTalk and Feishu bot webhooks |
| Operations | API keys | Issue keys for OpenAI-compatible chat and MCP endpoints |
| Operations | Conversations | Search and export chat history |
| Operations | Billing | Track daily token usage and cost |
| Operations | Quotas and alerts | Enforce monthly token and spend limits |
| Generators | Mind map and 6 others | Generate structured outputs directly from guided forms |

- Page visibility follows role menu permissions, and each page enforces its own permission code (such as `ai:model:list`).
- From any other page in the console, click the right-edge "AI" tab to open the drawer; see [Workbench AI assistant](/en/pc/workbench#ai-assistant).

## From adding a model to the first chat

<div class="ms-steps">

### Add a chat model

Open "AI Center → Models", click "Add model" on the "Chat models" tab, fill in the fields below and save.

| Field | What to enter |
| --- | --- |
| Model name | Display name in the list, unique within the tenant |
| Provider | Selecting one pre-fills its default Base URL |
| Base URL | Root API endpoint starting with `http://` or `https://` |
| Model ID | Identifier sent upstream, such as `deepseek-chat` |
| API Key | Secret key issued by the provider |

### Verify status becomes "Activated"

Saving triggers a live connectivity probe. A passing probe marks the card "Activated"; otherwise it shows "Not activated".

If it fails, verify the Base URL and API Key, then click "Test" on the card.

### Set as default

Click "Set as default" on the card. Only an "Activated" model can be set as default, with one default per model type.

### Start chatting

Open "AI Center → Assistant", click "New chat", type a prompt and press Enter to stream the first answer.

</div>

- Changing the Base URL requires re-entering the API Key and Secret Key.
- Input and output unit prices are per 1,000 tokens and drive Billing. Chats without an explicit model pick the default.
- Register embedding, image and audio models on their own tabs; embedding models also require "Vector dimensions".

::: details Intranet Base URL rejected on save
SSRF protection blocks localhost and private network URLs by default.

Before connecting a self-hosted model (such as local vLLM or Ollama), allowlist its host under [AI outbound allowlist](/en/boot/configuration#ai-outbound-allowlist).
:::

## Make a model answer from your files

Knowledge bases split uploaded content into chunks and embed them so questions retrieve relevant passages before generating answers.

![The Files tab of a knowledge base, listing the segment count and vector status of each file](/screenshots/pc/ai-knowledge-detail.png)

<div class="ms-steps">

### Create a knowledge base

Open "AI Center → Knowledge bases", click "New knowledge base", enter a name and save with defaults.

### Upload and vectorize

Open the knowledge base details, switch to "Files", click "Upload files", select a file and click "Upload and vectorize".

Once "Vector status" changes to "Vectorized", the content is ready for retrieval.

### Run a hit test

Open the "Hit test" tab, enter a test question and click "Hit test" to inspect matched segments, sources and scores.

### Ground a chat or AI app

Pick this knowledge base at the top of "Assistant" and ask a question; "References" under the reply lists the cited segments.

</div>

::: warning Activate an embedding model first
Without a chosen embedding model, the knowledge base uses the default one. If no embedding model is activated, a local fallback runs with poor semantic accuracy.

If vectorization fails, check the "Failure reason" column, fix the model, and click "Start vectorizing (pending only)" on the "Vectorization" tab.
:::

The "Knowledge base" node in app orchestration uses the same stores; see [Designers](/en/pc/designer#ai-app-orchestration).

### Knowledge base settings

| Field | Default | Notes |
| --- | --- | --- |
| Embedding | First embedding model | Converts segments and queries into vectors |
| Retrieval mode | Hybrid | See [Retrieval modes](#retrieval) |
| TopK | 6 | Maximum segments returned per query, from 1 to 20 |
| Minimum score | 0.35 | Vector similarity floor, from 0 to 1 |

Click "Test" directly on a knowledge base card to run a quick hit test without opening the detail page.

### Supported files {#files}

| Kind | Extensions | Parser |
| --- | --- | --- |
| Documents | `pdf` `docx` `pptx` | Server-side extraction via Apache Tika |
| Text | `txt` `md` `markdown` `csv` `json` `log` `html` `htm` | Read as text in the browser before upload |

- Default limits are 20 MB per file and 5,000 segments per asset; see [upload limits](/en/boot/configuration#knowledge-base-upload-limits).
- Document headers are verified against file extensions. Scanned PDFs have no OCR and fail when no text is extracted.

### Segmentation {#segments}

| Field | Default | Notes |
| --- | --- | --- |
| Segmentation | Paragraph | Automatically switches to "Markdown headings" for `.md` files |
| Segment length | 800 | Max characters per chunk, from 100 to 4,000 |
| Overlap | 80 | Repeated characters across fixed-length chunks, up to 500 and half the segment length |

| Strategy | Splitting rule |
| --- | --- |
| Markdown headings | Splits on heading lines, keeping heading and body together |
| Paragraph | Splits on blank lines |
| Fixed length | Cuts every "Segment length" characters with optional overlap |
| By line | One line per segment |

- Sections exceeding "Segment length" are split again by fixed length.
- With `ai:kb-seg:edit`, editing a segment automatically re-vectorizes it; disabling a segment currently affects keyword retrieval only.
- "Re-segment" on the "Files" tab re-cuts with upload settings and replaces manual edits.

### Vectorization

- Upload triggers automatic vectorization; "Start vectorizing (pending only)" retries incomplete segments.
- After swapping embedding models, run "Full rebuild" (requires `ai:kb-seg:vector`) to re-embed all enabled segments synchronously.

### Retrieval modes {#retrieval}

![A hit test result, listing score, source and segment content](/screenshots/pc/ai-knowledge-hit-test.png)

| Mode | Retrieval engine |
| --- | --- |
| Hybrid | Combines vector and keyword results, then merges and ranks them |
| Vector | Semantic similarity search (requires PostgreSQL pgvector) |
| Keyword | Token matching; automatic fallback when pgvector is unavailable |

- "Minimum score" applies to vector hits only; Source shows `vector` or `keyword`, with `+boost` when query term frequency boosted the rank.
- On MySQL, Dameng, KingbaseES or openGauss without pgvector, knowledge bases automatically fall back to keyword retrieval; see [Xinchuang & multi-DB](/en/guide/xinchuang).

### Upload through the API {#upload-api}

External systems can call the same two endpoints (sign-in plus `ai:kb-asset:upload` required):

| Endpoint | Payload | Format |
| --- | --- | --- |
| `POST /system/ai/knowledge/asset/upload-file` | `pdf` `docx` `pptx` | Multipart form: `knowledgeId` and `file` |
| `POST /system/ai/knowledge/asset/upload` | Raw text or document download URL | JSON body |

```json
{
  "knowledgeId": 1001,
  "fileName": "handbook.txt",
  "contentText": "Leave of up to three days is approved by the department head.",
  "segmentType": "paragraph",
  "segmentLength": 800,
  "segmentOverlap": 80
}
```

- Replace `contentText` with `fileUrl` to have the backend download and parse the file (still guarded by the outbound allowlist).
- Segmentation fields are optional (defaults: fixed length 500, overlap 50). `segmentType` accepts `markdown`, `paragraph`, `length`, `newline` and `symbol` (custom `segmentSymbol` up to 16 chars).

## MCP toolbox and built-in MCP Server {#mcp}

"AI Tools → MCP Toolbox" serves both outbound and inbound MCP workflows:

| Direction | Purpose | Protocol & security |
| --- | --- | --- |
| MCP client | Register external tools (map, chat, browser, file, custom) for AI app nodes | SSE, STDIO and Streamable HTTP; built-in tool discovery and test dialog |
| Platform MCP Server | Expose enabled tenant tools to external agents via `POST /api/mcp` | Streamable-HTTP JSON-RPC 2.0 (`2025-03-26`), requires `ai:mcp:invoke` |

- Open the "MCP Server" tab inside MCP Toolbox to inspect services exposed to external agents.
- Calls to `POST /api/mcp` require an API Key or OAuth2 token with `ai:mcp:invoke` and pass tenant isolation, Bucket4j rate limiting, and outbound SSRF checks.
- Every `tools/call` writes to the tamper-evident audit hash chain and never leaks secrets, environment variables, or disabled tools.

Verify that external agents can discover your tenant's enabled tools with a single `curl` call:

```bash
curl -s -X POST http://localhost:8080/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'X-API-Key: <your-api-key>' \
  -H 'X-API-Secret: <your-api-secret>' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Expect a JSON-RPC 2.0 response whose `result.tools` array lists every enabled tool name and description for the credential's tenant.

## Opening a deleted details page

Opening an obsolete link to a deleted resource renders a clear not-found notice, the resource ID and a back button on these four routes:

| Page | Route | Returns to |
| --- | --- | --- |
| Knowledge base details | `/ai/knowledge/detail/:id` | Knowledge bases |
| Data Q&A config | `/ai/dataset/config/:id` | Data Q&A |
| Data Q&A chat | `/ai/dataset/run/:id` | Data Q&A |
| Dashboard design | `/ai/dashboard/design/:id` | Data Q&A |

Dashboard design accepts either a dashboard ID or a Data Q&A ID and shows not-found only when neither matches.

## Turning the AI module off

| Layer | Action | Effect |
| --- | --- | --- |
| Backend env var | `MUGSUN_AI_ENABLED=false` and restart | AI endpoints and `/api/mcp` return 404; menu hidden |
| System parameter | Set `ai.module.enabled` to `false` | Takes effect without restart |
| Admin console build var | `VITE_ENABLE_AI=false` and rebuild | Removes AI Center and the AI assistant drawer from the bundle |

For full switch semantics, see [Architecture: optional modules](/en/guide/architecture#two-layers-of-module-switches).

## Next steps

<div class="ms-cards">

- [Designers](/en/pc/designer#ai-app-orchestration) Wire models, knowledge bases and MCP tools into an AI app canvas.
- [Workflow AI pre-check](/en/boot/features/workflow#ai-approval) Run an AI app before human approval steps.
- [Open platform](/en/boot/open-api) Issue API keys and OAuth2 tokens for the MCP Server.
- [AI outbound allowlist](/en/boot/configuration#ai-outbound-allowlist) Allowlist private LLM hosts and remote MCP servers.

</div>
