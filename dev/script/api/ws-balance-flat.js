const WebSocket = require('ws');

const randomParam = Math.random();
const WS_URL = `wss://demo.tradovateapi.com/v1/websocket?r=${randomParam}`;

const ACCESS_TOKEN = 'eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI4MjM5OTMwIiwiZXhwIjoxNzgyOTkxNTU2LCJqdGkiOiI1NDMwODMwOTc1NzIzMDk5OTg3LTM1MTczMTQxMDY1OTcwMDU3MjkiLCJwaHMiOjE0OTExMDg4NjcsImVtYWlsIjoiZDZ2OTdrYnRibUBwcml2YXRlcmVsYXkuYXBwbGVpZC5jb20ifQ.4mqAfMsjmhMQQBoJRPnHJ7a2v3plqeUnkV14hchE0xavPScLdc2b6NoAwlWcUA8T_TLLu1fhWElLXKLb4m9DCQ';
const ACCOUNT_ID = 56111836;

const wsOptions = {
    headers: {
        'Origin': 'https://demo.tradovateapi.com',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
    }
};

const ws = new WebSocket(WS_URL, wsOptions);
let requestId = 1;
let isAuthorized = false;

function sendRaw(payload) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
    }
}

ws.on('error', (err) => {
    console.error(`[Connection Error] ${err.message}`);
});

ws.on('open', () => {
    console.log('TCP Socket connected. Waiting for "o"...');
});

ws.on('message', (data) => {
    const raw = data.toString();

    if (raw === 'o') {
        console.log('SockJS Connection Ready. Sending authorization (raw string)...');
        const authPayload = `authorize\n${requestId++}\n\n${ACCESS_TOKEN}`;
        sendRaw(authPayload);
        return;
    }

    if (raw === 'h') {
        ws.send('[]');
        return;
    }

    if (raw.startsWith('a')) {
        try {
            const messages = JSON.parse(raw.substring(1));
            messages.forEach(msg => {
                // VERBOSE LOGGER: Print every raw packet from the server
                console.log('\n\x1b[34m[Server Message]\x1b[0m', JSON.stringify(msg));

                // On successful authorization response, automatically trigger syncrequest
                if (msg.s === 200 && msg.i === 1) {
                    console.log('\x1b[32m[Success] Authorized! Dispatching Sync Request...\x1b[0m');
                    isAuthorized = true;

                    const syncPayload = { splitResponses: false };
                    sendRaw(`user/syncrequest\n${requestId++}\n\n${JSON.stringify(syncPayload)}`);
                }

                // Check for direct request confirmations
                if (msg.s === 200 && msg.i > 1) {
                    console.log(`\x1b[32m[Success] Request ID ${msg.i} accepted by server.\x1b[0m`);
                } else if (msg.s >= 400) {
                    console.error(`\x1b[31m[Error] Request ID ${msg.i} failed: ${JSON.stringify(msg)}\x1b[0m`);
                }
            });
        } catch (err) {
            console.error('Error parsing incoming frame:', err.message);
        }
    }
});

// Liquidation function
function liquidatePosition(contractId) {
    const currentId = requestId++;
    const path = 'order/liquidateposition';
    const query = '';
    const payload = {
        accountId: ACCOUNT_ID,
        contractId: contractId,
        admin: false
    };

    const frame = `${path}\n${currentId}\n${query}\n${JSON.stringify(payload)}`;
    console.log(`Sending liquidation command for Contract: ${contractId}...`);
    sendRaw(frame);
}

// Example: Trigger liquidation on a test contract 5 seconds after running
setTimeout(() => {
    if (ws.readyState === WebSocket.OPEN && isAuthorized) {
        // Replace with your target numeric Contract ID (e.g. 5379270)
        liquidatePosition(5379270);
    } else {
        console.log('Cannot execute liquidation: Session is not authorized.');
    }
}, 5000);