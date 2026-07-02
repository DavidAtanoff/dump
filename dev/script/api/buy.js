// place_order.js

// 1. CONFIGURATION CONFIG - Swap these with your environment values
const IS_DEMO = true; // Set to false if executing on your live funded account
const BEARER_TOKEN = "eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI4MjM5OTMwIiwiZXhwIjoxNzgyODUxNzE1LCJqdGkiOiI0MTI3NzY1NTQ1NzgzODY5ODA3LS02NTk0MTk4NTYwOTQwMDY0NjQwIiwicGhzIjoxNDkxMTA4ODY3LCJlbWFpbCI6ImQ2djk3a2J0Ym1AcHJpdmF0ZXJlbGF5LmFwcGxlaWQuY29tIn0.88n8KPpsLQxZFMZQv_CdJs4qWZXEIFneRRDhzwhiYDXQsAQjhencG57q1u9bX7vCaQNRFhcJZVbGR5Wykz4NDg";
const ACCOUNT_ID = 56111836; // MUST be the numeric integer ID of your specific account
const ACCOUNT_SPEC = "DEMO8239930"; // The string name/spec of your account

// Ticker symbols use exchange formatting (e.g., NQU6 for Nasdaq Sep 2026, or MNQU6 for Micro Nasdaq)
const ASSET_SYMBOL = "MNQU6";
const QUANTITY = 1;

// 2. ENDPOINT CONFIGURATION
const BASE_URL = IS_DEMO
    ? "https://demo.tradovateapi.com/v1"
    : "https://live.tradovateapi.com/v1";

async function placeMarketBuyOrder() {
    const url = `${BASE_URL}/order/placeorder`;

    // The mandatory JSON schema payload required by Tradovate order routing
    const payload = {
        accountSpec: ACCOUNT_SPEC,
        accountId: ACCOUNT_ID,
        action: "Buy",
        symbol: ASSET_SYMBOL,
        orderQty: QUANTITY,
        orderType: "Market",
        timeInForce: "Day",
        isAutomated: true // Flagged true when running via automated scripts
    };

    console.log(`Sending order payload to ${url}...`);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${BEARER_TOKEN}`,
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("❌ Order Rejected by Server:", data);
            return;
        }

        // A successful rest response means the routing engine accepted the ticket
        console.log("=========================================");
        console.log("✅ ORDER SUCCESSFULLY ROUTED!");
        console.log("=========================================");
        console.log(`Order ID: ${data.orderId}`);
        console.log(`Status:   ${data.status || "Submitted"}`);
        console.log("Raw Response Metadata:", data);

    } catch (error) {
        console.error("❌ Network or Execution Error:", error);
    }
}

// Execute the call
placeMarketBuyOrder();