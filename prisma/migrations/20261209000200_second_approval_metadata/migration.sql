ALTER TABLE "Request"
  ADD COLUMN "firstApprovedAt" TIMESTAMP(3),
  ADD COLUMN "secondReviewerId" INTEGER;

ALTER TABLE "Request"
  ADD CONSTRAINT "Request_secondReviewerId_fkey"
  FOREIGN KEY ("secondReviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "Request_secondReviewerId_idx" ON "Request"("secondReviewerId");

-- Legacy terminal rows are preserved; metadata becomes mandatory only on new transitions.
ALTER TABLE "Request" ADD CONSTRAINT "request_second_approval_metadata"
  CHECK (
    ("firstApprovedAt" IS NULL OR ("state" IN ('AWAITING_SECOND_APPROVAL', 'APPROVED', 'REJECTED') AND "amount" >= 50000.00))
    AND
    ("state" <> 'AWAITING_SECOND_APPROVAL' OR ("firstApprovedAt" IS NOT NULL AND "amount" >= 50000.00 AND "decidedAt" IS NULL AND "secondReviewerId" IS NULL))
    AND
    ("secondReviewerId" IS NULL OR ("firstApprovedAt" IS NOT NULL AND "amount" >= 50000.00 AND "state" IN ('APPROVED', 'REJECTED') AND "secondReviewerId" <> "reviewerId" AND "secondReviewerId" <> "requesterId"))
  );
