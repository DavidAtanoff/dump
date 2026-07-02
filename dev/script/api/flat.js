// flatten.js

const IS_DEMO = true;
const BEARER_TOKEN = "eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI4MjM5OTMwIiwiZXhwIjoxNzgyODUxNzE1LCJqdGkiOiI0MTI3NzY1NTQ1NzgzODY5ODA3LS02NTk0MTk4NTYwOTQwMDY0NjQwIiwicGhzIjoxNDkxMTA4ODY3LCJlbWFpbCI6ImQ2djk3a2J0Ym1AcHJpdmF0ZXJlbGF5LmFwcGxlaWQuY29tIn0.88n8KPpsLQxZFMZQv_CdJs4qWZXEIFneRRDhzwhiYDXQsAQjhencG57q1u9bX7vCaQNRFhcJZVbGR5Wykz4NDg";
const ACCOUNT_ID = 56111836; // Your internal numeric account ID

// ⚠️ IMPORTANT: This MUST be the numeric internal contractId integer, NOT the symbol string.
// You get this ID from the /contract/find endpoint or your active /position/list
const CONTRACT_ID = 4399654;

const BASE_URL = IS_DEMO
    ? "https://demo.tradovateapi.com/v1"
    : "https://live.tradovateapi.com/v1";

async function flattenPosition() {
    const url = `${BASE_URL}/order/liquidatePosition`;

    const payload = {
        accountId: ACCOUNT_ID,
        contractId: CONTRACT_ID,
        admin: false // Mandatory field in the Tradovate API schema
    };

    console.log(`Sending emergency flatten payload to ${url}...`);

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

        // Tradovate returns an empty object {} with a status 200 on successful liquidation
        if (response.ok) {
            console.log("=========================================");
            console.log("💣 ACCOUNT FLATTENED & WORKING ORDERS CANCELED!");
            console.log("=========================================");
        } else {
            const errData = await response.json().catch(() => ({}));
            console.error("❌ Flatten Request Rejected:", response.status, errData);
        }
    } catch (error) {
        console.error("❌ Network error during liquidation:", error);
    }
}

flattenPosition();