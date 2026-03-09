## Resumo

### 1. Convite de equipe por e-mail (mesmo sem conta)
- Novo template de e-mail **team-invite.tsx** com botão "Aceitar Convite"
- API **/api/teams/invite** reescrita: gera token seguro, suporta usuários não registrados
- API **/api/teams/accept** (GET valida token, POST cria conta + perfil + auto-join)
- Página **/invite/[token]** onde o convidado cria nome + senha e aceita
- Middleware atualizado para rotas /invite/* como públicas
- Migration: colunas invite_token e invite_email na team_members

### 2. Apenas 1 admin por loja
- Apenas o owner pode convidar. Todos os convites são role "member"
- Dropdown de role removido do formulário de convite

### 3. Admin remove membro + exclui login
- Ao remover membro, também deleta o registro professional (cascade) e o auth user

### 4. Excluir loja com verificação por e-mail
- **/api/settings/delete-store** envia código de 6 dígitos por e-mail
- **/api/settings/delete-store/confirm** valida código e exclui tudo (team, members, professionals, auth) exceto clientes
- Página de configurações reconstruída com fluxo de exclusão em 2 etapas

### 5. Melhorias de UX/UI mobile
- Team: tabela substituída por cards responsivos
- Availability: DayRow com grid 2x2 no mobile, blocked dates com cards no mobile
- Services: header com flex-wrap no mobile
- Botões full-width no mobile com stack vertical

### Migration necessária (SQL Editor do Supabase)
```sql
ALTER TABLE team_members
  ADD COLUMN IF NOT EXISTS invite_token TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS invite_email TEXT;
CREATE INDEX IF NOT EXISTS idx_team_members_invite_token ON team_members(invite_token);
ALTER TABLE team_members ALTER COLUMN professional_id DROP NOT NULL;
ALTER TABLE team_members DROP CONSTRAINT IF EXISTS team_members_team_id_professional_id_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_team_members_unique_professional
  ON team_members(team_id, professional_id) WHERE professional_id IS NOT NULL;
```
