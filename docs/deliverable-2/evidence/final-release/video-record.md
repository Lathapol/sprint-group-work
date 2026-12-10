# Final demonstration video - timestamp index

**Recording status:** The team reports that recording is complete and the timestamps were added to the YouTube description.
**Platform:** YouTube.
**Title:** final software video.
**URL:** [Watch the final software video](https://youtu.be/roS-MJ-ALBA)
**Runtime:** 3 minutes 58 seconds (238 seconds), within the strict Part E maximum of 4 minutes.
**Visibility:** Unlisted. An unauthenticated watch-page request returned HTTP 200 and YouTube oEmbed returned the title, so link access works without the owner’s account.
**Two-reviewer flow:** The user confirms that the recording shows both reviewers completing the THB 50,000 request workflow.
**Team presence:** Lathapol confirmed on 10 December 2026 that both students appear together in the published video.

## Timestamp index

Times are approximate navigation points checked against the published video and used as YouTube description chapters.

- [00:00 — Local app sign-in page](https://youtu.be/roS-MJ-ALBA?t=0)
- [00:32 — Requester enters a THB 50,000 purchase request](https://youtu.be/roS-MJ-ALBA?t=32)
- [01:03 — Reviewer 1 opens the pending request and claims it](https://youtu.be/roS-MJ-ALBA?t=63)
- [01:35 — Review list shows the request status](https://youtu.be/roS-MJ-ALBA?t=95)
- [02:05 — Rejection reason validation appears for another request](https://youtu.be/roS-MJ-ALBA?t=125)
- [02:46 — Requester 2’s own request list](https://youtu.be/roS-MJ-ALBA?t=166)
- [03:35 — Reviewer 2 sign-in](https://youtu.be/roS-MJ-ALBA?t=215)
- [03:50 — Google Cloud Run revision history](https://youtu.be/roS-MJ-ALBA?t=230)

## Evidence scope

- The user confirms the video includes the distinct second-reviewer step for the THB 50,000 request. The initial frame sampling did not capture that whole sequence; this record follows the user's full-video confirmation.
- Lathapol confirms that both students appear together in the full recording. The sampled frames in this review did not independently capture that co-presence.
- Sampled app frames show `localhost:3000`; the ending shows Cloud Run revision `approvals-r48479885134-1` with 100% traffic. The video evidence does not visibly show `/api/version` or the assessed commit SHA.
- Requester 2’s empty list is a UI view; the sampled frames do not show a direct-link/API authorization denial. The report includes separate access-control evidence.
- The video link is unlisted and accessible without signing in; the instructor can use the same link unless course network policy blocks YouTube.

