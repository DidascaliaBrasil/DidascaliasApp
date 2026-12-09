<template>
  <div class="fac-home">
    <!-- 1. HEADER BENTO COMPACTO -->
    <header :class="['bento-header', { 'plus-header': userData?.FacilitadorPlus }]">
      <div class="bento-header-left">
        <div
          :class="['fac-avatar-glass notranslate', { 'plus-avatar': userData?.FacilitadorPlus }]"
          translate="no"
          aria-hidden="true"
        >
          {{ initials }}
        </div>
        <div class="header-titles">
          <div class="header-badge-row">
            <span :class="['role-badge-glass', { 'badge-plus': userData?.FacilitadorPlus }]">
              <span class="pulse-dot"></span>
              <span>{{ userData?.FacilitadorPlus ? 'Facilitador Plus VIP' : 'Facilitador' }}</span>
            </span>
            <span v-if="nomeInstituicao" class="inst-pill-glass notranslate" translate="no">
              🏛️ {{ nomeInstituicao }}
            </span>
            <span
              v-if="ultimaAtualizacaoTexto"
              class="sync-status-pill"
              :class="{ 'is-syncing': refreshing }"
              title="Sincronização em tempo real para salas VR e cache local de turmas"
            >
              <span class="sync-dot"></span>
              <span>{{ refreshing ? 'Sincronizando...' : `Atualizado às ${ultimaAtualizacaoTexto}` }}</span>
            </span>
          </div>

          <h1 class="fac-welcome-title">
            Olá,
            <span
              :class="['highlight-gradient notranslate', { 'plus-gradient': userData?.FacilitadorPlus }]"
              translate="no"
            >
              {{ userData.nome || 'Facilitador' }}
            </span>
          </h1>
          <p class="fac-welcome-sub">
            Gerencie suas salas VR, acompanhe sessões ao vivo e organize turmas com preservação de dados.
          </p>
        </div>
      </div>

      <div class="bento-header-actions">
        <button
          type="button"
          class="btn-refresh-glass"
          :class="{ 'is-spinning': refreshing }"
          :disabled="refreshing"
          @click="forcarAtualizacao"
          title="Atualizar dados da instituição e grupos"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          <span>Atualizar</span>
        </button>

        <router-link
          to="/meus-grupos-facilitador"
          class="btn-secondary-glass"
          title="Criar uma nova turma de estudo"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <line x1="20" y1="8" x2="20" y2="14"></line>
            <line x1="23" y1="11" x2="17" y2="11"></line>
          </svg>
          <span>Novo Grupo</span>
        </router-link>

        <router-link
          to="/resultados-facilitador"
          class="btn-outline-glass"
          title="Analisar métricas e sessões realizadas"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
          </svg>
          <span>Resultados</span>
        </router-link>

        <router-link
          to="/criar-sala"
          class="btn-primary-gradient"
          title="Criar e configurar uma nova sala VR"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Nova Sala VR</span>
        </router-link>
      </div>
    </header>

    <!-- 2. BENTO GRID DE 4 KPIs INTERATIVOS -->
    <section class="kpi-bento-grid" aria-label="Indicadores do facilitador">
      <!-- KPI 1: Minhas Salas VR -->
      <button
        type="button"
        class="kpi-bento-card"
        :class="{ 'is-focused': abaAtiva === 'salas' && filtroSala === 'todas' }"
        style="--stagger-idx: 0"
        @click="focarSalas('todas')"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Minhas Salas VR</span>
          <span class="kpi-icon-box blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-4.5l-2-2.5a2 2 0 0 0-3 0L8.5 17H4a2 2 0 0 1-2-2V8z"></path>
              <circle cx="7.5" cy="11.5" r="1.5"></circle>
              <circle cx="16.5" cy="11.5" r="1.5"></circle>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ minhasSalas.length }}</span>
          <span v-if="salasAtivasList.length > 0" class="kpi-live-pill">
            <span class="live-dot"></span>
            {{ salasAtivasList.length }} ao vivo
          </span>
        </div>
        <p class="kpi-sub">
          <template v-if="minhasSalas.length > 0">
            {{ totalSalasComOculos }} com óculos &middot; {{ totalSalasSemOculos }} sem óculos
          </template>
          <template v-else>
            Nenhuma sala configurada ainda
          </template>
        </p>
      </button>

      <!-- KPI 2: Meus Grupos -->
      <button
        type="button"
        class="kpi-bento-card"
        :class="{ 'is-focused': abaAtiva === 'grupos' }"
        style="--stagger-idx: 1"
        @click="ativarAba('grupos')"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Meus Grupos</span>
          <span class="kpi-icon-box emerald">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ meusGrupos.length }}</span>
        </div>
        <p class="kpi-sub">
          {{ totalParticipantesUnicos }} {{ pluralizar(totalParticipantesUnicos, 'participante único', 'participantes únicos') }} em turmas ativas
        </p>
      </button>

      <!-- KPI 3: Sessões Realizadas -->
      <router-link
        to="/resultados-facilitador"
        class="kpi-bento-card"
        style="--stagger-idx: 2"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Sessões Realizadas</span>
          <span class="kpi-icon-box purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ totalSessoesRealizadas }}</span>
        </div>
        <p class="kpi-sub kpi-link-sub">
          <span>Abrir relatórios e análises</span>
          <span class="arrow-slide" aria-hidden="true">&rarr;</span>
        </p>
      </router-link>

      <!-- KPI 4: Prontidão de Hardware -->
      <button
        type="button"
        class="kpi-bento-card"
        :class="{ 'is-focused': abaAtiva === 'salas' && (filtroSala === 'sem_oculos' || filtroSala === 'com_oculos') }"
        style="--stagger-idx: 3"
        @click="focarProntidaoHardware"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Prontidão de Hardware</span>
          <span class="kpi-icon-box amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="7" width="20" height="10" rx="3"></rect>
              <path d="M10 17l2-3 2 3"></path>
              <circle cx="7.5" cy="12" r="1.3"></circle>
              <circle cx="16.5" cy="12" r="1.3"></circle>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ totalSalasComOculos }}<span class="kpi-fraction">/{{ minhasSalas.length }}</span></span>
          <span class="kpi-pct-pill">{{ percentualProntasHardware }}%</span>
        </div>
        <div class="kpi-progress-track" aria-hidden="true">
          <div class="kpi-progress-fill" :style="{ width: `${percentualProntasHardware}%` }"></div>
        </div>
        <p class="kpi-sub">
          <template v-if="minhasSalas.length === 0">
            Crie uma sala para vincular óculos VR
          </template>
          <template v-else-if="totalSalasSemOculos > 0">
            {{ totalSalasSemOculos }} {{ pluralizar(totalSalasSemOculos, 'sala sem óculos', 'salas sem óculos') }} &middot; Filtrar
          </template>
          <template v-else>
            Todas as salas prontas para VR
          </template>
        </p>
      </button>
    </section>

    <!-- 3. FAIXA CONDICIONAL DE SESSÕES AO VIVO AGORA -->
    <Transition name="live-banner">
      <section v-if="salasAtivasList.length > 0" class="live-sessions-banner" aria-label="Salas ativas no momento">
        <div class="live-banner-left">
          <span class="sonar-beacon" aria-hidden="true"></span>
          <span class="live-banner-title">Ao vivo agora:</span>
        </div>
        <div class="live-pills-track">
          <button
            v-for="sala in salasAtivasList"
            :key="sala.id"
            type="button"
            class="live-room-pill notranslate"
            translate="no"
            @click="abrirDetalhesSala(sala)"
          >
            <span class="live-pill-dot"></span>
            <span class="live-pill-name">{{ sala.roomName || 'Sala VR' }}</span>
            <span v-if="sala.activeHeadsetId" class="live-pill-headset">
              &middot; {{ getHeadsetNome(sala) }}
            </span>
            <span class="live-pill-arrow" aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </section>
    </Transition>

    <!-- 4. WORKSPACE UNIFICADO (ABAS DESLIZANTES + BUSCA + FILTROS + PAGINAÇÃO) -->
    <section class="workspace-glass-panel">
      <!-- Barra Superior: Segmented Control + Busca -->
      <div class="workspace-topbar">
        <div class="segmented-tabs" role="tablist" aria-label="Navegação do facilitador">
          <span
            class="segmented-slider"
            :class="{ 'is-right': abaAtiva === 'grupos' }"
            aria-hidden="true"
          ></span>
          <button
            type="button"
            role="tab"
            :aria-selected="abaAtiva === 'salas'"
            class="segmented-tab-btn"
            :class="{ active: abaAtiva === 'salas' }"
            @click="ativarAba('salas')"
          >
            <span>Minhas Salas VR</span>
            <span class="tab-count-pill">{{ minhasSalas.length }}</span>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="abaAtiva === 'grupos'"
            class="segmented-tab-btn"
            :class="{ active: abaAtiva === 'grupos' }"
            @click="ativarAba('grupos')"
          >
            <span>Meus Grupos</span>
            <span class="tab-count-pill">{{ meusGrupos.length }}</span>
          </button>
        </div>

        <div class="workspace-search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-svg">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            v-if="abaAtiva === 'salas'"
            v-model="buscaSalas"
            type="text"
            class="workspace-search-input"
            placeholder="Buscar sala, turma ou óculos..."
            aria-label="Pesquisar salas VR"
          />
          <input
            v-else
            v-model="buscaGrupos"
            type="text"
            class="workspace-search-input"
            placeholder="Buscar grupo ou participante..."
            aria-label="Pesquisar grupos"
          />
          <button
            v-if="(abaAtiva === 'salas' && buscaSalas) || (abaAtiva === 'grupos' && buscaGrupos)"
            type="button"
            class="btn-clear-search"
            @click="limparBuscaAtual"
            aria-label="Limpar busca"
          >
            &times;
          </button>
        </div>
      </div>

      <!-- Sub-barra Contextual de Filtros e Layout -->
      <div class="workspace-subbar">
        <template v-if="abaAtiva === 'salas'">
          <div class="chips-filter-group">
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'todas' }]"
              @click="filtroSala = 'todas'"
            >
              Todas <span class="chip-num">{{ minhasSalas.length }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'ativas' }]"
              @click="filtroSala = 'ativas'"
            >
              Ao Vivo <span class="chip-num">{{ salasAtivasList.length }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'com_oculos' }]"
              @click="filtroSala = 'com_oculos'"
            >
              Com Óculos <span class="chip-num">{{ totalSalasComOculos }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'sem_oculos' }]"
              @click="filtroSala = 'sem_oculos'"
            >
              Sem Óculos <span class="chip-num">{{ totalSalasSemOculos }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'inclusao' }]"
              @click="filtroSala = 'inclusao'"
            >
              TEA / TDAH <span class="chip-num">{{ totalSalasInclusao }}</span>
            </button>
          </div>

          <div class="subbar-right-tools">
            <span class="workspace-hint">Clique em uma sala para abrir o console</span>
            <div class="view-toggle-group" role="group" aria-label="Modo de visualização">
              <button
                type="button"
                class="view-toggle-btn"
                :class="{ active: modoVisualizacaoSalas === 'grid' }"
                @click="modoVisualizacaoSalas = 'grid'"
                title="Grade compacta"
                aria-label="Grade compacta"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                </svg>
              </button>
              <button
                type="button"
                class="view-toggle-btn"
                :class="{ active: modoVisualizacaoSalas === 'lista' }"
                @click="modoVisualizacaoSalas = 'lista'"
                title="Lista compacta"
                aria-label="Lista compacta"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="8" y1="6" x2="21" y2="6"></line>
                  <line x1="8" y1="12" x2="21" y2="12"></line>
                  <line x1="8" y1="18" x2="21" y2="18"></line>
                  <circle cx="4" cy="6" r="1"></circle>
                  <circle cx="4" cy="12" r="1"></circle>
                  <circle cx="4" cy="18" r="1"></circle>
                </svg>
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <span class="workspace-hint">
            Clique em um grupo para renomear, editar participantes ou encerrar mantendo os dados VR intactos.
          </span>
          <router-link to="/meus-grupos-facilitador" class="btn-subbar-cta">
            + Criar Grupo
          </router-link>
        </template>
      </div>

      <!-- SKELETON SHIMMER -->
      <div v-if="(abaAtiva === 'salas' && loadingSalas) || (abaAtiva === 'grupos' && loadingGrupos)" class="workspace-skeleton">
        <div class="compact-cards-grid">
          <div v-for="n in 6" :key="n" class="skeleton-card shimmer"></div>
        </div>
      </div>

      <!-- CONTEÚDO DAS ABAS -->
      <Transition v-else name="workspace-tab" mode="out-in">
        <!-- ABA 1: MINHAS SALAS VR -->
        <div v-if="abaAtiva === 'salas'" key="tab-salas" class="workspace-body">
          <div v-if="salasPaginadas.length === 0" class="empty-workspace-glass">
            <div class="empty-icon-circle">🥽</div>
            <h4>{{ minhasSalas.length === 0 ? 'Nenhuma sala VR configurada' : 'Nenhuma sala encontrada' }}</h4>
            <p v-if="buscaSalas || filtroSala !== 'todas'">
              Ajuste a busca ou remova o filtro ativo para visualizar outras salas.
            </p>
            <p v-else>
              Crie um ambiente virtual para que os alunos possam participar usando o headset VR.
            </p>
            <div class="empty-actions-row">
              <button
                v-if="buscaSalas || filtroSala !== 'todas'"
                type="button"
                class="btn-empty-secondary"
                @click="limparFiltrosSalas"
              >
                Limpar filtros
              </button>
              <router-link to="/criar-sala" class="btn-empty-primary">
                + Nova Sala VR
              </router-link>
            </div>
          </div>

          <!-- Modo Grade Compacta -->
          <div v-else-if="modoVisualizacaoSalas === 'grid'" class="compact-cards-grid">
            <article
              v-for="sala in salasPaginadas"
              :key="sala.id"
              class="compact-room-card"
              :class="{ 'is-live-card': isSalaAtiva(sala) }"
              tabindex="0"
              @click="abrirDetalhesSala(sala)"
              @keydown.enter="abrirDetalhesSala(sala)"
            >
              <div class="room-card-head">
                <span :class="['status-pill', isSalaAtiva(sala) ? 'is-active' : 'is-idle']">
                  <span class="status-dot"></span>
                  {{ isSalaAtiva(sala) ? 'Ao Vivo' : 'Inativa' }}
                </span>

                <div class="room-head-right">
                  <span class="target-pill notranslate" translate="no" :title="getTargetNome(sala)">
                    {{ sala.targetType === 'grupo' ? `👥 ${getTargetNome(sala)}` : '👤 Individual' }}
                  </span>
                  <button
                    type="button"
                    class="btn-delete-room-icon"
                    :class="{ 'is-locked': isSalaAtiva(sala) }"
                    :disabled="excluindoSala"
                    :title="isSalaAtiva(sala) ? 'Sala ao vivo: clique para ver o aviso de proteção' : 'Excluir Sala VR'"
                    :aria-label="isSalaAtiva(sala) ? 'Sala ao vivo: exclusão bloqueada' : 'Excluir Sala VR'"
                    @click.stop="confirmarExclusaoSala(sala)"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <h4 class="compact-room-title notranslate" translate="no" :title="sala.roomName">
                {{ sala.roomName || 'Sala sem nome' }}
              </h4>

              <div class="compact-chips-row">
                <span class="mini-chip">Mesas: {{ sala.numDesks || 0 }}</span>
                <span class="mini-chip">Alunos: {{ getTotalAlunosSala(sala) }}</span>
                <span v-if="Number(sala.numTEA || 0) > 0" class="mini-chip chip-tea">🧩 {{ sala.numTEA }} TEA</span>
                <span v-if="Number(sala.numADHD || 0) > 0" class="mini-chip chip-tdah">⚡ {{ sala.numADHD }} TDAH</span>
                <span v-if="getSessoesCountSala(sala) > 0" class="mini-chip chip-sessoes">
                  {{ getSessoesCountSala(sala) }} {{ pluralizar(getSessoesCountSala(sala), 'sessão', 'sessões') }}
                </span>
              </div>

              <div class="room-card-foot">
                <span v-if="sala.activeHeadsetId" class="headset-tag connected notranslate" translate="no" :title="getHeadsetNome(sala)">
                  🥽 {{ getHeadsetNome(sala) }}
                </span>
                <span v-else class="headset-tag pending">
                  ⚠️ Sem Óculos
                </span>
                <span class="room-go-link">
                  <span>Abrir Console</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>
            </article>
          </div>

          <!-- Modo Lista Compacta -->
          <div v-else class="compact-rooms-list">
            <div
              v-for="sala in salasPaginadas"
              :key="sala.id"
              class="compact-room-row"
              :class="{ 'is-live-row': isSalaAtiva(sala) }"
              tabindex="0"
              @click="abrirDetalhesSala(sala)"
              @keydown.enter="abrirDetalhesSala(sala)"
            >
              <div class="row-main-info">
                <span :class="['row-status-dot', isSalaAtiva(sala) ? 'is-active' : 'is-idle']" :title="isSalaAtiva(sala) ? 'Ao Vivo' : 'Inativa'"></span>
                <div class="row-title-stack">
                  <span class="row-room-name notranslate" translate="no">{{ sala.roomName || 'Sala sem nome' }}</span>
                  <span class="row-room-meta">
                    {{ sala.numDesks || 0 }} mesas &middot; {{ getTotalAlunosSala(sala) }} alunos &middot;
                    <span class="notranslate" translate="no">{{ getTargetNome(sala) }}</span>
                  </span>
                </div>
              </div>

              <div class="row-badges-col">
                <span v-if="Number(sala.numTEA || 0) > 0" class="mini-chip chip-tea">TEA {{ sala.numTEA }}</span>
                <span v-if="Number(sala.numADHD || 0) > 0" class="mini-chip chip-tdah">TDAH {{ sala.numADHD }}</span>
                <span v-if="getSessoesCountSala(sala) > 0" class="mini-chip chip-sessoes">{{ getSessoesCountSala(sala) }} sess.</span>
              </div>

              <div class="row-right-col">
                <span v-if="sala.activeHeadsetId" class="headset-tag connected notranslate" translate="no">
                  🥽 {{ getHeadsetNome(sala) }}
                </span>
                <span v-else class="headset-tag pending">Sem Óculos</span>
                <button
                  type="button"
                  class="btn-delete-room-icon"
                  :class="{ 'is-locked': isSalaAtiva(sala) }"
                  :disabled="excluindoSala"
                  :title="isSalaAtiva(sala) ? 'Sala ao vivo: exclusão bloqueada' : 'Excluir Sala VR'"
                  @click.stop="confirmarExclusaoSala(sala)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
                <span class="room-go-arrow" aria-hidden="true">&rarr;</span>
              </div>
            </div>
          </div>

          <!-- Paginação Salas -->
          <div v-if="totalPaginasSalas > 1" class="pagination-bar">
            <span class="pagination-info">
              Página {{ paginaSalas }} de {{ totalPaginasSalas }} ({{ salasFiltradas.length }} {{ pluralizar(salasFiltradas.length, 'sala', 'salas') }})
            </span>
            <div class="pagination-controls">
              <button
                type="button"
                class="page-btn"
                :disabled="paginaSalas <= 1"
                @click="paginaSalas--"
              >
                &larr; Anterior
              </button>
              <button
                type="button"
                class="page-btn"
                :disabled="paginaSalas >= totalPaginasSalas"
                @click="paginaSalas++"
              >
                Próxima &rarr;
              </button>
            </div>
          </div>
        </div>

        <!-- ABA 2: MEUS GRUPOS -->
        <div v-else key="tab-grupos" class="workspace-body">
          <div v-if="gruposPaginados.length === 0" class="empty-workspace-glass">
            <div class="empty-icon-circle">👥</div>
            <h4>{{ meusGrupos.length === 0 ? 'Você ainda não criou nenhum grupo' : 'Nenhum grupo encontrado' }}</h4>
            <p v-if="buscaGrupos">
              Nenhum grupo ou participante corresponde a "{{ buscaGrupos }}".
            </p>
            <p v-else>
              Crie um grupo para vincular professores ou alunos da instituição às suas salas VR.
            </p>
            <div class="empty-actions-row">
              <button v-if="buscaGrupos" type="button" class="btn-empty-secondary" @click="buscaGrupos = ''">
                Limpar busca
              </button>
              <router-link to="/meus-grupos-facilitador" class="btn-empty-primary">
                + Criar Grupo
              </router-link>
            </div>
          </div>

          <div v-else class="compact-cards-grid">
            <article
              v-for="grupo in gruposPaginados"
              :key="grupo.id"
              class="compact-group-card"
              tabindex="0"
              @click="abrirDetalhes(grupo)"
              @keydown.enter="abrirDetalhes(grupo)"
            >
              <div class="group-card-head">
                <span class="group-active-pill">
                  <span class="group-dot"></span>
                  Ativo
                </span>
                <div class="group-head-badges">
                  <span v-if="getSalasCountGrupo(grupo.id) > 0" class="mini-chip chip-vr-count">
                    🥽 {{ getSalasCountGrupo(grupo.id) }} {{ pluralizar(getSalasCountGrupo(grupo.id), 'sala', 'salas') }}
                  </span>
                  <span class="member-count-pill">
                    {{ grupo.participantes?.length || 0 }} {{ pluralizar(grupo.participantes?.length || 0, 'membro', 'membros') }}
                  </span>
                </div>
              </div>

              <h4 class="compact-group-title notranslate" translate="no" :title="grupo.nome">
                {{ grupo.nome || 'Grupo sem nome' }}
              </h4>
              <p class="group-date-sub">
                Criado em {{ formatDataCurta(grupo.criadoEm) }}
              </p>

              <div class="group-card-foot">
                <div class="avatar-stack" aria-hidden="true">
                  <span
                    v-for="part in (grupo.participantes || []).slice(0, 4)"
                    :key="part.id"
                    class="stack-avatar notranslate"
                    translate="no"
                    :title="part.nome"
                  >
                    {{ getInitial(part.nome) }}
                  </span>
                  <span v-if="(grupo.participantes || []).length > 4" class="stack-more">
                    +{{ grupo.participantes.length - 4 }}
                  </span>
                  <span v-if="!grupo.participantes || grupo.participantes.length === 0" class="stack-empty">
                    Sem participantes
                  </span>
                </div>
                <span class="room-go-link">
                  <span>Gerenciar</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>
            </article>
          </div>

          <!-- Paginação Grupos -->
          <div v-if="totalPaginasGrupos > 1" class="pagination-bar">
            <span class="pagination-info">
              Página {{ paginaGrupos }} de {{ totalPaginasGrupos }} ({{ gruposFiltrados.length }} {{ pluralizar(gruposFiltrados.length, 'grupo', 'grupos') }})
            </span>
            <div class="pagination-controls">
              <button
                type="button"
                class="page-btn"
                :disabled="paginaGrupos <= 1"
                @click="paginaGrupos--"
              >
                &larr; Anterior
              </button>
              <button
                type="button"
                class="page-btn"
                :disabled="paginaGrupos >= totalPaginasGrupos"
                @click="paginaGrupos++"
              >
                Próxima &rarr;
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </section>

    <!-- 5. SIDE PANEL APPLE GLASS DE GESTÃO DO GRUPO -->
    <Teleport to="body">
      <Transition name="glass-slide">
        <div v-if="grupoSelecionado" class="side-panel-overlay" @click.self="fecharDetalhes">
          <div class="side-panel-glass" role="dialog" aria-modal="true" aria-label="Gerenciar grupo">
            <!-- Header do Painel -->
            <div class="panel-header-glass">
              <div class="header-left">
                <span class="panel-kicker">GERENCIAR TURMA</span>

                <!-- Edição inline de nome -->
                <div v-if="editandoNome" class="edit-name-group">
                  <input
                    v-model="novoNomeGrupo"
                    type="text"
                    class="input-edit-name"
                    placeholder="Nome do grupo"
                    maxlength="80"
                    @keyup.enter="salvarNomeGrupo"
                    @keyup.esc="cancelarEdicaoNome"
                  />
                  <div class="name-actions">
                    <button type="button" class="btn-name-save" @click="salvarNomeGrupo" :disabled="loadingAction || !novoNomeGrupo.trim()" title="Salvar nome">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </button>
                    <button type="button" class="btn-name-cancel" @click="cancelarEdicaoNome" :disabled="loadingAction" title="Cancelar">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                </div>

                <div v-else class="title-with-edit">
                  <h2 class="panel-title-text notranslate" translate="no">{{ grupoSelecionado.nome }}</h2>
                  <button type="button" class="btn-icon-rename" title="Renomear grupo" @click="iniciarEdicaoNome">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                </div>

                <p class="data-badge">Criado em: {{ formatarData(grupoSelecionado.criadoEm) }}</p>
              </div>

              <button type="button" class="btn-close-drawer" @click="fecharDetalhes" aria-label="Fechar painel">&times;</button>
            </div>

            <!-- Corpo do Painel -->
            <div class="panel-body-glass">
              <!-- Banner de Preservação Científica -->
              <div class="integrity-shield-banner">
                <span class="shield-icon" aria-hidden="true">🛡️</span>
                <p>
                  <strong>Dados preservados:</strong> sessões e resultados VR já realizados nunca são apagados ao remover participantes ou encerrar a turma.
                </p>
              </div>

              <div class="members-header-row">
                <div class="members-title-group">
                  <h4 class="members-title">Participantes Atuais</h4>
                  <span class="count-badge">{{ grupoSelecionado.participantes?.length || 0 }}</span>
                </div>
                <button type="button" class="btn-toggle-add" @click="toggleAddMember" :disabled="loadingAction">
                  {{ adicionandoMembros ? 'Fechar Busca' : '+ Adicionar Membros' }}
                </button>
              </div>

              <!-- Seção de Adicionar Membros -->
              <Transition name="expand">
                <div v-if="adicionandoMembros" class="add-members-glass-box">
                  <div class="search-input-wrapper">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                      v-model="searchQuery"
                      type="text"
                      class="glass-search-input"
                      placeholder="Pesquisar por nome ou e-mail..."
                    />
                  </div>

                  <div v-if="loadingMembros" class="sub-loading-glass">
                    <div class="mini-spinner"></div>
                    <span>Buscando membros disponíveis...</span>
                  </div>

                  <div v-else class="available-members-scroll">
                    <div v-for="user in membrosDisponiveisFiltrados" :key="user.id" class="available-member-chip">
                      <div class="user-avatar-sm notranslate" translate="no">{{ getInitial(user.nome) }}</div>
                      <div class="user-meta-info">
                        <span class="u-name notranslate" translate="no">{{ user.nome }}</span>
                        <span class="u-mail notranslate" translate="no">{{ user.email }}</span>
                      </div>
                      <button
                        type="button"
                        class="btn-add-chip"
                        title="Adicionar ao grupo"
                        :disabled="loadingAction"
                        @click="adicionarParticipante(user)"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                          <line x1="12" y1="5" x2="12" y2="19"></line>
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        <span>Adicionar</span>
                      </button>
                    </div>
                    <p v-if="membrosDisponiveisFiltrados.length === 0" class="empty-hint-box">
                      Nenhum novo membro disponível para adicionar.
                    </p>
                  </div>
                </div>
              </Transition>

              <!-- Lista de Participantes Atuais com Confirmação Inline -->
              <div v-if="grupoSelecionado.participantes && grupoSelecionado.participantes.length > 0" class="current-members-list">
                <div v-for="part in grupoSelecionado.participantes" :key="part.id" class="member-row-glass">
                  <div class="member-avatar notranslate" translate="no">{{ getInitial(part.nome) }}</div>
                  <div class="member-info">
                    <span class="member-name notranslate" translate="no">{{ part.nome }}</span>
                    <span class="member-email notranslate" translate="no">{{ part.email }}</span>
                  </div>

                  <template v-if="confirmandoRemocaoId === part.id">
                    <div class="inline-remove-confirm">
                      <button
                        type="button"
                        class="btn-inline-cancel"
                        :disabled="loadingAction"
                        @click="confirmandoRemocaoId = null"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        class="btn-inline-confirm"
                        :disabled="loadingAction"
                        @click="removerParticipante(part)"
                      >
                        Remover
                      </button>
                    </div>
                  </template>
                  <template v-else>
                    <span class="member-role-tag">{{ part.tipo || 'Aluno' }}</span>
                    <button
                      type="button"
                      class="btn-remove-member"
                      title="Remover participante do grupo"
                      :disabled="loadingAction"
                      @click="confirmandoRemocaoId = part.id"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </template>
                </div>
              </div>

              <div v-else class="empty-drawer-box">
                <p>Este grupo ainda não possui nenhum participante ativo vinculado.</p>
              </div>

              <!-- Histórico de Ex-participantes (se houver) -->
              <div v-if="exParticipantesSelecionado.length > 0" class="ex-members-section">
                <button
                  type="button"
                  class="btn-ex-toggle"
                  @click="mostrarExParticipantes = !mostrarExParticipantes"
                >
                  <span>Ex-participantes com histórico preservado ({{ exParticipantesSelecionado.length }})</span>
                  <span class="ex-chevron">{{ mostrarExParticipantes ? '▲' : '▼' }}</span>
                </button>

                <div v-if="mostrarExParticipantes" class="ex-members-list">
                  <div v-for="ex in exParticipantesSelecionado" :key="ex.id" class="ex-member-row">
                    <div class="ex-member-meta">
                      <span class="ex-name notranslate" translate="no">{{ ex.nome }}</span>
                      <span class="ex-date">Removido em {{ formatDataCurta(ex.removidoEm) }}</span>
                    </div>
                    <button
                      type="button"
                      class="btn-readd-chip"
                      :disabled="loadingAction"
                      @click="adicionarParticipante(ex)"
                    >
                      Readicionar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Rodapé do Painel -->
            <div class="panel-footer-glass">
              <button
                type="button"
                class="btn-close-group-danger"
                :disabled="loadingAction"
                @click="abrirModalEncerrarGrupo"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="16" rx="2"></rect>
                  <line x1="9" y1="12" x2="15" y2="12"></line>
                </svg>
                <span>Encerrar Grupo</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 6. MODAL APPLE GLASS DE ENCERRAMENTO DE GRUPO (SOFT DELETE) -->
    <Teleport to="body">
      <Transition name="glass-fade">
        <div v-if="modalEncerrarGrupoAberto && grupoSelecionado" class="delete-modal-overlay" @click.self="modalEncerrarGrupoAberto = false">
          <div class="delete-modal-glass" role="dialog" aria-modal="true" aria-label="Encerrar grupo">
            <div class="delete-modal-icon amber">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M21 8v13H3V8"></path>
                <path d="M1 3h22v5H1z"></path>
                <path d="M10 12h4"></path>
              </svg>
            </div>

            <h3 class="delete-modal-title">Encerrar este grupo?</h3>
            <div class="delete-modal-room-badge notranslate" translate="no">
              <span class="room-badge-icon">👥</span>
              <span class="room-name-text">{{ grupoSelecionado.nome }}</span>
            </div>

            <template v-if="grupoTemSalaAtiva(grupoSelecionado.id)">
              <p class="delete-modal-desc">
                Existe pelo menos uma sala VR vinculada a este grupo em estado <strong>Ao Vivo</strong>. Finalize a sessão ativa antes de encerrar o grupo.
              </p>
              <div class="delete-modal-actions">
                <button type="button" class="btn-cancel-delete" @click="modalEncerrarGrupoAberto = false">
                  Entendido
                </button>
              </div>
            </template>

            <template v-else>
              <div class="delete-modal-points">
                <div class="delete-point-row">
                  <span class="bullet-dot emerald"></span>
                  <span>O grupo sairá da lista de turmas ativas para novas sessões.</span>
                </div>
                <div class="delete-point-row">
                  <span class="bullet-dot emerald"></span>
                  <span>Todos os resultados, métricas e sessões VR realizadas pelos alunos continuarão preservados nos relatórios.</span>
                </div>
              </div>

              <div class="delete-modal-actions">
                <button
                  type="button"
                  class="btn-cancel-delete"
                  :disabled="loadingAction"
                  @click="modalEncerrarGrupoAberto = false"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  class="btn-confirm-archive"
                  :disabled="loadingAction"
                  @click="executarEncerramentoGrupo"
                >
                  {{ loadingAction ? 'Encerrando...' : 'Confirmar Encerramento' }}
                </button>
              </div>
            </template>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 7. MODAL APPLE GLASS DE EXCLUSÃO DE SALA VR -->
    <Teleport to="body">
      <Transition name="glass-fade">
        <div v-if="salaParaExcluir" class="delete-modal-overlay" @click.self="cancelarExclusao">
          <div class="delete-modal-glass" role="dialog" aria-modal="true" aria-label="Excluir Sala VR">
            <div class="delete-modal-icon" :class="{ warning: salaParaExcluir.semPermissao }">
              <svg v-if="salaParaExcluir.semPermissao" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </div>

            <template v-if="salaParaExcluir.semPermissao">
              <h3 class="delete-modal-title">Exclusão Bloqueada</h3>
              <p class="delete-modal-desc">{{ mensagemPermissao }}</p>
              <div class="delete-modal-actions">
                <button type="button" class="btn-cancel-delete" @click="cancelarExclusao">
                  Entendido
                </button>
              </div>
            </template>

            <template v-else>
              <h3 class="delete-modal-title">Excluir Sala VR?</h3>
              <div class="delete-modal-room-badge notranslate" translate="no">
                <span class="room-badge-icon">🥽</span>
                <span class="room-name-text">{{ salaParaExcluir.roomName || 'Sala VR' }}</span>
              </div>

              <div class="delete-modal-points">
                <div class="delete-point-row">
                  <span class="bullet-dot"></span>
                  <span>Todas as configurações desta sala serão apagadas do sistema.</span>
                </div>
                <div class="delete-point-row">
                  <span class="bullet-dot"></span>
                  <span>Histórico, sessões e telemetria gerados nesta sala serão excluídos permanentemente.</span>
                </div>
                <div class="delete-point-row alert">
                  <span class="bullet-dot red"></span>
                  <span>Esta operação é definitiva e irreversível.</span>
                </div>
              </div>

              <p v-if="mensagemPermissao" class="delete-error-note">
                ⚠️ {{ mensagemPermissao }}
              </p>

              <div class="delete-modal-actions">
                <button
                  type="button"
                  class="btn-cancel-delete"
                  :disabled="excluindoSala"
                  @click="cancelarExclusao"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  class="btn-confirm-delete"
                  :disabled="excluindoSala"
                  @click="executarExclusaoSala"
                >
                  <span v-if="excluindoSala" class="btn-spinner-delete"></span>
                  <span>{{ excluindoSala ? 'Excluindo...' : 'Sim, Excluir Sala' }}</span>
                </button>
              </div>
            </template>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 8. TOAST FLUTUANTE APPLE GLASS -->
    <Teleport to="body">
      <Transition name="toast-slide">
        <div v-if="toast.visible" :class="['glass-toast', `toast-${toast.type}`]" role="status" aria-live="polite">
          <span class="toast-icon">{{ toast.type === 'error' ? '⚠️' : '✅' }}</span>
          <span class="toast-msg">{{ toast.message }}</span>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { database } from '../../firebase'
import {
  ref as dbRef,
  get,
  set,
  remove,
  update,
  query,
  orderByChild,
  equalTo,
  onValue
} from 'firebase/database'
import { isSalaAtiva, getTotalAlunosSala } from '../../utils/salaUtils'
import { formatarData, pluralizar } from '../../services/resultadosService'

const props = defineProps({
  userData: { type: Object, required: true }
})

const router = useRouter()

// Estado base
const nomeInstituicao = ref('')
const ultimaAtualizacaoTexto = ref('')
const refreshing = ref(false)

const meusGrupos = ref([])
const todosGruposMap = ref({})
const oculosMap = ref({})
const loadingGrupos = ref(true)

const minhasSalas = ref([])
const loadingSalas = ref(true)

// Navegação & Filtros
const abaAtiva = ref('salas')
const buscaSalas = ref('')
const filtroSala = ref('todas')
const modoVisualizacaoSalas = ref('grid')
const paginaSalas = ref(1)

const buscaGrupos = ref('')
const paginaGrupos = ref(1)

// Drawer do Grupo
const grupoSelecionado = ref(null)
const editandoNome = ref(false)
const novoNomeGrupo = ref('')
const adicionandoMembros = ref(false)
const loadingMembros = ref(false)
const membrosDisponiveis = ref([])
const searchQuery = ref('')
const loadingAction = ref(false)
const confirmandoRemocaoId = ref(null)
const mostrarExParticipantes = ref(false)
const modalEncerrarGrupoAberto = ref(false)

// Exclusão de Sala
const excluindoSala = ref(false)
const salaParaExcluir = ref(null)
const mensagemPermissao = ref('')

// Toast
const toast = ref({ visible: false, message: '', type: 'success' })
let toastTimer = null

const mostrarToast = (message, type = 'success') => {
  if (toastTimer) clearTimeout(toastTimer)
  toast.value = { visible: true, message, type }
  toastTimer = setTimeout(() => {
    toast.value.visible = false
  }, 3500)
}

// Computed auxiliares
const initials = computed(() => {
  const nome = props.userData?.nome || '?'
  const nomes = String(nome).trim().split(/\s+/)
  if (nomes.length === 1) {
    return nomes[0].length <= 4 ? nomes[0].toUpperCase() : nomes[0].substring(0, 2).toUpperCase()
  }
  return (nomes[0][0] + nomes[nomes.length - 1][0]).toUpperCase()
})

const getInitial = (nome) => {
  return String(nome || 'U').trim().charAt(0).toUpperCase() || 'U'
}

const getSessoesCountSala = (sala) => {
  if (!sala || !sala.Resultados || typeof sala.Resultados !== 'object') return 0
  return Object.keys(sala.Resultados).length
}

const getTargetNome = (sala) => {
  if (!sala) return 'Individual'
  if (sala.targetType === 'grupo') {
    return todosGruposMap.value[sala.targetId]?.nome || 'Grupo vinculado'
  }
  return 'Individual'
}

const getHeadsetNome = (sala) => {
  if (!sala?.activeHeadsetId) return ''
  return oculosMap.value[sala.activeHeadsetId] || 'Óculos Conectado'
}

const getSalasCountGrupo = (grupoId) => {
  return minhasSalas.value.filter(s => s.targetType === 'grupo' && s.targetId === grupoId).length
}

const grupoTemSalaAtiva = (grupoId) => {
  return minhasSalas.value.some(
    s => s.targetType === 'grupo' && s.targetId === grupoId && isSalaAtiva(s)
  )
}

const formatDataCurta = (isoString) => {
  if (!isoString) return 'Recentemente'
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return 'Recentemente'
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })
}

// KPIs
const salasAtivasList = computed(() => minhasSalas.value.filter(s => isSalaAtiva(s)))

const totalSalasComOculos = computed(() =>
  minhasSalas.value.filter(s => Boolean(s.activeHeadsetId)).length
)

const totalSalasSemOculos = computed(() =>
  minhasSalas.value.length - totalSalasComOculos.value
)

const totalSalasInclusao = computed(() =>
  minhasSalas.value.filter(s => Number(s.numTEA || 0) > 0 || Number(s.numADHD || 0) > 0).length
)

const percentualProntasHardware = computed(() => {
  if (minhasSalas.value.length === 0) return 0
  return Math.round((totalSalasComOculos.value / minhasSalas.value.length) * 100)
})

const totalSessoesRealizadas = computed(() =>
  minhasSalas.value.reduce((acc, s) => acc + getSessoesCountSala(s), 0)
)

const totalParticipantesUnicos = computed(() => {
  const ids = new Set()
  meusGrupos.value.forEach(g => {
    ;(g.participantes || []).forEach(p => {
      if (p?.id) ids.add(p.id)
    })
  })
  return ids.size
})

// Filtros & Paginação de Salas VR
const salasFiltradas = computed(() => {
  let lista = minhasSalas.value

  if (filtroSala.value === 'ativas') {
    lista = lista.filter(s => isSalaAtiva(s))
  } else if (filtroSala.value === 'com_oculos') {
    lista = lista.filter(s => Boolean(s.activeHeadsetId))
  } else if (filtroSala.value === 'sem_oculos') {
    lista = lista.filter(s => !s.activeHeadsetId)
  } else if (filtroSala.value === 'inclusao') {
    lista = lista.filter(s => Number(s.numTEA || 0) > 0 || Number(s.numADHD || 0) > 0)
  }

  const q = buscaSalas.value.trim().toLowerCase()
  if (q) {
    lista = lista.filter(s => {
      const nomeSala = (s.roomName || '').toLowerCase()
      const nomeTarget = getTargetNome(s).toLowerCase()
      const nomeOculos = getHeadsetNome(s).toLowerCase()
      return nomeSala.includes(q) || nomeTarget.includes(q) || nomeOculos.includes(q)
    })
  }

  return lista
})

const itensPorPaginaSalas = computed(() => (modoVisualizacaoSalas.value === 'grid' ? 6 : 8))

const totalPaginasSalas = computed(() =>
  Math.max(1, Math.ceil(salasFiltradas.value.length / itensPorPaginaSalas.value))
)

const salasPaginadas = computed(() => {
  const inicio = (paginaSalas.value - 1) * itensPorPaginaSalas.value
  return salasFiltradas.value.slice(inicio, inicio + itensPorPaginaSalas.value)
})

watch([buscaSalas, filtroSala, modoVisualizacaoSalas], () => {
  paginaSalas.value = 1
})

watch(totalPaginasSalas, (novoTotal) => {
  if (paginaSalas.value > novoTotal) paginaSalas.value = novoTotal
})

// Filtros & Paginação de Grupos
const gruposFiltrados = computed(() => {
  const q = buscaGrupos.value.trim().toLowerCase()
  if (!q) return meusGrupos.value
  return meusGrupos.value.filter(g => {
    const nomeGrupo = (g.nome || '').toLowerCase()
    const matchParticipante = (g.participantes || []).some(
      p =>
        (p.nome && p.nome.toLowerCase().includes(q)) ||
        (p.email && p.email.toLowerCase().includes(q))
    )
    return nomeGrupo.includes(q) || matchParticipante
  })
})

const itensPorPaginaGrupos = 6

const totalPaginasGrupos = computed(() =>
  Math.max(1, Math.ceil(gruposFiltrados.value.length / itensPorPaginaGrupos))
)

const gruposPaginados = computed(() => {
  const inicio = (paginaGrupos.value - 1) * itensPorPaginaGrupos
  return gruposFiltrados.value.slice(inicio, inicio + itensPorPaginaGrupos)
})

watch(buscaGrupos, () => {
  paginaGrupos.value = 1
})

watch(totalPaginasGrupos, (novoTotal) => {
  if (paginaGrupos.value > novoTotal) paginaGrupos.value = novoTotal
})

// Ações de navegação no Workspace
const ativarAba = (aba) => {
  abaAtiva.value = aba
}

const focarSalas = (filtro = 'todas') => {
  abaAtiva.value = 'salas'
  filtroSala.value = filtro
}

const focarProntidaoHardware = () => {
  abaAtiva.value = 'salas'
  filtroSala.value = totalSalasSemOculos.value > 0 ? 'sem_oculos' : 'com_oculos'
}

const limparBuscaAtual = () => {
  if (abaAtiva.value === 'salas') buscaSalas.value = ''
  else buscaGrupos.value = ''
}

const limparFiltrosSalas = () => {
  buscaSalas.value = ''
  filtroSala.value = 'todas'
}

// Ex-participantes no Drawer
const exParticipantesSelecionado = computed(() => {
  const ex = grupoSelecionado.value?.exParticipantes
  if (!ex || typeof ex !== 'object') return []
  return Object.keys(ex)
    .map(key => ({ id: key, ...ex[key] }))
    .sort((a, b) => new Date(b.removidoEm || 0) - new Date(a.removidoEm || 0))
})

// Carregamento Firebase
const atualizarHoraSync = () => {
  ultimaAtualizacaoTexto.value = new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const fetchDadosInstituicao = async () => {
  if (!props.userData?.instituicaoId) {
    meusGrupos.value = []
    loadingGrupos.value = false
    return
  }

  try {
    const instRef = dbRef(database, `instituicoes/${props.userData.instituicaoId}`)
    const snapshot = await get(instRef)

    if (snapshot.exists()) {
      const data = snapshot.val()
      nomeInstituicao.value = data.nomeFaculdade || data.nomeInstituicao || 'Instituição Vinculada'

      // Mapa de óculos VR
      const oculosObj = data.oculos || {}
      const novoOculosMap = {}
      Object.keys(oculosObj).forEach(id => {
        const item = oculosObj[id]
        novoOculosMap[id] = item?.nome || item?.apelido || item?.deviceName || `Óculos ${id.slice(0, 6)}`
      })
      oculosMap.value = novoOculosMap

      // Mapa de todos os grupos + meus grupos ativos
      const gruposObj = data.grupos || {}
      const mapaGrupos = {}
      const meus = []

      Object.keys(gruposObj).forEach(key => {
        const grp = { id: key, ...gruposObj[key] }
        mapaGrupos[key] = grp
        if (grp.facilitadorId === props.userData.id && grp.status !== 'encerrado') {
          meus.push(grp)
        }
      })

      meus.sort((a, b) => new Date(b.criadoEm || 0) - new Date(a.criadoEm || 0))
      todosGruposMap.value = mapaGrupos
      meusGrupos.value = meus

      // Mantém drawer sincronizado caso aberto
      if (grupoSelecionado.value) {
        const atualizado = meus.find(g => g.id === grupoSelecionado.value.id)
        if (atualizado) {
          grupoSelecionado.value = {
            ...atualizado,
            participantes: Array.isArray(atualizado.participantes) ? atualizado.participantes : []
          }
        }
      }
    } else {
      nomeInstituicao.value = 'Instituição Vinculada'
      meusGrupos.value = []
      todosGruposMap.value = {}
      oculosMap.value = {}
    }

    atualizarHoraSync()
  } catch (error) {
    console.error('Erro ao buscar dados da instituição:', error)
    mostrarToast('Não foi possível atualizar os dados da instituição.', 'error')
  } finally {
    loadingGrupos.value = false
  }
}

let unsubSalasVR = null

const fetchSalasVR = () => {
  if (!props.userData?.id) {
    loadingSalas.value = false
    return
  }

  try {
    const qSalas = query(
      dbRef(database, 'classroom_configs'),
      orderByChild('facilitadorId'),
      equalTo(props.userData.id)
    )

    if (unsubSalasVR) {
      unsubSalasVR()
      unsubSalasVR = null
    }

    unsubSalasVR = onValue(
      qSalas,
      (salasSnap) => {
        if (salasSnap.exists()) {
          const salasData = salasSnap.val()
          minhasSalas.value = Object.keys(salasData)
            .map(key => ({ id: key, ...salasData[key] }))
            .sort((a, b) => new Date(b.criadoEm || 0) - new Date(a.criadoEm || 0))
        } else {
          minhasSalas.value = []
        }
        loadingSalas.value = false
        atualizarHoraSync()
      },
      (error) => {
        console.error('Erro ao buscar salas VR:', error)
        loadingSalas.value = false
      }
    )
  } catch (error) {
    console.error('Erro ao inicializar listener de salas VR:', error)
    loadingSalas.value = false
  }
}

const forcarAtualizacao = async () => {
  if (refreshing.value) return
  refreshing.value = true
  try {
    await fetchDadosInstituicao()
    mostrarToast('Painel atualizado com sucesso.')
  } finally {
    refreshing.value = false
  }
}

onMounted(async () => {
  fetchSalasVR()
  await fetchDadosInstituicao()
})

onUnmounted(() => {
  if (unsubSalasVR) {
    unsubSalasVR()
    unsubSalasVR = null
  }
  if (toastTimer) clearTimeout(toastTimer)
})

// Detalhes da Sala VR
const abrirDetalhesSala = (sala) => {
  if (sala?.id) {
    router.push(`/configurar-sala/${sala.id}`)
  }
}

// Exclusão de Sala VR
const confirmarExclusaoSala = (sala) => {
  if (!sala?.id) return

  if (isSalaAtiva(sala)) {
    mensagemPermissao.value =
      'Esta sala está Ao Vivo no momento. Finalize a sessão VR antes de excluí-la.'
    salaParaExcluir.value = { ...sala, semPermissao: true }
    return
  }

  const idsAutorizados = [
    props.userData.id,
    props.userData.uid,
    props.userData.authUid,
    props.userData.idCurto
  ].filter(Boolean)

  if (sala.facilitadorId && !idsAutorizados.includes(sala.facilitadorId)) {
    mensagemPermissao.value = 'Você só tem permissão para excluir as salas que criou.'
    salaParaExcluir.value = { ...sala, semPermissao: true }
    return
  }

  mensagemPermissao.value = ''
  salaParaExcluir.value = { ...sala, semPermissao: false }
}

const cancelarExclusao = () => {
  salaParaExcluir.value = null
  mensagemPermissao.value = ''
}

const executarExclusaoSala = async () => {
  if (!salaParaExcluir.value?.id) return
  const salaId = salaParaExcluir.value.id

  if (isSalaAtiva(salaParaExcluir.value)) {
    mensagemPermissao.value = 'Esta sala está Ao Vivo no momento e não pode ser excluída.'
    return
  }

  excluindoSala.value = true
  try {
    const freshSnap = await get(dbRef(database, `classroom_configs/${salaId}`))
    if (freshSnap.exists() && isSalaAtiva(freshSnap.val())) {
      mensagemPermissao.value = 'Esta sala acabou de ser ativada e não pode ser excluída.'
      return
    }

    await remove(dbRef(database, `classroom_configs/${salaId}`))
    minhasSalas.value = minhasSalas.value.filter(s => s.id !== salaId)
    cancelarExclusao()
    mostrarToast('Sala VR excluída com sucesso.')
  } catch (error) {
    console.error('Erro ao excluir sala VR:', error)
    mensagemPermissao.value = 'Ocorreu um erro ao excluir a sala. Tente novamente.'
  } finally {
    excluindoSala.value = false
  }
}

// Drawer de Gestão do Grupo
const abrirDetalhes = (grupo) => {
  grupoSelecionado.value = {
    ...grupo,
    participantes: Array.isArray(grupo.participantes) ? [...grupo.participantes] : []
  }
  editandoNome.value = false
  adicionandoMembros.value = false
  confirmandoRemocaoId.value = null
  mostrarExParticipantes.value = false
  modalEncerrarGrupoAberto.value = false
}

const fecharDetalhes = () => {
  grupoSelecionado.value = null
  editandoNome.value = false
  adicionandoMembros.value = false
  searchQuery.value = ''
  confirmandoRemocaoId.value = null
  mostrarExParticipantes.value = false
  modalEncerrarGrupoAberto.value = false
}

const iniciarEdicaoNome = () => {
  novoNomeGrupo.value = grupoSelecionado.value?.nome || ''
  editandoNome.value = true
}

const cancelarEdicaoNome = () => {
  editandoNome.value = false
  novoNomeGrupo.value = ''
}

const salvarNomeGrupo = async () => {
  const nomeLimpo = novoNomeGrupo.value.trim()
  if (!nomeLimpo || !grupoSelecionado.value?.id) return
  loadingAction.value = true
  try {
    const nomePath = dbRef(
      database,
      `instituicoes/${props.userData.instituicaoId}/grupos/${grupoSelecionado.value.id}/nome`
    )
    await set(nomePath, nomeLimpo)
    grupoSelecionado.value.nome = nomeLimpo
    editandoNome.value = false
    await fetchDadosInstituicao()
    mostrarToast('Nome do grupo atualizado.')
  } catch (error) {
    console.error('Erro ao renomear:', error)
    mostrarToast('Não foi possível renomear o grupo.', 'error')
  } finally {
    loadingAction.value = false
  }
}

const fetchMembrosDisponiveis = async () => {
  loadingMembros.value = true
  try {
    if (!props.userData?.instituicaoId) return
    const qUsers = query(
      dbRef(database, 'usuarios'),
      orderByChild('instituicaoId'),
      equalTo(props.userData.instituicaoId)
    )
    const snapshot = await get(qUsers)
    if (snapshot.exists()) {
      const todosUsuarios = snapshot.val()
      const participantesIds = (grupoSelecionado.value?.participantes || []).map(p => p.id)

      membrosDisponiveis.value = Object.keys(todosUsuarios)
        .map(key => ({ id: key, ...todosUsuarios[key] }))
        .filter(u => !participantesIds.includes(u.id))
        .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''))
    } else {
      membrosDisponiveis.value = []
    }
  } catch (error) {
    console.error('Erro ao buscar membros:', error)
    mostrarToast('Erro ao carregar membros da instituição.', 'error')
  } finally {
    loadingMembros.value = false
  }
}

const toggleAddMember = () => {
  adicionandoMembros.value = !adicionandoMembros.value
  if (adicionandoMembros.value) {
    searchQuery.value = ''
    fetchMembrosDisponiveis()
  }
}

const membrosDisponiveisFiltrados = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return membrosDisponiveis.value
  return membrosDisponiveis.value.filter(
    m =>
      (m.nome && m.nome.toLowerCase().includes(q)) ||
      (m.email && m.email.toLowerCase().includes(q))
  )
})

const adicionarParticipante = async (userToAdd) => {
  if (!userToAdd?.id || !grupoSelecionado.value?.id) return
  loadingAction.value = true
  try {
    const novoParticipante = {
      id: userToAdd.id,
      nome: userToAdd.nome,
      email: userToAdd.email || '',
      tipo: userToAdd.tipoCadastro || userToAdd.tipo || 'Usuário'
    }

    const atuais = grupoSelecionado.value.participantes || []
    const jaExiste = atuais.some(p => p.id === userToAdd.id)
    const novaLista = jaExiste ? [...atuais] : [...atuais, novoParticipante]

    const grupoRef = dbRef(
      database,
      `instituicoes/${props.userData.instituicaoId}/grupos/${grupoSelecionado.value.id}`
    )
    await update(grupoRef, {
      participantes: novaLista,
      [`exParticipantes/${userToAdd.id}`]: null,
      atualizadoEm: new Date().toISOString()
    })

    grupoSelecionado.value.participantes = novaLista
    if (
      grupoSelecionado.value.exParticipantes &&
      typeof grupoSelecionado.value.exParticipantes === 'object'
    ) {
      delete grupoSelecionado.value.exParticipantes[userToAdd.id]
    }
    membrosDisponiveis.value = membrosDisponiveis.value.filter(m => m.id !== userToAdd.id)

    await fetchDadosInstituicao()
    mostrarToast(`${userToAdd.nome} adicionado ao grupo.`)
  } catch (error) {
    console.error('Erro ao adicionar participante:', error)
    mostrarToast('Não foi possível adicionar o participante.', 'error')
  } finally {
    loadingAction.value = false
  }
}

const removerParticipante = async (partToRemove) => {
  if (!partToRemove?.id || !grupoSelecionado.value?.id) return
  loadingAction.value = true
  try {
    const novaLista = (grupoSelecionado.value.participantes || []).filter(
      p => p.id !== partToRemove.id
    )
    const exRegistro = {
      id: partToRemove.id,
      nome: partToRemove.nome || 'Ex-participante',
      email: partToRemove.email || '',
      tipo: partToRemove.tipo || 'Usuário',
      removidoEm: new Date().toISOString()
    }

    const grupoRef = dbRef(
      database,
      `instituicoes/${props.userData.instituicaoId}/grupos/${grupoSelecionado.value.id}`
    )
    await update(grupoRef, {
      participantes: novaLista,
      [`exParticipantes/${partToRemove.id}`]: exRegistro,
      atualizadoEm: new Date().toISOString()
    })

    grupoSelecionado.value.participantes = novaLista
    if (
      !grupoSelecionado.value.exParticipantes ||
      typeof grupoSelecionado.value.exParticipantes !== 'object'
    ) {
      grupoSelecionado.value.exParticipantes = {}
    }
    grupoSelecionado.value.exParticipantes[partToRemove.id] = exRegistro
    confirmandoRemocaoId.value = null

    if (adicionandoMembros.value) {
      fetchMembrosDisponiveis()
    }

    await fetchDadosInstituicao()
    mostrarToast(`${partToRemove.nome} removido. Resultados VR preservados.`)
  } catch (error) {
    console.error('Erro ao remover participante:', error)
    mostrarToast('Não foi possível remover o participante.', 'error')
  } finally {
    loadingAction.value = false
  }
}

const abrirModalEncerrarGrupo = () => {
  modalEncerrarGrupoAberto.value = true
}

const executarEncerramentoGrupo = async () => {
  if (!grupoSelecionado.value?.id) return
  if (grupoTemSalaAtiva(grupoSelecionado.value.id)) return

  loadingAction.value = true
  try {
    const grupoPath = dbRef(
      database,
      `instituicoes/${props.userData.instituicaoId}/grupos/${grupoSelecionado.value.id}`
    )
    await update(grupoPath, {
      status: 'encerrado',
      encerradoEm: new Date().toISOString(),
      encerradoPor: props.userData.id
    })

    const nomeEncerrado = grupoSelecionado.value.nome
    fecharDetalhes()
    await fetchDadosInstituicao()
    mostrarToast(`Grupo "${nomeEncerrado}" encerrado com histórico preservado.`)
  } catch (error) {
    console.error('Erro ao encerrar grupo:', error)
    mostrarToast('Ocorreu um erro ao encerrar o grupo.', 'error')
  } finally {
    loadingAction.value = false
  }
}
</script>

<style scoped>
.fac-home {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 18px;
  animation: bentoFadeIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes bentoFadeIn {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 1. HEADER BENTO COMPACTO */
.bento-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding: 20px 24px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.74);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
}

.bento-header.plus-header {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.85), rgba(245, 243, 255, 0.82));
  border-color: rgba(221, 214, 254, 0.95);
  box-shadow: 0 12px 32px rgba(124, 58, 237, 0.08);
}

.bento-header-left {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
  flex: 1 1 320px;
}

.fac-avatar-glass {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  background: linear-gradient(135deg, #0071e3 0%, #3b82f6 52%, #10b981 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.5px;
  box-shadow: 0 8px 20px rgba(0, 113, 227, 0.28);
  flex-shrink: 0;
}

.fac-avatar-glass.plus-avatar {
  background: linear-gradient(135deg, #7c3aed 0%, #6366f1 55%, #ec4899 100%);
  box-shadow: 0 8px 20px rgba(124, 58, 237, 0.3);
}

.header-titles {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.header-badge-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.role-badge-glass {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: rgba(236, 253, 245, 0.95);
  border: 1px solid rgba(167, 243, 208, 0.95);
  color: #047857;
}

.role-badge-glass.badge-plus {
  background: rgba(245, 243, 255, 0.95);
  border-color: rgba(221, 214, 254, 0.95);
  color: #6d28d9;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
}

.inst-pill-glass {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 600;
  background: rgba(239, 246, 255, 0.95);
  border: 1px solid rgba(191, 219, 254, 0.95);
  color: #1d4ed8;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sync-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 600;
  color: #475569;
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
}

.sync-status-pill.is-syncing {
  color: #0071e3;
  background: rgba(239, 246, 255, 0.9);
  border-color: rgba(191, 219, 254, 0.9);
}

.sync-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #10b981;
}

.sync-status-pill.is-syncing .sync-dot {
  background: #0071e3;
  animation: liveSonar 1.2s ease-in-out infinite;
}

.fac-welcome-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.5px;
  line-height: 1.2;
}

.highlight-gradient {
  background: linear-gradient(135deg, #0071e3 0%, #059669 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.highlight-gradient.plus-gradient {
  background: linear-gradient(135deg, #7c3aed 0%, #ec4899 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.fac-welcome-sub {
  margin: 0;
  font-size: 0.88rem;
  color: #64748b;
}

.bento-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.icon-svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.btn-refresh-glass,
.btn-secondary-glass,
.btn-outline-glass,
.btn-primary-gradient {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 14px;
  border-radius: 12px;
  font-size: 0.84rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  white-space: nowrap;
}

.btn-refresh-glass,
.btn-outline-glass {
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(203, 213, 225, 0.85);
  color: #334155;
}

.btn-refresh-glass:hover:not(:disabled),
.btn-outline-glass:hover {
  background: #ffffff;
  border-color: #94a3b8;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
}

.btn-refresh-glass:disabled {
  opacity: 0.7;
  cursor: wait;
}

.btn-refresh-glass.is-spinning .icon-svg {
  animation: spinSmooth 0.85s linear infinite;
}

@keyframes spinSmooth {
  to {
    transform: rotate(360deg);
  }
}

.btn-secondary-glass {
  background: rgba(236, 253, 245, 0.92);
  border: 1px solid rgba(167, 243, 208, 0.95);
  color: #047857;
}

.btn-secondary-glass:hover {
  background: #d1fae5;
  box-shadow: 0 8px 18px rgba(16, 185, 129, 0.16);
}

.btn-primary-gradient {
  background: linear-gradient(135deg, #0071e3 0%, #2563eb 100%);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(0, 113, 227, 0.25);
}

.btn-primary-gradient:hover {
  box-shadow: 0 12px 26px rgba(0, 113, 227, 0.34);
}

/* 2. BENTO GRID DE 4 KPIs */
.kpi-bento-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.kpi-bento-card {
  position: relative;
  text-align: left;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.76);
  backdrop-filter: blur(20px) saturate(190%);
  -webkit-backdrop-filter: blur(20px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: background-color 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  animation: kpiSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--stagger-idx, 0) * 60ms);
  min-width: 0;
  overflow: hidden;
  box-sizing: border-box;
}

@keyframes kpiSlideUp {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.kpi-bento-card:hover {
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 14px 28px rgba(0, 113, 227, 0.1);
  border-color: rgba(191, 219, 254, 0.9);
}

.kpi-bento-card.is-focused {
  border-color: rgba(0, 113, 227, 0.45);
  box-shadow: 0 10px 26px rgba(0, 113, 227, 0.12), inset 0 0 0 1px rgba(0, 113, 227, 0.15);
}

.kpi-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  color: #64748b;
}

.kpi-icon-box {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon-box svg {
  width: 17px;
  height: 17px;
}

.kpi-icon-box.blue {
  background: #eff6ff;
  color: #0071e3;
  border: 1px solid #bfdbfe;
}

.kpi-icon-box.emerald {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}

.kpi-icon-box.purple {
  background: #f5f3ff;
  color: #7c3aed;
  border: 1px solid #ddd6fe;
}

.kpi-icon-box.amber {
  background: #fffbeb;
  color: #d97706;
  border: 1px solid #fde68a;
}

.kpi-value-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.kpi-number {
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1;
  letter-spacing: -0.6px;
}

.kpi-fraction {
  font-size: 1rem;
  font-weight: 700;
  color: #64748b;
}

.kpi-pct-pill {
  font-size: 0.72rem;
  font-weight: 700;
  color: #b45309;
  background: #fef3c7;
  border: 1px solid #fde68a;
  padding: 2px 8px;
  border-radius: 9999px;
}

.kpi-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
  color: #15803d;
  background: #dcfce7;
  border: 1px solid #86efac;
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16a34a;
  animation: liveSonar 1.5s ease-in-out infinite;
}

.kpi-progress-track {
  width: 100%;
  height: 6px;
  border-radius: 9999px;
  background: rgba(226, 232, 240, 0.85);
  overflow: hidden;
}

.kpi-progress-fill {
  height: 100%;
  border-radius: 9999px;
  background: linear-gradient(90deg, #f59e0b 0%, #10b981 100%);
  transition: width 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

.kpi-sub {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 500;
  color: #64748b;
  line-height: 1.35;
}

.kpi-link-sub {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #0071e3;
  font-weight: 600;
}

.arrow-slide {
  transition: transform 0.2s ease;
}

.kpi-bento-card:hover .arrow-slide {
  transform: translateX(3px);
}

/* 3. FAIXA CONDICIONAL DE SESSÕES AO VIVO */
.live-sessions-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding: 12px 18px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(220, 252, 231, 0.86) 0%, rgba(236, 253, 245, 0.9) 100%);
  border: 1px solid rgba(134, 239, 172, 0.95);
  box-shadow: 0 8px 20px rgba(22, 163, 74, 0.08);
}

.live-banner-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sonar-beacon {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #16a34a;
  box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.55);
  animation: sonarPulse 1.8s infinite;
}

@keyframes sonarPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.55);
  }
  70% {
    box-shadow: 0 0 0 9px rgba(22, 163, 74, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(22, 163, 74, 0);
  }
}

@keyframes liveSonar {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(1.2);
  }
}

.live-banner-title {
  font-size: 0.85rem;
  font-weight: 800;
  color: #166534;
}

.live-pills-track {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  flex: 1;
}

.live-room-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(134, 239, 172, 0.95);
  color: #14532d;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.live-room-pill:hover {
  background: #ffffff;
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.16);
}

.live-pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16a34a;
}

.live-pill-headset {
  font-weight: 500;
  color: #15803d;
  font-size: 0.75rem;
}

/* 4. WORKSPACE UNIFICADO */
.workspace-glass-panel {
  border-radius: 22px;
  padding: 20px 22px;
  background: rgba(255, 255, 255, 0.74);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 12px 34px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.workspace-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.segmented-tabs {
  position: relative;
  display: inline-grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 4px;
  border-radius: 14px;
  background: rgba(241, 245, 249, 0.92);
  border: 1px solid rgba(226, 232, 240, 0.95);
  min-width: 280px;
}

.segmented-slider {
  position: absolute;
  top: 4px;
  left: 4px;
  width: calc(50% - 4px);
  height: calc(100% - 8px);
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.segmented-slider.is-right {
  transform: translateX(100%);
}

.segmented-tab-btn {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 14px;
  border: none;
  background: transparent;
  font-size: 0.85rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.segmented-tab-btn.active {
  color: #0f172a;
}

.tab-count-pill {
  padding: 1px 7px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 800;
  background: rgba(226, 232, 240, 0.75);
  color: #334155;
}

.segmented-tab-btn.active .tab-count-pill {
  background: #eff6ff;
  color: #0071e3;
}

.workspace-search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 260px;
  max-width: 360px;
}

.search-svg {
  position: absolute;
  left: 12px;
  width: 16px;
  height: 16px;
  color: #94a3b8;
  pointer-events: none;
}

.workspace-search-input {
  width: 100%;
  padding: 9px 34px 9px 36px;
  border-radius: 12px;
  border: 1px solid rgba(203, 213, 225, 0.9);
  background: rgba(255, 255, 255, 0.88);
  font-size: 0.86rem;
  color: #0f172a;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.workspace-search-input:focus {
  border-color: #0071e3;
  box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.12);
}

.btn-clear-search {
  position: absolute;
  right: 8px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: none;
  background: #e2e8f0;
  color: #475569;
  font-size: 0.95rem;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Sub-barra de filtros */
.workspace-subbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.chips-filter-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.chip-filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 9999px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.78);
  color: #475569;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.chip-filter-btn:hover {
  background: #ffffff;
  border-color: #94a3b8;
}

.chip-filter-btn.active {
  background: #0071e3;
  border-color: #0071e3;
  color: #ffffff;
}

.chip-num {
  padding: 0 5px;
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.08);
  font-size: 0.7rem;
}

.chip-filter-btn.active .chip-num {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.subbar-right-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.workspace-hint {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 500;
}

.btn-subbar-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 10px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #047857;
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.btn-subbar-cta:hover {
  background: #d1fae5;
}

.view-toggle-group {
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
}

.view-toggle-btn {
  width: 30px;
  height: 28px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.view-toggle-btn svg {
  width: 15px;
  height: 15px;
}

.view-toggle-btn.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

/* Skeletons */
.workspace-skeleton {
  padding: 4px 0;
}

.skeleton-card {
  height: 168px;
  border-radius: 16px;
  background: rgba(241, 245, 249, 0.9);
}

.shimmer {
  position: relative;
  overflow: hidden;
}

.shimmer::after {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.65), transparent);
  animation: shimmerMove 1.4s infinite;
}

@keyframes shimmerMove {
  100% {
    transform: translateX(100%);
  }
}

/* Cards Grids */
.compact-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.compact-room-card,
.compact-group-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(226, 232, 240, 0.92);
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.03);
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  min-width: 0;
  overflow: hidden;
  box-sizing: border-box;
}

.compact-room-card:hover,
.compact-group-card:hover {
  background: #ffffff;
  border-color: rgba(147, 197, 253, 0.95);
  box-shadow: 0 10px 24px rgba(0, 113, 227, 0.09);
}

.compact-room-card.is-live-card {
  border-color: rgba(134, 239, 172, 0.95);
  background: linear-gradient(180deg, rgba(240, 253, 244, 0.72) 0%, rgba(255, 255, 255, 0.94) 100%);
}

.room-card-head,
.group-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.room-head-right,
.group-head-badges {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
}

.status-pill.is-active {
  background: #dcfce7;
  color: #15803d;
  border: 1px solid #86efac;
}

.status-pill.is-idle {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.status-dot,
.group-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.target-pill {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 3px 8px;
  border-radius: 8px;
  background: #f1f5f9;
  color: #334155;
  font-size: 0.72rem;
  font-weight: 600;
}

.btn-delete-room-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  background: rgba(248, 250, 252, 0.9);
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.btn-delete-room-icon svg {
  width: 14px;
  height: 14px;
}

.btn-delete-room-icon:hover:not(.is-locked) {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}

.btn-delete-room-icon.is-locked {
  opacity: 0.45;
  cursor: not-allowed;
}

.compact-room-title,
.compact-group-title {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.compact-chips-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.mini-chip {
  padding: 3px 8px;
  border-radius: 7px;
  font-size: 0.72rem;
  font-weight: 600;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #475569;
}

.mini-chip.chip-tea {
  background: #ecfdf5;
  border-color: #a7f3d0;
  color: #047857;
}

.mini-chip.chip-tdah {
  background: #fff7ed;
  border-color: #fed7aa;
  color: #c2410c;
}

.mini-chip.chip-sessoes {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1d4ed8;
}

.mini-chip.chip-vr-count {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #0071e3;
}

.room-card-foot,
.group-card-foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid rgba(226, 232, 240, 0.75);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.headset-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.73rem;
  font-weight: 700;
  max-width: 170px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.headset-tag.connected {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

.headset-tag.pending {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid #fde68a;
}

.room-go-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #0071e3;
}

/* Lista Compacta de Salas */
.compact-rooms-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.compact-room-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(226, 232, 240, 0.92);
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.compact-room-row:hover {
  background: #ffffff;
  border-color: #93c5fd;
}

.compact-room-row.is-live-row {
  border-color: #86efac;
  background: rgba(240, 253, 244, 0.78);
}

.row-main-info {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1 1 220px;
}

.row-status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.row-status-dot.is-active {
  background: #16a34a;
  box-shadow: 0 0 8px rgba(22, 163, 74, 0.55);
}

.row-status-dot.is-idle {
  background: #cbd5e1;
}

.row-title-stack {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.row-room-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-room-meta {
  font-size: 0.76rem;
  color: #64748b;
}

.row-badges-col,
.row-right-col {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.room-go-arrow {
  font-weight: 800;
  color: #0071e3;
}

/* Grupos Cards */
.group-active-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: #dcfce7;
  color: #15803d;
  border: 1px solid #86efac;
}

.member-count-pill {
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: #f1f5f9;
  color: #334155;
  border: 1px solid #e2e8f0;
}

.group-date-sub {
  margin: 0;
  font-size: 0.78rem;
  color: #64748b;
}

.avatar-stack {
  display: flex;
  align-items: center;
}

.stack-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0071e3, #10b981);
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  margin-left: -6px;
}

.stack-avatar:first-child {
  margin-left: 0;
}

.stack-more {
  margin-left: 5px;
  font-size: 0.73rem;
  font-weight: 700;
  color: #475569;
}

.stack-empty {
  font-size: 0.75rem;
  color: #94a3b8;
}

/* Paginação & Empty State */
.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 8px;
  border-top: 1px solid rgba(226, 232, 240, 0.7);
}

.pagination-info {
  font-size: 0.78rem;
  font-weight: 600;
  color: #64748b;
}

.pagination-controls {
  display: flex;
  gap: 8px;
}

.page-btn {
  padding: 6px 12px;
  border-radius: 10px;
  border: 1px solid rgba(203, 213, 225, 0.9);
  background: #ffffff;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.empty-workspace-glass {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  padding: 36px 20px;
  border-radius: 16px;
  background: rgba(248, 250, 252, 0.75);
  border: 1px dashed rgba(203, 213, 225, 0.9);
}

.empty-icon-circle {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: #eff6ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.empty-workspace-glass h4 {
  margin: 4px 0 0;
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
}

.empty-workspace-glass p {
  margin: 0;
  font-size: 0.86rem;
  color: #64748b;
  max-width: 440px;
}

.empty-actions-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.btn-empty-primary,
.btn-empty-secondary {
  padding: 8px 16px;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.btn-empty-primary {
  background: #0071e3;
  color: #ffffff;
  border: none;
}

.btn-empty-secondary {
  background: #ffffff;
  color: #334155;
  border: 1px solid #cbd5e1;
}

/* 5. SIDE DRAWER DE GESTÃO DE GRUPO */
.side-panel-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(15, 23, 42, 0.36);
  backdrop-filter: blur(6px);
  display: flex;
  justify-content: flex-end;
}

.side-panel-glass {
  width: min(480px, 100vw);
  height: 100%;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(28px) saturate(190%);
  -webkit-backdrop-filter: blur(28px) saturate(190%);
  border-left: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: -14px 0 40px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header-glass {
  padding: 22px 24px 16px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.85);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  flex: 1;
}

.panel-kicker {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.8px;
  color: #0071e3;
}

.title-with-edit {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-title-text {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  color: #0f172a;
  word-break: break-word;
}

.btn-icon-rename {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-icon-rename svg {
  width: 14px;
  height: 14px;
}

.btn-icon-rename:hover {
  background: #eff6ff;
  color: #0071e3;
  border-color: #bfdbfe;
}

.edit-name-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.input-edit-name {
  flex: 1;
  min-width: 0;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #0071e3;
  font-size: 0.95rem;
  font-weight: 700;
  outline: none;
}

.name-actions {
  display: flex;
  gap: 5px;
}

.btn-name-save,
.btn-name-cancel {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.btn-name-save svg,
.btn-name-cancel svg {
  width: 15px;
  height: 15px;
}

.btn-name-save {
  background: #10b981;
  color: #ffffff;
}

.btn-name-cancel {
  background: #f1f5f9;
  color: #64748b;
}

.data-badge {
  margin: 0;
  font-size: 0.78rem;
  color: #64748b;
}

.btn-close-drawer {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
}

.panel-body-glass {
  flex: 1;
  overflow-y: auto;
  padding: 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.integrity-shield-banner {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(236, 253, 245, 0.9);
  border: 1px solid rgba(167, 243, 208, 0.9);
}

.integrity-shield-banner p {
  margin: 0;
  font-size: 0.77rem;
  color: #065f46;
  line-height: 1.4;
}

.members-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.members-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.members-title {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 800;
  color: #0f172a;
}

.count-badge {
  padding: 2px 8px;
  border-radius: 9999px;
  background: #eff6ff;
  color: #0071e3;
  font-size: 0.75rem;
  font-weight: 800;
}

.btn-toggle-add {
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: #0071e3;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.add-members-glass-box {
  padding: 12px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 10px;
  width: 15px;
  height: 15px;
  color: #94a3b8;
}

.glass-search-input {
  width: 100%;
  padding: 8px 10px 8px 32px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  font-size: 0.84rem;
  outline: none;
}

.sub-loading-glass {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  font-size: 0.82rem;
  color: #64748b;
}

.mini-spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid #cbd5e1;
  border-top-color: #0071e3;
  animation: spinSmooth 0.8s linear infinite;
}

.available-members-scroll {
  max-height: 210px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.available-member-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.user-avatar-sm,
.member-avatar {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0071e3, #10b981);
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-meta-info,
.member-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.u-name,
.member-name {
  font-size: 0.84rem;
  font-weight: 700;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.u-mail,
.member-email {
  font-size: 0.74rem;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.btn-add-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 8px;
  border: none;
  background: #0071e3;
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-add-chip svg {
  width: 13px;
  height: 13px;
}

.empty-hint-box {
  margin: 6px 0;
  font-size: 0.8rem;
  color: #64748b;
  text-align: center;
}

.current-members-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.member-row-glass {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.member-role-tag {
  padding: 2px 8px;
  border-radius: 9999px;
  background: #f1f5f9;
  color: #475569;
  font-size: 0.7rem;
  font-weight: 700;
}

.btn-remove-member {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.btn-remove-member svg {
  width: 14px;
  height: 14px;
}

.btn-remove-member:hover {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

.inline-remove-confirm {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.btn-inline-cancel,
.btn-inline-confirm {
  padding: 5px 9px;
  border-radius: 7px;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-inline-cancel {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
}

.btn-inline-confirm {
  border: none;
  background: #dc2626;
  color: #ffffff;
}

.empty-drawer-box {
  padding: 18px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  text-align: center;
  font-size: 0.84rem;
  color: #64748b;
}

.ex-members-section {
  margin-top: 6px;
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
}

.btn-ex-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 0.77rem;
  font-weight: 700;
  cursor: pointer;
}

.ex-members-list {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ex-member-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.ex-member-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.ex-name {
  font-size: 0.8rem;
  font-weight: 700;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ex-date {
  font-size: 0.7rem;
  color: #64748b;
}

.btn-readd-chip {
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: #0071e3;
  font-size: 0.73rem;
  font-weight: 700;
  cursor: pointer;
}

.panel-footer-glass {
  padding: 14px 24px 20px;
  border-top: 1px solid rgba(226, 232, 240, 0.85);
  background: rgba(248, 250, 252, 0.85);
}

.btn-close-group-danger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 16px;
  border-radius: 12px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-close-group-danger svg {
  width: 16px;
  height: 16px;
}

.btn-close-group-danger:hover {
  background: #fee2e2;
}

/* 6 & 7. MODAIS DE CONFIRMAÇÃO */
.delete-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2200;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.delete-modal-glass {
  width: 100%;
  max-width: 440px;
  border-radius: 22px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 24px 50px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
}

.delete-modal-icon {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: #fef2f2;
  color: #dc2626;
  display: flex;
  align-items: center;
  justify-content: center;
}

.delete-modal-icon.warning,
.delete-modal-icon.amber {
  background: #fffbeb;
  color: #d97706;
}

.delete-modal-icon svg {
  width: 24px;
  height: 24px;
}

.delete-modal-title {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  color: #0f172a;
}

.delete-modal-desc {
  margin: 0;
  font-size: 0.88rem;
  color: #475569;
  line-height: 1.5;
}

.delete-modal-room-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 12px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  font-size: 0.9rem;
  font-weight: 700;
  color: #0f172a;
  max-width: 100%;
}

.room-name-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delete-modal-points {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
  padding: 12px 14px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.delete-point-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.82rem;
  color: #334155;
  line-height: 1.4;
}

.delete-point-row.alert {
  color: #b91c1c;
  font-weight: 600;
}

.bullet-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #64748b;
  margin-top: 5px;
  flex-shrink: 0;
}

.bullet-dot.red {
  background: #dc2626;
}

.bullet-dot.emerald {
  background: #10b981;
}

.delete-error-note {
  margin: 0;
  font-size: 0.82rem;
  color: #b91c1c;
  font-weight: 600;
}

.delete-modal-actions {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-cancel-delete,
.btn-confirm-delete,
.btn-confirm-archive {
  flex: 1;
  min-width: 120px;
  padding: 10px 16px;
  border-radius: 12px;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-cancel-delete {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
}

.btn-confirm-delete {
  border: none;
  background: #dc2626;
  color: #ffffff;
}

.btn-confirm-archive {
  border: none;
  background: #d97706;
  color: #ffffff;
}

.btn-spinner-delete {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  animation: spinSmooth 0.8s linear infinite;
}

/* 8. TOAST FLUTUANTE */
.glass-toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 2500;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.92);
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 600;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.25);
  backdrop-filter: blur(12px);
}

.glass-toast.toast-error {
  background: rgba(153, 27, 27, 0.94);
}

/* Transições */
.workspace-tab-enter-active,
.workspace-tab-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.workspace-tab-enter-from,
.workspace-tab-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

.glass-slide-enter-active,
.glass-slide-leave-active {
  transition: opacity 0.25s ease;
}

.glass-slide-enter-active .side-panel-glass,
.glass-slide-leave-active .side-panel-glass {
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.glass-slide-enter-from,
.glass-slide-leave-to {
  opacity: 0;
}

.glass-slide-enter-from .side-panel-glass,
.glass-slide-leave-to .side-panel-glass {
  transform: translateX(100%);
}

.glass-fade-enter-active,
.glass-fade-leave-active,
.toast-slide-enter-active,
.toast-slide-leave-active,
.live-banner-enter-active,
.live-banner-leave-active,
.expand-enter-active,
.expand-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.glass-fade-enter-from,
.glass-fade-leave-to,
.toast-slide-enter-from,
.toast-slide-leave-to,
.live-banner-enter-from,
.live-banner-leave-to,
.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

/* Responsividade */
@media (max-width: 1024px) {
  .kpi-bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .compact-cards-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .bento-header {
    padding: 16px 18px;
  }

  .fac-welcome-title {
    font-size: 1.3rem;
  }

  .workspace-glass-panel {
    padding: 16px;
  }

  .workspace-search-box {
    max-width: 100%;
    flex-basis: 100%;
  }

  .segmented-tabs {
    width: 100%;
    min-width: 0;
  }

  .compact-room-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .row-right-col {
    width: 100%;
    justify-content: flex-end;
  }
}

@media (max-width: 640px) {
  .compact-cards-grid {
    grid-template-columns: 1fr;
  }

  .bento-header-actions {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .btn-refresh-glass,
  .btn-secondary-glass,
  .btn-outline-glass,
  .btn-primary-gradient {
    justify-content: center;
    padding: 9px 10px;
    font-size: 0.8rem;
  }

  .glass-toast {
    left: 14px;
    right: 14px;
    bottom: 14px;
  }
}

@media (max-width: 480px) {
  .bento-header-left {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .fac-avatar-glass {
    width: 48px;
    height: 48px;
    font-size: 1rem;
  }

  .kpi-bento-card {
    padding: 14px;
  }

  .kpi-number {
    font-size: 1.5rem;
  }

  .panel-header-glass,
  .panel-body-glass,
  .panel-footer-glass {
    padding-left: 16px;
    padding-right: 16px;
  }
}

@media (max-width: 380px) {
  .kpi-bento-grid {
    grid-template-columns: 1fr;
  }

  .bento-header-actions {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fac-home,
  .kpi-bento-card,
  .sonar-beacon,
  .live-dot,
  .shimmer::after,
  .btn-refresh-glass.is-spinning .icon-svg {
    animation: none !important;
  }
}
</style>
