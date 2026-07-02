// get_id.js
const BEARER_TOKEN = "eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI4MjM5OTMwIiwiZXhwIjoxNzgyOTkxNTU2LCJqdGkiOiI1NDMwODMwOTc1NzIzMDk5OTg3LTM1MTczMTQxMDY1OTcwMDU3MjkiLCJwaHMiOjE0OTExMDg4NjcsImVtYWlsIjoiZDZ2OTdrYnRibUBwcml2YXRlcmVsYXkuYXBwbGVpZC5jb20ifQ.4mqAfMsjmhMQQBoJRPnHJ7a2v3plqeUnkV14hchE0xavPScLdc2b6NoAwlWcUA8T_TLLu1fhWElLXKLb4m9DCQ";
const IS_DEMO = true;

const URL = IS_DEMO
    ? "https://demo.tradovateapi.com/v1/account/list"
    : "https://live.tradovateapi.com/v1/account/list";

async function fetchTrueIDs() {
    try {
        const response = await fetch(URL, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${BEARER_TOKEN}`,
                "Accept": "application/json"
            }
        });

        const data = await response.json();
        console.log("=== YOUR ACTUAL TRADOVATE ACCOUNTS ===");
        console.log(JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Error fetching account list:", err);
    }
}

fetchTrueIDs();