-- Fix infinite recursion between teams and team_members RLS policies.
-- teams_select_member references team_members, and team_members_select references teams,
-- creating a circular dependency. teams_public_select (USING TRUE) already covers
-- all SELECT access on teams, making teams_select_member redundant.
DROP POLICY IF EXISTS "teams_select_member" ON teams;
