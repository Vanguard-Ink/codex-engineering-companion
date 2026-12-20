# Chapter 14: outbox and recovery

Run npm run ch14 or node labs/ch14/outbox/verify.mjs.
Implementation: labs/ch13-15/outbox.ts. Confirm the wrong retry
produces two acceptances after lost acknowledgment. Stable event
identity recovers one. Test rejection, payload conflict, retry
budget and file reopen. All provider effects are simulated.
