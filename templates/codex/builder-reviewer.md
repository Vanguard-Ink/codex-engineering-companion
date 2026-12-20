# Builder and independent reviewer

Owner freezes interface, fixture, acceptance and base SHA.
Builder owns candidate implementation and focused tests.
Reviewer reads the diff and independently runs the frozen oracle,
with no write access to candidate or evaluator. Report receipts
and findings. Builder repairs, reviewer reruns, owner merges.
