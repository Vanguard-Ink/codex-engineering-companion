# Cloud and remote control (optional)

Run codex --cloud with an approved saved environment, repository
and immutable ref. Record environment setup, runtime, credential
boundary and returned diff. Run the local evaluator before merge.

Release 0.171.0 documents /rc and /remote for local remote control
and device pairing. Approve the intended device, verify host and
session identity, and use the shared background server for session
continuity. Reconnect to the same session after disconnect and
inspect its state before replaying commands. See codex remote-control
--help for the shell route. Live account and pairing are untested.
