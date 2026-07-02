const WebSocket = require('ws');

const randomParam = Math.random();
const WS_URL = `wss://demo.tradovateapi.com/v1/websocket?r=${randomParam}`;

const ACCESS_TOKEN = 'eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI4MjM5OTMwIiwiZXhwIjoxNzgyOTkxNTU2LCJqdGkiOiI1NDMwODMwOTc1NzIzMDk5OTg3LTM1MTczMTQxMDY1OTcwMDU3MjkiLCJwaHMiOjE0OTExMDg4NjcsImVtYWlsIjoiZDZ2OTdrYnRibUBwcml2YXRlcmVsYXkuYXBwbGVpZC5jb20ifQ.4mqAfMsjmhMQQBoJRPnHJ7a2v3plqeUnkV14hchE0xavPScLdc2b6NoAwlWcUA8T_TLLu1fhWElLXKLb4m9DCQ';
const ACCOUNT_ID = 56111836;

const wsOptions = {
    headers: {
        'Origin': 'https://demo.tradovateapi.com',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
};

const ws = new WebSocket(WS_URL, wsOptions);
let requestId = 1;
let isAuthorized = false;

// Send raw text string directly to match the browser's behavior
function sendRaw(payload) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
    }
}

ws.on('error', (err) => {
    console.error('\x1b[31m%s\x1b[0m', `[Connection Error] ${err.message}`);
});

ws.on('open', () => {
    console.log('TCP Socket connected. Waiting for SockJS Open Frame ("o")...');
});

ws.on('message', (data) => {
    const raw = data.toString();

    if (raw === 'o') {
        console.log('SockJS Connection Ready. Sending authorization (raw string)...');
        // Correct format: exactly \n\n and no Bearer prefix, sent raw
        const authPayload = `authorize\n${requestId++}\n\n${ACCESS_TOKEN}`;
        sendRaw(authPayload);
        return;
    }

    if (raw === 'h') {
        // Heartbeats can still be sent as '[]' or raw 'h' depending on the server
        ws.send('[]');
        return;
    }

    if (raw.startsWith('a')) {
        try {
            const messages = JSON.parse(raw.substring(1));
            messages.forEach(msg => {
                console.log('--- Received Message ---');
                console.log(msg);

                if (typeof msg === 'object') {
                    if (msg.s === 200) {
                        console.log('\x1b[32m%s\x1b[0m', '[Success] Authorization verified by server.');
                        isAuthorized = true;
                    } else if (msg.s >= 400) {
                        console.error('\x1b[31m%s\x1b[0m', `[Failed] Server rejected authorization: ${JSON.stringify(msg)}`);
                    }
                }
            });
        } catch (err) {
            console.error('Error parsing incoming SockJS array:', err.message);
        }
    }
});

ws.on('close', (code, reason) => {
    console.log(`Connection closed (Code: ${code}, Reason: ${reason || 'None'})`);
});

function sendOrder(symbol, action, qty) {
    const currentId = requestId++;
    const path = 'order/placeorder';
    const query = '';
    const payload = {
        accountId: ACCOUNT_ID,
        symbol: symbol,
        action: action,
        orderType: "Market",
        orderQty: qty,
        timeInForce: "Day",
        text: "Chart"
    };

    // Exactly \n\n delimiter between metadata and JSON payload, sent raw
    const frame = `${path}\n${currentId}\n${query}\n${JSON.stringify(payload)}`;
    console.log(`Sending order request ID ${currentId}...`);
    sendRaw(frame);
}

setTimeout(() => {
    if (ws.readyState === WebSocket.OPEN && isAuthorized) {
        sendOrder('BITN6', 'Sell', 2);
    } else {
        console.log('WebSocket is not open or not authorized yet.');
    }
}, 4000);