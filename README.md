# Welcome to Shawn's Projects!

This site is for some of my personal projects. Right now, this includes:
1. A <a href="/macro-dashboard" target="_blank">United States Macroeconomic Dashboard</a> (Salesforce)
2. A <a href="/financial-dashboard" target="_blank">Financial Dashboard</a> (DynamoDB + Recharts)
3. And a <a href="/health-tracker" target="_blank">health tracker</a> (availabled to a limited audience)

---

To run this project, you'll need all the env secrets. You can then spin up a local server using:
```bash
npm run dev
```

Run tests:
```bash
npm run test:run
```

## Financial dashboard (DynamoDB)

The `/financial-dashboard` route reads from the `Financial_Data_Macro` DynamoDB table via `/api/fetchMacroData`.

Required environment variables:

- `AWS_DEFAULT_REGION` (e.g. `us-east-1`)
- `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` (or an IAM role with table access)

Optional:

- `MACRO_DEBUG=true` — logs a sample DynamoDB item on the server for schema debugging

IAM needs at least `dynamodb:Scan` on `Financial_Data_Macro`.
