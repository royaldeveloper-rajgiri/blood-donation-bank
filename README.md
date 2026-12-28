# Blood Donation Bank

A small free tool to register blood donors, search by blood group and city, and keep a list of blood requests.

**Live demo:** https://royaldeveloper-rajgiri.github.io/blood-donation-bank/

## Features
- Donor registration with mobile validation
- Search by name, city, mobile or blood group
- Shows whether a donor is ready, based on the 90 day gap after the last donation
- Blood request list with contact number
- Data stays in the browser (localStorage). No sign-up, no server.

## Run
Open `index.html` in a browser.

## Test
```bash
node --test tests/logic.test.js
```

Built by Raj Giri, Royal Web Service, Gorakhpur. Guidance and testing help from our project partner will be credited here.

MIT License.
