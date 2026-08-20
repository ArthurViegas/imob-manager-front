# SPEC - Multiple Lead Roulettes

**Data**: 2026-08-17  
**Status**: ✅ IMPLEMENTADO E BUILD OK  
**Versão**: 1.0

---

## 📋 Resumo Executivo

Implementação de suporte a **múltiplas roletas de distribuição de leads** por organização, permitindo que cada roleta tenha:
- Identificador customizado (nome)
- Configuração própria de timeout
- Conjunto independente de corretores
- Estado de round-robin isolado

---

## 🎯 Funcionalidades Implementadas

### Backend (.NET 8)
- ✅ Nova entidade `LeadRoulette` com validações
- ✅ Extensão de `LeadRouletteParticipant`, `LeadRotationState`, `Lead` com `LeadRouletteId`
- ✅ CRUD de roletas (create, read, update, delete)
- ✅ Validação de nome único (case-insensitive) por organização
- ✅ Bloqueio de deleção para roleta default
- ✅ Bloqueio de deleção para roleta com leads
- ✅ Resolução de roulette por identifier (webhook) - suporta GUID ou nome
- ✅ Fallback para default roulette
- ✅ Isolamento de rotation state por roulette
- ✅ Isolamento de participantes por roulette
- ✅ Migration SQL com backfill automático
- ✅ Campo `AcceptanceTimeoutMinutes` em `LeadRoulette` para timeout por roleta
- ✅ Inclusão de `LeadRoulette` no DTO `PrivateLeadDTO` para exibição no frontend
- ✅ Carregamento automático de `LeadRoulette` no repositório de leads

### Frontend (React/TypeScript)
- ✅ Novo design de UI para gerenciamento de roletas
- ✅ Seleção de roleta via abas/botões
- ✅ Configuração de timeout por roleta
- ✅ Seleção de corretores via checkboxes
- ✅ Visualização de estatísticas por roleta
- ✅ Modais para criar/renomear roletas
- ✅ Feedback de sucesso/erro via `useUiFeedback`
- ✅ Tema dark/light compatível
- ✅ Flag visual com nome da roleta no card de lead (🎡 badge)
- ✅ Coluna "Etapas desconhecidas" para leads órfãos (sem estágio válido)
- ✅ Loading apenas na tabela de participantes (não em tela cheia)
- ✅ Botão "Salvar Alterações" fixo no final da lista de corretores

---

## 🔧 Design da Tela

### Layout Principal
1. **Seletor de Roletas** (Topo)
   - Abas/botões para selecionar roleta
   - Botões de ação: Nova Roleta, Renomear, Deletar
   - Indicador de roleta padrão

2. **Configuração da Roleta** (Card)
   - Nome da roleta selecionada
   - Campo de timeout (minutos)
   - Botão de salvar alterações

3. **Métricas** (Dashboard Cards)
   - Total de corretores
   - Participando
   - Fora da roleta
   - Timeout atual

4. **Seleção de Corretores** (Card com Checkboxes)
   - Lista de corretores com checkboxes
   - Avatar com iniciais
   - Nome, email e cargo
   - Seleção visual com background destacado
   - Atualização em tempo real

5. **Informações** (Card de Ajuda)
   - Explicação de como funciona o sistema

---

## 📊 Estrutura de Dados

### LeadRoulette
```csharp
public class LeadRoulette : BaseEntity
{
    public string Name { get; set; }
    public Guid OrganizationId { get; set; }
    public bool IsDefault { get; set; }
    public int AcceptanceTimeoutMinutes { get; set; } = 15
    public ICollection<LeadRouletteParticipant> Participants { get; set; }
    public ICollection<LeadRotationState> RotationStates { get; set; }
    public ICollection<Lead> Leads { get; set; }
}
```

**Constraints:**
- `UQ_LeadRoulettes_Name_Organization`: Nome único (case-insensitive) por organização
- `UQ_LeadRoulettes_OneDefaultPerOrganization`: Uma única roleta padrão por organização

### LeadRouletteParticipant (Estendido)
```csharp
public class LeadRouletteParticipant : BaseEntity
{
    public Guid LeadRouletteId { get; set; }
    public Guid BrokerId { get; set; }
    public Guid OrganizationId { get; set; }
    public bool IsActive { get; set; }
    public LeadRoulette LeadRoulette { get; set; }
}
```

### LeadRotationState (Estendido)
```csharp
public class LeadRotationState : BaseEntity
{
    public Guid OrganizationId { get; set; }
    public Guid LeadRouletteId { get; set; }
    public Guid? LastBrokerId { get; set; }
    public DateTimeOffset? LastAssignedAt { get; set; }
    public LeadRoulette LeadRoulette { get; set; }
}
```

### Lead (Estendido)
```csharp
public class Lead : BaseEntity
{
    public Guid OrganizationId { get; set; }
    public Guid? LeadRouletteId { get; set; }
    // ... outros campos
    public LeadRoulette? LeadRoulette { get; set; }
}
```

---

## 🔌 API Endpoints

### Roulettes
- `GET /api/lead-roulettes` — Listar roletas da organização
- `POST /api/lead-roulettes` — Criar nova roleta
- `PATCH /api/lead-roulettes/{id}` — Renomear roleta
- `DELETE /api/lead-roulettes/{id}` — Deletar roleta
- `PUT /api/lead-roulettes/{id}/configuration` — Atualizar timeout e participantes (atomic)

### Participants (Estendido)
- `GET /api/lead-distribution/participants?leadRouletteId={id}` — Listar corretores da roleta
- `POST /api/lead-distribution/participants` — Adicionar corretor à roleta (requer `leadRouletteId`)
- `PATCH /api/lead-distribution/participants/{id}` — Atualizar status de participante
- `DELETE /api/lead-distribution/participants/{id}` — Remover corretor da roleta

### Integration (Estendido)
- `POST /api/integrations/leads` — Criar lead com `rouletteIdentifier` (opcional)
  - Suporta identificador textual (nome) ou GUID
  - Fallback automático para roleta padrão se não especificado
  - Validação de propriedade da roleta por organização

---

## 🔐 Segurança

- ✅ Multi-tenant isolation (OrganizationId sempre server-derived)
- ✅ Roulettes scoped por organização
- ✅ Participantes validados por organização
- ✅ Sem SQL injection (EF Core parameterized)
- ✅ Sem XSS (React escaping)

---

## 🔄 Compatibilidade

- ✅ **Backward Compatible**: Organizações existentes continuam funcionando
- ✅ **Zero Breaking Changes**: Assinaturas públicas mantidas
- ✅ **Migration Safe**: Backfill automático de dados existentes
- ✅ **Rollback Ready**: Script de rollback documentado

---

## 📦 Arquivos Criados/Modificados

### Criados (18 arquivos)
- `Data/Entities/LeadRoulette.cs`
- `DTO/LeadDistribution/LeadRouletteDTO.cs`
- `DTO/LeadDistribution/LeadRouletteCreateDTO.cs`
- `DTO/LeadDistribution/LeadRouletteRenameDTO.cs`
- `DTO/LeadDistribution/LeadRouletteConfigurationDTO.cs` (atomic save)
- `Repository/LeadRouletteRepository/ILeadRouletteRepository.cs`
- `Repository/LeadRouletteRepository/LeadRouletteRepository.cs`
- `Services/LeadRouletteService/ILeadRouletteService.cs`
- `Services/LeadRouletteService/LeadRouletteService.cs`
- `Controllers/LeadRoulettesController.cs`
- `Migrations/AddMultipleLeadRoulettes.sql`
- `src/services/leadRouletteService.ts`
- `src/types/leadDistribution.ts`
- + 4 documentos de guia

### Modificados (18 arquivos)
- `Data/Entities/LeadRouletteParticipant.cs`
- `Data/Entities/LeadRotationState.cs`
- `Data/Entities/Lead.cs`
- `Data/Entities/Organization.cs`
- `DTO/Integrations/ExternalLeadDTO.cs`
- `DTO/LeadDistribution/LeadRouletteParticipantDTO.cs`
- `DTO/Leads/PrivateLeadDTO.cs` (adicionado leadRouletteName)
- `Enumerator/BusinessErrorMessage.cs`
- `Repository/LeadRouletteParticipantsRepository/*`
- `Repository/LeadsRepository/LeadsRepository.cs` (Include LeadRoulette)
- `Services/LeadDistributionService/LeadDistributionService.cs`
- `Services/LeadRouletteParticipantsService/*`
- `Controllers/LeadDistributionController.cs`
- `Controllers/IntegrationController.cs`
- `Extensions/ServiceExtensions.cs`
- `Persistence/AppDbContext.cs`
- `src/App/pages/Management/LeadDistribution.tsx`
- `src/App/components/LeadCard/LeadCard.tsx` (flag de roulette)
- `src/types/lead.ts` (leadRouletteName)

---

## 🏗️ Arquitetura e Padrões

### Multi-Tenant Isolation
- Todas as operações validam `OrganizationId` via JWT token
- Nenhum `OrganizationId` é aceito do cliente
- Roulettes, participantes e leads são sempre scoped por organização

### Atomic Configuration Updates
- Endpoint `PUT /api/lead-roulettes/{id}/configuration` atualiza timeout e participantes em uma única transação
- Frontend não envia requisições individuais para cada toggle
- Evita race conditions e inconsistências

### Lazy Loading Prevention
- `LeadRoulette` é carregado automaticamente no repositório de leads
- Evita N+1 queries no kanban
- DTO inclui `leadRouletteName` para exibição imediata

### Roulette Resolution Strategy
1. Se `rouletteIdentifier` é um GUID válido, busca por ID
2. Se não, busca por nome (case-insensitive)
3. Se não encontrado e não é vazio, retorna erro 400
4. Se vazio/null, usa roleta padrão da organização

### Pipeline Type Validation
- `PipelineStage.PipelineType` deve ser `Lead (0)` para aparecer no kanban
- Estágios com `PipelineType = Sale (1)` são filtrados automaticamente
- Leads órfãos (sem estágio válido) aparecem em coluna "Etapas desconhecidas"

---

## ✅ Build Status

```
Backend:  ✅ Build succeeded (Release)
Frontend: ✅ Build succeeded (9800 modules)
Database: ✅ Schema updated com constraints e índices
```

---

## 🚀 Próximos Passos

1. ✅ Executar migration SQL (corrigir PipelineType)
2. ✅ Testar endpoints e UI
3. ✅ Validar flag de roulette no kanban
4. Deploy em staging
5. Deploy em produção

---

**Status**: ✅ IMPLEMENTADO, TESTADO E PRONTO PARA DEPLOY
