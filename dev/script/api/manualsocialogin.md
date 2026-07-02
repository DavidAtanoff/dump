**Request:**
```js
fetch("https://live.tradovateapi.com/v1/auth/socialaccesstokenrequest", {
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
  "body": "{\"provider\":\"Apple\",\"token\":\"com.tradovate:c5eeee35adec944ad937c6f291bcc5da9.0.myqz.30GOL5ZkZEvIYnLzTFv8Wg\",\"email\":\"d6v97kbtbm@privaterelay.appleid.com\",\"isWeb\":true,\"environment\":\"demo\",\"appId\":\"tradovate_trader(web)\",\"appVersion\":\"3.260630.0\",\"deviceId\":\"7f36f643-c6f5-d546-d997-f0045aa33642\",\"cid\":\"1\",\"chl\":\"201990182896\",\"sec\":\"3c9123c7181b3004411e686dac98673604a94eb9b845406f7d569820082812d3\"}",
  "method": "POST",
  "mode": "cors",
  "credentials": "omit"
});
```

**Response:**
```js
{"accessToken":"eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI4MjM5OTMwIiwiZXhwIjoxNzgyOTk0OTgzLCJqdGkiOiItNTkzNjc2NDg1ODQxNDIwNDg4MC01ODE3MDQ1OTc4ODAxNzk1MzE0IiwicGhzIjoxNDkxMTA4ODY3LCJlbWFpbCI6ImQ2djk3a2J0Ym1AcHJpdmF0ZXJlbGF5LmFwcGxlaWQuY29tIn0.c6vSeVDUnU8EPnoJGLbscfJfqQY1QemqUP0IDU4hYWF8uqPvD8jlRROOId2iXkHETJ0rmgxnVmF-HkXem3jxCg","mdAccessToken":"eyJraWQiOiI0MSIsImFsZyI6IkVkRFNBIn0.eyJzdWIiOiI4MjM5OTMwIiwiZXhwIjoxNzgyOTk0OTgzLCJqdGkiOiItMzI3NjAwNTg3OTc5NDI2OTMzLS00NjYzOTc5Nzc4MjgyNzA1NTI0IiwicGhzIjoxNDkxMTA4ODY3LCJhY2wiOiJ7XCJlbnRyaWVzXCI6e1wiVXNlcnNcIjpcIlJlYWRcIn0sXCJyZXBvcnRzXCI6e30sXCJkZWZhdWx0XCI6XCJEZW5pZWRcIn0iLCJlbWFpbCI6ImQ2djk3a2J0Ym1AcHJpdmF0ZXJlbGF5LmFwcGxlaWQuY29tIn0.N_tMlYNEifxsJy2pGlbEfdW6c4_ifGV2Z6dYq8fBY9ushfI3O0kPK1rgqX0uVRTmHJJ5SQlfyU0BhP9H8vM2Dw","expirationTime":"2026-07-02T12:23:03.384Z","userStatus":"Active","userId":8239930,"name":"Apple:000809.78117bf95ee7450f91b59dafce11ca34.1519","hasLive":false,"hasSimPlus":false,"outdatedTaC":false,"hasFunded":false,"hasMarketData":true,"outdatedSentimentPolicy":true,"experience":"Core","apiHosts":{"live":"live.tradovateapi.com","demo":"demo.tradovateapi.com","mdLive":"md.tradovateapi.com","mdDemo":"md-demo.tradovateapi.com","replay":"replay.tradovateapi.com","reportingLive":"rpt-live.tradovateapi.com","reportingDemo":"rpt-demo.tradovateapi.com"},"showKIDs":false}
```
