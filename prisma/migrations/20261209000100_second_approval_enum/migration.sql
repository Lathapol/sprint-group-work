-- Add the enum value separately so PostgreSQL commits it before any
-- subsequent migration uses it in a constraint or query.
ALTER TYPE "RequestState" ADD VALUE 'AWAITING_SECOND_APPROVAL';
