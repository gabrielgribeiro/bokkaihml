-- ============================================================================
-- Migration: Team invite tokens for email-based invitations
-- ============================================================================

-- Add invite_token and invite_email to team_members
ALTER TABLE team_members
  ADD COLUMN IF NOT EXISTS invite_token TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS invite_email TEXT;

CREATE INDEX IF NOT EXISTS idx_team_members_invite_token ON team_members(invite_token);

-- Allow professional_id to be NULL for pending invites (user doesn't exist yet)
ALTER TABLE team_members ALTER COLUMN professional_id DROP NOT NULL;

-- Replace UNIQUE(team_id, professional_id) with a partial unique index
-- that only applies when professional_id is NOT NULL
ALTER TABLE team_members DROP CONSTRAINT IF EXISTS team_members_team_id_professional_id_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_team_members_unique_professional
  ON team_members(team_id, professional_id) WHERE professional_id IS NOT NULL;
