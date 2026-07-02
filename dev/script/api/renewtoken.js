// Renew Access Token (GET /auth/renewaccesstoken)
const response = await fetch("https://demo.tradovateapi.com/v1/auth/renewaccesstoken", {
    method: "GET",
    headers: {
        "Authorization": "Bearer eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI3NTA2MjAyIiwiZXhwIjoxNzgyOTE5NzczLCJqdGkiOiItNjUzODkxNTI1MzgxMTk0MTY5NC0tNDc2ODkzNzI5MDQ2ODEwNTEwNCIsInBocyI6LTM5OTU0MTUyMiwiZW1haWwiOiJkYXZpZC5hdGFub3ZAZ21haWwuY29tIn0.fm0cLcDgHmeCQQBMerDc45-3nDv6TViv35PwRGI6ScoKPN9DLqkhUYPAUTWw33tH6eS-GO6kOOESdx9jV_GICg"
    },
});
const body = await response.json();
console.log(body);