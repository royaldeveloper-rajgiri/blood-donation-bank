# Blood Donation Bank

A small free tool to register blood donors, search by blood group and city, and keep a list of blood requests.

**Live demo:** https://royaldeveloper-rajgiri.github.io/blood-donation-bank/

## Features
- Donor registration with mobile and last-donation-date validation
- Search by name, city, mobile or blood group needed — compatible donors are shown too, ready donors first
- "Ready donors only" filter for emergencies
- Shows whether a donor is ready, based on the 90 day gap after the last donation
- Blood request list with contact number, fulfilled/reopen and delete
- Sample donors button to see how search works (fake data, removable)
- Data stays in the browser (localStorage). No sign-up, no server. Each visitor sees only their own browser's data, so this is a front-end version, not a shared bank yet.

## Run
Open `index.html` in a browser.

## Test
```bash
node --test tests/logic.test.js
```

## Project owner and builder

This project was designed and built by **Raj Giri** (Royal Web Service, Gorakhpur) — GitHub: [@royaldeveloper-rajgiri](https://github.com/royaldeveloper-rajgiri). Raj built the donor registration, search, 90-day ready status, blood requests and the live GitHub Pages site.

Guidance, testing and small reviewed improvements were contributed by Abu Sufian ([@AbuSufian777](https://github.com/AbuSufian777)) through pull requests that Raj reviews and merges himself. Abu Sufian's contributions include compatible-donor search, ready-first sorting, donation-date validation, request lifecycle (fulfilled/reopen/delete), the ready-only filter, sample donors, at-a-glance counts, request dates, country-wise mobile number selection (India 10 digits, Bangladesh 11 digits and more), donation-type choice (whole blood, plasma, platelets, red blood cells), donor self-cancel with information removal, many donors from one shared phone, data-file download and import, broken-data safety fixes and the test suite.

MIT License.
