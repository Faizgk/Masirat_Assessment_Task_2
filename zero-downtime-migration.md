1. Full Backup:
   Before touching production data, I would take a snapshot of collection so we can restore it instantly if something goes wrong.

2. Staging Test:
   Run the script in "Staging" environment to catch any edge cases or performance bottlenecks before they hit the production.

3. Backward Code Compatibility:
   To ensure the app doesn't crash while the data is mid-transition, the backend code can accept age as both a string and an integer and then convert into integer as we would want.(we may also revert this change after the we ensure that all the existing documents are updated to new format).

4. Final Verification and Cleanup:
   Once the script reports "Migration successful", Run a final check query to ensure no documents remain with age: string.

5. Idempotent Execution :
   The migration script is designed to be idempotent. script only targets documents that haven't been updated yet (i.e, still using $type: "string"). This allows the script to be stopped and restarted without risk, making it safe to run multiple times if needed without worrying the data might get corrupted.
