Request:
```js
fetch("https://live.tradovateapi.com/v1/auth/accesstokenrequest", {
  "headers": {
    "accept": "*/*",
    "accept-language": "en-US,en;q=0.9",
    "content-type": "application/json",
    "priority": "u=1, i",
    "sec-ch-ua": "\"Brave\";v=\"149\", \"Chromium\";v=\"149\", \"Not)A;Brand\";v=\"24\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"Windows\"",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "cross-site",
    "sec-gpc": "1"
  },
  "referrer": "https://trader.tradovate.com/",
  "body": "{\"name\":\"davidatanoff\",\"password\":\"bG9ncG11anN1eGVMITkycmFlYmQ=\",\"environment\":\"demo\",\"appId\":\"tradovate_trader(web)\",\"appVersion\":\"3.260630.0\",\"deviceId\":\"7f36f643-c6f5-d546-d997-f0045aa33642\",\"cid\":\"1\",\"chl\":\"202001898542\",\"sec\":\"3cb265d0973dfa78e2f01b7083e00e05b9c0cd8328c43c6f71a4b9e8a8777064\",\"enc\":true}",
  "method": "POST",
  "mode": "cors",
  "credentials": "omit"
});
```

Response:
```js
{"accessToken":"eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI3NTA2MjAyIiwiZXhwIjoxNzgzMDA2Njk4LCJqdGkiOiI2MjEwNzg1NTY5MjExMjU2OTg2LS05MTkyMDgxMDMwMzUxOTU0NTgwIiwicGhzIjotMzk5NTQxNTIyLCJlbWFpbCI6ImRhdmlkLmF0YW5vdkBnbWFpbC5jb20ifQ.rcJ86GkyHlP4eFE9sLaAusDGfT2ecEX3wJeJCnVCJ4wS1m0n6TkDck_dbv5srQG2J-Dl-pSX5BR0p2iL9ZWTCQ","mdAccessToken":"eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI3NTA2MjAyIiwiZXhwIjoxNzgzMDA2Njk4LCJqdGkiOiI0MDQzMDY0MDc4NDc2MTI1NDctMjk2Njg3MTc4OTg1NTQ3NzIxMyIsInBocyI6LTM5OTU0MTUyMiwiYWNsIjoie1wiZW50cmllc1wiOntcIlVzZXJzXCI6XCJSZWFkXCJ9LFwicmVwb3J0c1wiOnt9LFwiZGVmYXVsdFwiOlwiRGVuaWVkXCJ9IiwiZW1haWwiOiJkYXZpZC5hdGFub3ZAZ21haWwuY29tIn0.ANHK-v-9T5TKZ7M6lvpHRdDD-SvkE31MJq6S1YGysuO8XQQx6FHnpX3X4etPMXtEDw0iaeuNNUb9fV1W_nKQCQ","expirationTime":"2026-07-02T15:38:18.364Z","userStatus":"Active","userId":7506202,"name":"davidatanoff","hasLive":false,"hasSimPlus":false,"outdatedTaC":false,"hasFunded":false,"hasMarketData":false,"outdatedSentimentPolicy":true,"experience":"Core","apiHosts":{"live":"live.tradovateapi.com","demo":"demo.tradovateapi.com","mdLive":"md.tradovateapi.com","mdDemo":"md-demo.tradovateapi.com","replay":"replay.tradovateapi.com","reportingLive":"rpt-live.tradovateapi.com","reportingDemo":"rpt-demo.tradovateapi.com"},"showKIDs":false}
```