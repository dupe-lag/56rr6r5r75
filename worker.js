// ============ CONFIGURATION - CHANGE THESE VALUES ============
// 1. Your actual bot backend URL (where updates should be forwarded)
const BOT_UPDATE_FORWARD_URL = 'https://xval4k.vercel.app/api/webhook.js'; // ⬅️ CHANGE THIS

// 2. Generate a secret token: openssl rand -hex 32
const SECRET_TOKEN = 'LOTBLOX_PROTECTED_EXTENSION7X9A2P5R8S3V6Y1Z4'; // ⬅️ CHANGE THIS

// 3. Custom webhook path (optional)
const WEBHOOK_SECRET_PATH = 'XVAL4K'; // ⬅️ Can keep or change

// ============ TELEGRAM API PROXY ============
const TELEGRAM_API_BASE = 'https://api.telegram.org';

// ============ DOCUMENTATION HTML ============
const DOC_HTML = `<!DOCTYPE html>
<html>
<head>
    <title>Telegram Webhook Protector & API Proxy</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            color: #333;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            background: white;
            border-radius: 15px;
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            margin-top: 40px;
        }
        h1 { 
            color: #667eea; 
            margin-top: 0;
        }
        h2 { color: #764ba2; }
        .code {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 8px;
            font-family: 'Courier New', monospace;
            overflow-x: auto;
            border-left: 4px solid #667eea;
            margin: 15px 0;
        }
        .note {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 8px 8px 0;
        }
        .success {
            background: #d4edda;
            border-left: 4px solid #28a745;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 8px 8px 0;
        }
        .danger {
            background: #f8d7da;
            border-left: 4px solid #dc3545;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 8px 8px 0;
        }
        .endpoint {
            background: #e7f5ff;
            padding: 10px 15px;
            border-radius: 8px;
            margin: 10px 0;
            font-family: monospace;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔐 Telegram Webhook Protector & API Proxy</h1>
        <p>This service protects your Telegram bot webhooks and acts as a proxy for Telegram Bot API.</p>
        
        <h2>📡 Available Endpoints</h2>
        
        <div class="endpoint">
            <strong>Webhook Endpoint:</strong> POST /${WEBHOOK_SECRET_PATH}<br>
            <small>Protected with secret token validation</small>
        </div>
        
        <div class="endpoint">
            <strong>Telegram API Proxy:</strong> /bot{TOKEN}/method<br>
            <small>Proxies all requests to api.telegram.org</small>
        </div>
        
        <div class="endpoint">
            <strong>File API Proxy:</strong> /file/bot{TOKEN}/file_path<br>
            <small>Proxies file requests to api.telegram.org</small>
        </div>
        
        <h2>🔧 How to Use</h2>
        
        <div class="note">
            <strong>⚙️ Step 1:</strong> Set up your webhook with Telegram
        </div>
        
        <div class="code">
// Set webhook command
curl -X POST "https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://${typeof self !== 'undefined' && self.location ? self.location.host : 'YOUR_WORKER_URL'}/${WEBHOOK_SECRET_PATH}",
    "secret_token": "${SECRET_TOKEN}",
    "drop_pending_updates": true
  }'
        </div>
        
        <div class="note">
            <strong>🤖 Step 2:</strong> Use the API proxy in your bot
        </div>
        
        <div class="code">
// Instead of direct Telegram API:
https://api.telegram.org/botYOUR_TOKEN/sendMessage

// Use this proxy:
https://${typeof self !== 'undefined' && self.location ? self.location.host : 'YOUR_WORKER_URL'}/botYOUR_TOKEN/sendMessage
        </div>
        
        <div class="success">
            <strong>✅ Features:</strong>
            <ul>
                <li>Webhook protection with secret token validation</li>
                <li>Rate limiting (100 requests/15min per IP)</li>
                <li>CORS enabled for browser usage</li>
                <li>All Telegram Bot API methods supported</li>
                <li>No token storage - direct proxy</li>
            </ul>
        </div>
        
        <div class="danger">
            <strong>⚠️ Important:</strong> 
            <ul>
                <li>Keep your SECRET_TOKEN secure</li>
                <li>Forward URL: ${BOT_UPDATE_FORWARD_URL}</li>
                <li>This proxy does not store any data</li>
            </ul>
        </div>
        
        <h2>🚀 Quick Test</h2>
        <p>Test if the proxy is working:</p>
        <div class="code">
curl "https://${typeof self !== 'undefined' && self.location ? self.location.host : 'YOUR_WORKER_URL'}/botYOUR_TEST_TOKEN/getMe"
        </div>
        
        <p style="margin-top: 30px; text-align: center; color: #666;">
            🔗 Powered by Cloudflare Workers
        </p>
    </div>
</body>
</html>`;

// ============ SECURITY FUNCTIONS ============
const rateLimit = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 100;
  
  if (!rateLimit.has(ip)) {
    rateLimit.set(ip, { count: 1, startTime: now });
    return true;
  }
  
  const data = rateLimit.get(ip);
  
  if (now - data.startTime > windowMs) {
    data.count = 1;
    data.startTime = now;
    return true;
  }
  
  if (data.count >= maxRequests) {
    return false;
  }
  
  data.count++;
  return true;
}

// Clean up old rate limit entries every minute
setInterval(() => {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  for (const [ip, data] of rateLimit.entries()) {
    if (now - data.startTime > windowMs) {
      rateLimit.delete(ip);
    }
  }
}, 60000);

// ============ WEBHOOK HANDLER ============
async function handleWebhook(request) {
  try {
    // Get client IP (Cloudflare adds this header)
    const clientIP = request.headers.get('CF-Connecting-IP') || 
                    request.headers.get('X-Forwarded-For') || 
                    'unknown';
    
    // Rate limiting
    if (!checkRateLimit(clientIP)) {
      return new Response('Rate limit exceeded', { 
        status: 429,
        headers: { 
          'Content-Type': 'text/plain',
          'Retry-After': '900' // 15 minutes in seconds
        }
      });
    }
    
    // Validate secret token
    const secretToken = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
    if (secretToken !== SECRET_TOKEN) {
      console.warn(`Invalid secret token attempt from IP: ${clientIP}`);
      return new Response('Unauthorized', { 
        status: 401,
        headers: { 'Content-Type': 'text/plain' }
      });
    }
    
    // Validate content type
    const contentType = request.headers.get('Content-Type') || '';
    if (request.method === 'POST' && !contentType.includes('application/json')) {
      return new Response('Invalid content type', { 
        status: 400,
        headers: { 'Content-Type': 'text/plain' }
      });
    }
    
    // Forward to your backend
    console.log(`Forwarding webhook from ${clientIP} to ${BOT_UPDATE_FORWARD_URL}`);
    
    const forwardReq = new Request(BOT_UPDATE_FORWARD_URL, {
      method: 'POST',
      headers: request.headers,
      body: request.body,
    });
    
    const response = await fetch(forwardReq);
    
    // Add security headers
    const responseHeaders = new Headers(response.headers);
    responseHeaders.set('X-Content-Type-Options', 'nosniff');
    responseHeaders.set('X-Frame-Options', 'DENY');
    responseHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    return new Response(response.body, {
      status: response.status,
      headers: responseHeaders
    });
    
  } catch (err) {
    console.error('Webhook processing error:', err);
    return new Response(`Internal Server Error: ${err.message}`, { 
      status: 500,
      headers: { 'Content-Type': 'text/plain' }
    });
  }
}

// ============ MAIN REQUEST HANDLER ============
async function handleRequest(request) {
  const url = new URL(request.url);
  const pathParts = url.pathname.split('/').filter(Boolean);
  
  // Serve documentation for root
  if (url.pathname === '/' || pathParts.length === 0) {
    return new Response(DOC_HTML, {
      headers: {
        'Content-Type': 'text/html;charset=UTF-8',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }
  
  // Handle secure webhook endpoint
  if (pathParts[0] === WEBHOOK_SECRET_PATH && request.method === 'POST') {
    return handleWebhook(request);
  }
  
  // Proxy Telegram API requests
  const isFileReq = pathParts[0] === 'file';
  const isBotReq = pathParts[0].startsWith('bot');
  
  if ((!isFileReq && !isBotReq) || (isFileReq && (!pathParts[1] || !pathParts[1].startsWith('bot')))) {
    return new Response('Invalid request format. Use /botTOKEN/method or /file/botTOKEN/path', { 
      status: 400,
      headers: { 'Content-Type': 'text/plain' }
    });
  }

  // Build Telegram API URL
  const telegramUrl = `${TELEGRAM_API_BASE}${url.pathname}${url.search}`;
  
  // Prepare request for Telegram
  const headers = new Headers(request.headers);
  const contentType = headers.get('Content-Type');
  
  // Fix charset for JSON requests
  if (contentType && contentType.startsWith('application/json') && !contentType.includes('charset')) {
    headers.set('Content-Type', 'application/json; charset=UTF-8');
  }
  
  // Remove Cloudflare-specific headers that might cause issues
  headers.delete('CF-Connecting-IP');
  headers.delete('CF-IPCountry');
  headers.delete('CF-Ray');
  headers.delete('CF-Visitor');

  const init = {
    method: request.method,
    headers: headers,
    redirect: 'follow',
    body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
  };

  try {
    const tgRes = await fetch(telegramUrl, init);
    
    // Create response with CORS headers
    const res = new Response(tgRes.body, tgRes);
    const reqAllowHeaders = request.headers.get('Access-Control-Request-Headers');
    const allowHeaders = reqAllowHeaders || 'Content-Type, Authorization, X-Telegram-Bot-Api-Secret-Token';
    
    res.headers.set('Access-Control-Allow-Origin', '*');
    res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, HEAD');
    res.headers.set('Access-Control-Allow-Headers', allowHeaders);
    res.headers.set('Access-Control-Max-Age', '86400');
    
    return res;
    
  } catch (err) {
    console.error('Proxy error:', err);
    return new Response(`Error proxying request to Telegram API: ${err.message}`, { 
      status: 502,
      headers: { 'Content-Type': 'text/plain' }
    });
  }
}

// ============ CORS PREFLIGHT HANDLER ============
function handleOptions(request) {
  const reqAllowHeaders = request.headers.get('Access-Control-Request-Headers');
  const allowHeaders = reqAllowHeaders || 'Content-Type, Authorization, X-Telegram-Bot-Api-Secret-Token';

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, HEAD',
    'Access-Control-Allow-Headers': allowHeaders,
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };

  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}

// ============ EVENT LISTENER ============
addEventListener('fetch', event => {
  const request = event.request;
  
  // Handle CORS preflight requests
  if (request.method === 'OPTIONS') {
    event.respondWith(handleOptions(request));
  } else {
    event.respondWith(handleRequest(request));
  }
});

// ============ SCHEDULED TASKS (Optional) ============
// Uncomment if you want to run periodic cleanup
/*
addEventListener('scheduled', event => {
  event.waitUntil(handleScheduled(event));
});

async function handleScheduled(event) {
  // Clean old rate limit entries
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  let cleaned = 0;
  
  for (const [ip, data] of rateLimit.entries()) {
    if (now - data.startTime > windowMs) {
      rateLimit.delete(ip);
      cleaned++;
    }
  }
  
  console.log(`Cleaned ${cleaned} old rate limit entries`);
}
*/
