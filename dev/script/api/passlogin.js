#!/usr/bin/env node
/**
 * Tradovate Web Trader Auth Script (FIXED)
 * 
 * Dynamically scrapes the HMAC key from Tradovate's JS bundles,
 * then authenticates using the reverse-engineered web trader auth flow.
 * 
 * CRITICAL FIX: sec is computed with the ORIGINAL password, not the transformed one.
 * The St() transform is only applied to the password field in the final payload.
 * 
 * Usage: node tradovate-auth.js
 */

const https = require('https');
const readline = require('readline');
const crypto = require('crypto');
const { URL } = require('url');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// ─── Helpers ───────────────────────────────────────────────────────────────

function question(prompt) {
    return new Promise(resolve => rl.question(prompt, resolve));
}

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function generateChl() {
    // chl = Date.now() - 1581000000000 (ms since ~Feb 2020)
    return String(Date.now() - 1581000000000);
}

// St() transform: rotate password by name.length % password.length, reverse, base64
// This is applied ONLY to the payload password field, NOT for HMAC computation
function transformPassword(name, password) {
    const offset = name.length % password.length;
    const rotated = password.slice(offset) + password.slice(0, offset);
    const reversed = rotated.split('').reverse().join('');
    return Buffer.from(reversed).toString('base64');
}

// Compute HMAC-SHA256 sec
// CRITICAL: Use ORIGINAL password for HMAC, not transformed!
function computeSec(hmacKey, fields) {
    const message = fields.map(f => f || '').join('');
    return crypto
        .createHmac('sha256', hmacKey)
        .update(message)
        .digest('hex');
}

// Simple HTTPS fetch (no external deps)
function fetch(url, options = {}) {
    return new Promise((resolve, reject) => {
        const parsed = new URL(url);
        const opts = {
            hostname: parsed.hostname,
            port: parsed.port || 443,
            path: parsed.pathname + parsed.search,
            method: options.method || 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                ...options.headers
            },
            timeout: 15000
        };

        const req = https.request(opts, res => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                resolve({
                    status: res.statusCode,
                    headers: res.headers,
                    body: data
                });
            });
        });

        req.on('error', reject);
        req.on('timeout', () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });

        if (options.body) req.write(options.body);
        req.end();
    });
}

// ─── JS Bundle Scraping ──────────────────────────────────────────────────

async function fetchWelcomePage() {
    console.log('[1/5] Fetching welcome page...');
    const res = await fetch('https://trader.tradovate.com/welcome');
    return res.body;
}

function extractJsUrls(html) {
    const urls = [];
    const scriptRegex = /<script[^>]+src=["']([^"']+)["']/gi;
    let match;
    while ((match = scriptRegex.exec(html)) !== null) {
        let url = match[1];
        if (url.startsWith('/')) {
            url = 'https://trader.tradovate.com' + url;
        } else if (!url.startsWith('http')) {
            url = 'https://trader.tradovate.com/' + url;
        }
        urls.push(url);
    }
    return urls;
}

async function scrapeHmacKey(jsUrls) {
    console.log('[2/5] Scanning JS bundles for HMAC key...');

    const patterns = [
        /setHMACKey\s*\(\s*["']([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})["']/i,
        /["']([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})["'][^\n]{0,200}HMAC/i,
        /HMACKey\s*[=:]\s*["']([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})["']/i,
        /setHMACKey\s*\(\s*["']([^"']{30,50})["']/i,
    ];

    for (const url of jsUrls) {
        try {
            console.log(`    Scanning: ${url}`);
            const res = await fetch(url);
            const js = res.body;

            for (const pattern of patterns) {
                const match = js.match(pattern);
                if (match) {
                    console.log(`    ✓ Found HMAC key in: ${url}`);
                    return match[1];
                }
            }
        } catch (err) {
            console.log(`    ✗ Failed to fetch ${url}: ${err.message}`);
        }
    }

    return null;
}

async function scrapeAuthEndpoint(jsUrls) {
    console.log('[3/5] Scanning for auth endpoint...');

    const patterns = [
        /["']([^"']*auth\/accesstokenrequest[^"']*)["']/i,
        /accesstokenrequest\s*[:(]\s*["']([^"']+)["']/i,
        /accessTokenRequest\s*[:(]\s*["']([^"']+)["']/i,
        /["']([^"']*\/auth\/[^"']*token[^"']*)["']/i,
    ];

    for (const url of jsUrls) {
        try {
            const res = await fetch(url);
            const js = res.body;

            for (const pattern of patterns) {
                const match = js.match(pattern);
                if (match) {
                    let endpoint = match[1];
                    if (endpoint.startsWith('/')) {
                        endpoint = 'https://demo.tradovateapi.com/v1' + endpoint;
                    } else if (!endpoint.startsWith('http')) {
                        endpoint = 'https://demo.tradovateapi.com/v1/' + endpoint;
                    }
                    console.log(`    ✓ Found auth endpoint: ${endpoint}`);
                    return endpoint;
                }
            }
        } catch (err) {
            // Silently skip
        }
    }

    console.log('    ⚠ Using fallback endpoint');
    return 'https://demo.tradovateapi.com/v1/auth/accesstokenrequest';
}

// ─── Main ──────────────────────────────────────────────────────────────────

async function main() {
    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║     Tradovate Web Trader Auth - Reverse Engineered           ║');
    console.log('║              FIXED: HMAC uses original password              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');

    const html = await fetchWelcomePage();
    const jsUrls = extractJsUrls(html);
    console.log(`    Found ${jsUrls.length} JS bundles\n`);

    let hmacKey = await scrapeHmacKey(jsUrls);
    if (!hmacKey) {
        console.log('    ⚠ HMAC key not found, using fallback...');
        hmacKey = "035a1259-11e7-485a-aeae-9b6016579351";
    }
    console.log(`    HMAC Key: ${hmacKey}\n`);

    const authEndpoint = await scrapeAuthEndpoint(jsUrls);
    console.log(`    Auth Endpoint: ${authEndpoint}\n`);

    console.log('[4/5] Enter credentials:');
    const name = await question('    Username: ');
    const rawPassword = await question('    Password (raw, non-transformed): ');
    const environment = (await question('    Environment (demo/live) [demo]: ')) || 'demo';
    rl.close();

    console.log('\n[5/5] Building auth request...');

    const deviceId = generateUUID();
    const chl = generateChl();
    const cid = "1";
    const appId = "tradovate_trader(web)";
    const appVersion = "3.260630.0";
    const enc = true;

    // Transform password for payload ONLY
    const transformedPassword = transformPassword(name, rawPassword);
    console.log(`    Transformed password (for payload): ${transformedPassword}`);

    // Compute sec with ORIGINAL password (NOT transformed!)
    // Ct = ["chl", "deviceId", "name", "password", "appId"]
    const ct = [chl, deviceId, name, rawPassword, appId];
    const sec = computeSec(hmacKey, ct);
    console.log(`    Computed sec (HMAC of original pwd): ${sec}`);

    const payload = {
        name,
        password: transformedPassword,  // Transformed password for transmission
        environment,
        appId,
        appVersion,
        chl,
        cid,
        deviceId,
        enc,
        sec
    };

    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log('REQUEST PAYLOAD:');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log(JSON.stringify(payload, null, 2));
    console.log('═══════════════════════════════════════════════════════════════\n');

    console.log('Sending auth request...');
    try {
        const res = await fetch(authEndpoint, {
            method: 'POST',
            headers: {
                'Origin': 'https://trader.tradovate.com',
                'Referer': 'https://trader.tradovate.com/',
            },
            body: JSON.stringify(payload)
        });

        console.log(`\n═══════════════════════════════════════════════════════════════`);
        console.log(`RESPONSE (Status: ${res.status})`);
        console.log(`═══════════════════════════════════════════════════════════════`);
        console.log(`Headers:`, JSON.stringify(res.headers, null, 2));
        console.log(`\nBody:`);
        try {
            const json = JSON.parse(res.body);
            console.log(JSON.stringify(json, null, 2));

            if (json.accessToken) {
                console.log(`\n✅ SUCCESS! Access token obtained.`);
                console.log(`Token: ${json.accessToken.substring(0, 20)}...`);
                console.log(`Expires: ${json.expirationTime || 'N/A'}`);
            } else if (json.errorText || json.error) {
                console.log(`\n❌ Auth failed: ${json.errorText || json.error}`);
            }
        } catch {
            console.log(res.body);
        }
        console.log(`═══════════════════════════════════════════════════════════════`);

    } catch (err) {
        console.error(`\n❌ Request failed: ${err.message}`);
    }
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});