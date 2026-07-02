Below is a comprehensive guide structured as a Markdown (`.md`) file. It explains the mechanics of the WebSocket protocol, how order routing works, and how to track your real-time account balance and P&L.

***

# Tradovate WebSocket & Order Protocol Guide

This guide outlines how the Tradovate real-time trading platform communicates over WebSockets, the structure of its custom protocol, and how to retrieve and monitor your account balance and open P&L.

---

## 1. Protocol Architecture Overview

Tradovate uses an **asymmetrical SockJS protocol** layered on top of a standard WebSocket connection. 

*   **Asymmetrical Framing:** 
    *   **Client $\rightarrow$ Server:** The client (your script) sends plain, raw text strings. It does *not* wrap them in SockJS arrays.
    *   **Server $\rightarrow$ Client:** The server wraps all outgoing messages in SockJS frames (such as `'o'` for open, `'h'` for heartbeat, and `'a'` for data arrays).
*   **Multiplexing with Request IDs:** Because a single connection handles many concurrent requests (orders, subscriptions, balance updates), every request contains a unique, incrementing integer (`requestId`). When the server responds, it includes this ID so your client can match the response to the request.

---

## 2. Message Framing Structure

Every message sent from the client to the server must adhere to a strict newline-delimited (`\n`) protocol:

```text
[Endpoint/Path]
[Request ID]
[Query Parameters]
[JSON Body Payload]
```

### The Delimiter Rules:
*   If there are query parameters but no body payload, use **one newline** between them:
    `path\nid\nquery`
*   If there is a body payload but no query parameters, use **two consecutive newlines (`\n\n`)** to leave the query parameter line empty:
    `path\nid\n\nbody`
*   If both are empty, terminate the request with two newlines:
    `path\nid\n\n`

---

## 3. The Connection & Authorization Lifecycle

```
Client                             Server
  |                                  |
  | -------- TCP Handshake --------> |
  | <------ SockJS Open ("o") ------ |  (Must wait for "o")
  |                                  |
  | --------- authorize -----------> |  (Raw text, no 'Bearer' prefix)
  | <------- s: 200 (Success) ------ |
  |                                  |
  | ------- user/syncrequest ------->|  (Downloads account snapshot)
  | <------ Initial Balances ------- |
  |                                  |
  | <--- Real-time Balance Update ---|  (Pushed when P&L or balance changes)
```

1.  **Handshake:** Establish the connection to `wss://demo.tradovateapi.com/v1/websocket?r=[Math.random()]`.
2.  **Open Frame:** Wait until the server sends the single-character frame `'o'`. Do not send data before this frame arrives.
3.  **Authorization:** Send your raw token using the `authorize` path:
    ```text
    authorize
    1

    [YOUR_JWT_TOKEN]
    ```

---

## 4. How Ordering Works

Once authorized, you can place orders using the `order/placeorder` endpoint. 

### Order Request Payload Structure:
```text
order/placeorder
36

{"accountId":56111836,"action":"Sell","symbol":"BITN6","orderQty":2,"orderType":"Market","timeInForce":"Day","text":"Chart"}
```

### Response Processing:
The server processes the order asynchronously and pushes updates back through the WebSocket. These messages will be wrapped in a SockJS data frame (`a[...]`). 

Inside, you will receive event objects indicating the lifecycle of the order:
*   `orderVersion`: Pushed when the order is working, modified, or canceled.
*   `executionReport`: Pushed when the order is filled, showing execution price and filled quantity.

---

## 5. Real-Time Account Balance & P&L Tracking

To get your balance and receive real-time updates as your open positions tick up and down, you must initiate a **Synchronization Request**.

### Step 1: Request Synchronization
Immediately after successful authorization, send a `user/syncrequest` frame:

```text
user/syncrequest
3

{"splitResponses":false}
```

This request instructs the server to perform two tasks:
1.  **Snapshot:** It sends your current state, including active accounts, open positions, working orders, and cash balances.
2.  **Real-Time Streaming:** It automatically registers your WebSocket connection to receive pushes whenever any of these entities change.

### Step 2: Parsing the Response Entities
Once synchronized, the server sends real-time updates wrapped in the `'a'` data frame. The entities associated with your money are:

1.  **`cashBalance`**: Represents your realized cash (settled balance, fees, and closed trade P&L).
2.  **`marginBalance`**: Represents your real-time liquidation value (Cash Balance +/- Unrealized P&L from open positions).

Each update contains an entity identifier (`e`) and a data block (`d`).

#### Example of an incoming `cashBalance` update:
```json
{
  "e": "cashBalance",
  "d": {
    "id": 8945123,
    "accountId": 56111836,
    "balance": 50230.50,
    "realizedPnL": 230.50,
    "timestamp": "2026-07-02T10:42:15.000Z"
  }
}
```

#### Example of an incoming `marginBalance` update (Updates as market prices tick):
```json
{
  "e": "marginBalance",
  "d": {
    "id": 9954124,
    "accountId": 56111836,
    "marginValue": 50480.50,    // Your total account equity right now
    "unrealizedPnL": 250.00,    // Real-time floating profit/loss
    "timestamp": "2026-07-02T10:42:16.120Z"
  }
}
```

---

## 6. Implementation: Monitoring Balance & P&L in Node.js

Below is a reference implementation showing how to listen to and extract these financial metrics in real-time.

```javascript
const WebSocket = require('ws');

const WS_URL = `wss://demo.tradovateapi.com/v1/websocket?r=${Math.random()}`;
const ACCESS_TOKEN = 'YOUR_ACCESS_TOKEN';
const ACCOUNT_ID = 56111836;

const ws = new WebSocket(WS_URL, {
    headers: {
        'Origin': 'https://demo.tradovateapi.com',
        'User-Agent': 'Mozilla/5.0'
    }
});

let requestId = 1;

function sendRaw(payload) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
    }
}

ws.on('open', () => {
    console.log('Connected. Waiting for open frame...');
});

ws.on('message', (data) => {
    const raw = data.toString();

    if (raw === 'o') {
        console.log('Sending authorization...');
        sendRaw(`authorize\n${requestId++}\n\n${ACCESS_TOKEN}`);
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
                
                // 1. Check if Authorization Succeeded, then trigger Sync
                if (msg.s === 200 && msg.i === 1) {
                    console.log('Authorization successful. Syncing user data...');
                    const syncPayload = { splitResponses: false };
                    sendRaw(`user/syncrequest\n${requestId++}\n\n${JSON.stringify(syncPayload)}`);
                }

                // 2. Parse Incoming Entity Updates
                if (msg.e) {
                    const entityType = msg.e;
                    const data = msg.d;

                    // Filter events for your specific Account ID
                    if (data.accountId === ACCOUNT_ID) {
                        switch (entityType) {
                            case 'cashBalance':
                                console.log(`\n\x1b[36m[Cash Update]\x1b[0m Settled Cash: $${data.balance}`);
                                break;
                            case 'marginBalance':
                                console.log(`\n\x1b[32m[Margin/P&L Update]\x1b[0m`);
                                console.log(`  Account Equity: $${data.marginValue}`);
                                console.log(`  Floating P&L:   $${data.unrealizedPnL}`);
                                break;
                            case 'position':
                                console.log(`\n\x1b[33m[Position Update]\x1b[0m`);
                                console.log(`  Symbol: ${data.symbolId} | Quantity: ${data.qty} @ AvgPrice: ${data.price}`);
                                break;
                        }
                    }
                }
            });
        } catch (err) {
            console.error('Parsing error:', err.message);
        }
    }
});
```

## 7. Market Data vs. Trading Connections (Why Tickers Don't Stream Here)

Tradovate uses a split-connection architecture to prevent network latency from impacting your executions. 

If you attempt to subscribe to price updates or charts on the standard execution socket, the commands will fail or be ignored. You must run two separate connections if your program needs both to execute and read quotes:

| Connection Type | Demo Hostname | Purpose |
| :--- | :--- | :--- |
| **Execution Socket** | `wss://demo.tradovateapi.com/v1/websocket` | Order placement, account balance, positions, fills, and floating P&L updates. |
| **Market Data Socket** | `wss://md-demo.tradovateapi.com/v1/websocket` | Real-time bid/ask quotes, price ticks, and historical chart bars. |

*Note: For live accounts, replace `demo` with `live` and `md-demo` with `md`.*

---

## 8. How to Flatten / Exit All Positions (Liquidate)

To instantly exit all positions for a specific contract (often called "Flatten" or "Liquidate"), you do not need to manually calculate opposite orders. Instead, use the dedicated `order/liquidateposition` endpoint.

### The Liquidate Request Frame:
```text
order/liquidateposition
41

{"accountId":56111836,"contractId":5379270,"admin":false}


Here is a structured analysis of your log, showing exactly how the Tradovate protocol manages your balance, tracks your positions, and processes a liquidation order.

---

# Real-Time Protocol Analysis & Log Findings

This document breaks down the actual network messages received during your successful execution. It serves as a blueprint for extracting financial metrics and monitoring trade lifecycles programmatically.

---

## 1. How to Read Your Account Balance

Your account balance can be read in two ways: via the initial **Sync Snapshot** and via **Real-Time Push Events**.

### A. The Initial Snapshot
When you send `user/syncrequest`, the server returns a massive snapshot containing a `cashBalances` array:

```json
"cashBalances": [
  {
    "id": 561613460320,
    "accountId": 56111836,
    "timestamp": "2026-07-02T10:59:30.573Z",
    "tradeDate": { "year": 2026, "month": 7, "day": 2 },
    "currencyId": 1,
    "amount": 51236.6,
    "realizedPnL": -16.64,
    "weekRealizedPnL": 1236.6,
    "archived": false,
    "amountSOD": 51253.24
  }
]
```

*   **`amount`**: Your total settled cash balance ($51,236.60).
*   **`amountSOD`**: Start Of Day cash balance ($51,253.24).
*   **`realizedPnL`**: Your closed profit and loss for the current trading day (-$16.64).

### B. Real-Time Balance Updates (Pushed after every trade)
Whenever a trade occurs, the server recalculates your fees and cash balance, pushing an incremental update:

```json
{
  "e": "props",
  "d": {
    "entityType": "cashBalance",
    "eventType": "Updated",
    "entity": {
      "id": 561613460320,
      "accountId": 56111836,
      "amount": 51235.38,
      "realizedPnL": -17.86
    }
  }
}
```
*   **Parsing Logic:** Listen for messages where `msg.e === "props"` and `msg.d.entityType === "cashBalance"`. Your script can immediately read `msg.d.entity.amount` to update your UI balance.

---

## 2. How to Inspect Active Positions

Your positions are tracked using the `positions` array in the synchronization payload and updated dynamically as fills occur.

### A. The Initial Position State (From the Log)
Before your liquidation occurred, the sync response showed you held an active position:

```json
"positions": [
  {
    "id": 561613460325,
    "accountId": 56111836,
    "contractId": 5379270,
    "netPos": -2,
    "netPrice": 61545,
    "bought": 16,
    "sold": 18
  }
]
```
*   **`contractId`**: `5379270` (the unique ID for the instrument, `BITN6`).
*   **`netPos`**: `-2`. **Negative numbers represent Short positions, positive numbers represent Long positions, and `0` is Flat.** You were Short 2 contracts.
*   **`netPrice`**: `61545` (your average entry price).

### B. Real-Time Position Changes
When your position changes, the server pushes an update:

```json
{
  "e": "props",
  "d": {
    "entityType": "position",
    "eventType": "Updated",
    "entity": {
      "id": 561613460325,
      "accountId": 56111836,
      "contractId": 5379270,
      "netPos": 0,
      "bought": 18,
      "sold": 18
    }
  }
}
```
*   **`netPos: 0`**: Confirms that you are now completely flat (liquidated).

---

## 3. Detailed Breakdown of a Liquidation (Flatten) Flow

When you issued the command to liquidate contract `5379270`, the server processed the transaction through the following step-by-step state machine:

### Step 1: Liquidation Acknowledgment
The server confirms the liquidation request and generates an offsetting market order ID:
```json
{"s":200,"i":3,"d":{"orderId":561613460487}}
```

### Step 2: Offsetting Order Creation
Because you were Short 2 contracts (`netPos: -2`), the execution engine automatically creates a **Buy** order for `2` contracts to cover the position:
```json
"entityType": "orderVersion", "entity": { "orderId": 561613460487, "orderQty": 2, "orderType": "Market", "text": "Exit" }
"entityType": "order", "entity": { "id": 561613460487, "action": "Buy", "ordStatus": "Working" }
```

### Step 3: Execution (Fill) & Price Matching
The market order is matched and filled at `61570`:
```json
"entityType": "executionReport", "entity": { "ordStatus": "Filled", "action": "Buy", "cumQty": 2, "avgPx": 61570 }
"entityType": "fill", "entity": { "action": "Buy", "qty": 2, "price": 61570 }
```

### Step 4: Fee & Commission Calculation
As soon as the trade executes, individual fees are deducted from your balance:
```json
"cashChangeType": "ExchangeFee", "delta": -0.2
"cashChangeType": "ClearingFee", "delta": -0.38
"cashChangeType": "NfaFee", "delta": -0.04
"cashChangeType": "Commission", "delta": -0.1
```

### Step 5: Trade Pairing and Realized P&L Update
The new buy fill pairs with your previous sell fill to realize the trade P&L:
```json
"entityType": "fillPair", "entity": { "buyPrice": 61570, "sellPrice": 61545, "qty": 2 }
"cashChangeType": "TradePaired", "delta": -0.5
```
*   **Resulting Cash Balance:** Your settled cash updates, reflecting the trade's loss plus transaction fees.

### Step 6: Margin Release
Since you no longer have open risk on this contract, your required margins drop to zero:
```json
"entityType": "marginSnapshot", "entity": { "initialMargin": 0, "maintenanceMargin": 0, "positionMargin": 0 }
```