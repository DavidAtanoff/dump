// get_contract_id.js

const IS_DEMO = true;
const BEARER_TOKEN = "eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI4MjM5OTMwIiwiZXhwIjoxNzgyODUxNzE1LCJqdGkiOiI0MTI3NzY1NTQ1NzgzODY5ODA3LS02NTk0MTk4NTYwOTQwMDY0NjQwIiwicGhzIjoxNDkxMTA4ODY3LCJlbWFpbCI6ImQ2djk3a2J0Ym1AcHJpdmF0ZXJlbGF5LmFwcGxlaWQuY29tIn0.88n8KPpsLQxZFMZQv_CdJs4qWZXEIFneRRDhzwhiYDXQsAQjhencG57q1u9bX7vCaQNRFhcJZVbGR5Wykz4NDg";
const SYMBOL_TO_FIND = "MNQU6"; // Ensure this matches the current active contract quarter

const BASE_URL = IS_DEMO
    ? "https://demo.tradovateapi.com/v1"
    : "https://live.tradovateapi.com/v1";

async function getContractId(symbolName) {
    // Tradovate requires a URL-encoded query parameter '?name=SYMBOL'
    const url = `${BASE_URL}/contract/find?name=${encodeURIComponent(symbolName)}`;

    try {
        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${BEARER_TOKEN}`,
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            console.error(`❌ Failed to look up contract. Status: ${response.status}`);
            return null;
        }

        const contractData = await response.json();

        console.log(`=========================================`);
        console.log(`🎯 CONTRACT DATA FOUND FOR: ${symbolName}`);
        console.log(`=========================================`);
        console.log(`Internal Contract ID: ${contractData.id}`); // This is the integer you need!
        console.log(`Multiplier Value:     ${contractData.multiplier}`);
        console.log(`Point Value:          ${contractData.valuePerPoint}`);

        return contractData.id;

    } catch (error) {
        console.error("❌ Network error during contract lookup:", error);
        return null;
    }
}

// Run the function
getContractId(SYMBOL_TO_FIND);