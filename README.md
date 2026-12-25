# Wilbur

A phone app that keeps your credit cards in one place. This first version shows sample cards and purchases. No bank is connected yet.

## Run it on your Mac

You need Xcode (open it once and let it add iOS), VS Code and Node.js (the LTS version).

1. Open this folder in VS Code.
2. Open the terminal in VS Code and run:

   ```
   npm install
   npx expo start
   ```

3. Press **i**. The app opens in the iPhone simulator.

To see it in a browser instead, press **w**.

After new changes land on GitHub, click **Sync** in VS Code. If the app then complains about a missing package, run `npm install` again.

## What works

- **Wallet:** scroll to close the cards and uncover the monthly total. Tap a card to open it.
- **Card page:** what you spent, when it's due, spending by week and every purchase.
- **Wilbur:** answers a few kinds of question using the sample purchases. It isn't a live AI yet.
- **Spending:** by week, month and year, with categories and a budget.
- **Settings:** change the budget, hide balances, or start the sample over.

Purchases you add are forgotten when the app closes.

## What comes next

- **Real cards through Plaid.** This needs a small server to hold Plaid's secret keys.
- **Live answers from Wilbur.** This needs that same server, so the AI key stays out of the app.

## Where things are

- `src/screens`: one file for each screen
- `src/components`: shared pieces, such as the menu and the cards
- `src/data`: the sample cards and purchases, and all the sums
