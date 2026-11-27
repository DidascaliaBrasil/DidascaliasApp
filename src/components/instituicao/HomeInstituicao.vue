<template>
  <div class="inst-home">
    <!-- 1. HEADER BENTO COMPACTO -->
    <header class="bento-header">
      <div class="bento-header-left">
        <div class="inst-avatar-glass notranslate" translate="no" aria-hidden="true">
          {{ initials }}
        </div>
        <div class="header-titles">
          <div class="header-badge-row">
            <span class="role-badge-glass">
              <span class="pulse-dot"></span>
              <span>Painel Institucional</span>
            </span>
            <span
              v-if="ultimaAtualizacaoTexto"
              class="sync-status-pill"
              :class="{ 'is-syncing': store.refreshing }"
              :title="store.refreshing ? 'Sincronizando com o Firebase...' : 'Dados em cache em memória para navegação instantânea'"
            >
              <span class="sync-dot"></span>
              <span>{{ store.refreshing ? 'Sincronizando...' : `Atualizado às ${ultimaAtualizacaoTexto}` }}</span>
            </span>
          </div>
          <h1 class="inst-welcome-title">
            Olá,
            <span class="highlight-gradient notranslate" translate="no">
              {{ userData.nomeFaculdade || userData.nomeInstituicao || 'Gestor' }}
            </span>
          </h1>
          <p class="inst-welcome-sub">
            Acompanhe salas VR, equipe docente e dispositivos conectados em um só lugar.
          </p>
        </div>
      </div>

      <div class="bento-header-actions">
        <button
          type="button"
          class="btn-refresh-glass"
          :class="{ 'is-spinning': store.refreshing }"
          :disabled="store.refreshing"
          @click="forcarAtualizacao"
          title="Atualizar dados do Firebase"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          <span>Atualizar</span>
        </button>

        <router-link
          v-if="userData?.FacilitadorPlus"
          to="/criar-sala"
          class="btn-secondary-glass"
          title="Criar uma nova sala de aula VR"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Nova Sala VR</span>
        </router-link>

        <router-link
          to="/resultados-instituicao"
          class="btn-primary-gradient"
          title="Ver relatórios completos e analytics VR"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
          </svg>
          <span>Relatórios & Analytics</span>
        </router-link>
      </div>
    </header>

    <!-- 2. BENTO GRID DE 4 KPIs INTERATIVOS -->
    <section class="kpi-bento-grid" aria-label="Indicadores principais">
      <!-- KPI 1: Salas VR -->
      <button
        type="button"
        class="kpi-bento-card kpi-salas"
        :class="{ 'is-focused': abaAtiva === 'salas' }"
        style="--stagger-idx: 0"
        @click="ativarAba('salas')"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Salas VR</span>
          <span class="kpi-icon-box blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-4.5l-2-2.5a2 2 0 0 0-3 0L8.5 17H4a2 2 0 0 1-2-2V8z"></path>
              <circle cx="7.5" cy="11.5" r="1.5"></circle>
              <circle cx="16.5" cy="11.5" r="1.5"></circle>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ animatedKpis.salas }}</span>
          <span v-if="salasAtivasList.length > 0" class="kpi-live-pill">
            <span class="live-dot"></span>
            {{ salasAtivasList.length }} ao vivo
          </span>
        </div>
        <p class="kpi-sub">
          <template v-if="salasAtivasList.length > 0">
            {{ totalSalasComOculos }} com óculos vinculado
          </template>
          <template v-else>
            Nenhuma ativa agora &middot; {{ totalSalasComOculos }} com óculos
          </template>
        </p>
      </button>

      <!-- KPI 2: Membros -->
      <button
        type="button"
        class="kpi-bento-card kpi-membros"
        :class="{ 'is-focused': abaAtiva === 'membros' }"
        style="--stagger-idx: 1"
        @click="ativarAba('membros')"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Membros</span>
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
          <span class="kpi-number">{{ animatedKpis.membros }}</span>
        </div>
        <p class="kpi-sub">
          {{ totalFacilitadores }} Facilitadores &middot; {{ totalUsuarios }} Prof./Alunos
        </p>
      </button>

      <!-- KPI 3: Óculos VR -->
      <div class="kpi-bento-card kpi-oculos" style="--stagger-idx: 2">
        <div class="kpi-card-top">
          <span class="kpi-label">Óculos VR</span>
          <span class="kpi-icon-box purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="7" width="20" height="10" rx="3"></rect>
              <path d="M10 17l2-3 2 3"></path>
              <circle cx="7.5" cy="12" r="1.3"></circle>
              <circle cx="16.5" cy="12" r="1.3"></circle>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ animatedKpis.oculos }}</span>
          <span v-if="store.pedidosPendentesCount > 0" class="kpi-pending-pill">
            +{{ store.pedidosPendentesCount }} pendente{{ store.pedidosPendentesCount > 1 ? 's' : '' }}
          </span>
        </div>
        <div class="kpi-inline-actions">
          <button
            type="button"
            class="kpi-mini-btn highlight"
            @click="$emit('abrir-linkar-oculos')"
          >
            Sincronizar
          </button>
          <button
            type="button"
            class="kpi-mini-btn"
            @click="$emit('abrir-gerenciar-oculos')"
          >
            Gerenciar
          </button>
        </div>
      </div>

      <!-- KPI 4: Turmas & Grupos -->
      <router-link
        to="/gerenciar-grupos"
        class="kpi-bento-card kpi-grupos"
        style="--stagger-idx: 3"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Turmas & Grupos</span>
          <span class="kpi-icon-box amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2"></rect>
              <line x1="7" y1="9" x2="17" y2="9"></line>
              <line x1="7" y1="13" x2="13" y2="13"></line>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ animatedKpis.grupos }}</span>
        </div>
        <p class="kpi-sub kpi-link-sub">
          <span>Ver turmas da instituição</span>
          <span class="arrow-slide">&rarr;</span>
        </p>
      </router-link>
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
            <span class="live-pill-name">{{ sala.roomName }}</span>
            <span class="live-pill-arrow">&rarr;</span>
          </button>
        </div>
      </section>
    </Transition>

    <!-- 4. WORKSPACE UNIFICADO COM ABAS DESLIZANTES, BUSCA E PAGINAÇÃO -->
    <section class="workspace-glass-panel">
      <!-- Barra Superior: Segmented Control + Busca -->
      <div class="workspace-topbar">
        <div class="segmented-tabs" role="tablist" aria-label="Navegação do painel">
          <span
            class="segmented-slider"
            :class="{ 'is-right': abaAtiva === 'membros' }"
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
            <span>Salas VR</span>
            <span class="tab-count-pill">{{ store.salasVR.length }}</span>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="abaAtiva === 'membros'"
            class="segmented-tab-btn"
            :class="{ active: abaAtiva === 'membros' }"
            @click="ativarAba('membros')"
          >
            <span>Membros</span>
            <span class="tab-count-pill">{{ store.membros.length }}</span>
          </button>
        </div>

        <div class="workspace-search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-svg">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            v-model="buscaTexto"
            type="text"
            class="workspace-search-input"
            :placeholder="abaAtiva === 'salas' ? 'Buscar sala ou facilitador...' : 'Buscar membro por nome ou e-mail...'"
            aria-label="Pesquisar"
          />
          <button
            v-if="buscaTexto"
            type="button"
            class="btn-clear-search"
            @click="buscaTexto = ''"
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
              Todas <span class="chip-num">{{ store.salasVR.length }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'ativas' }]"
              @click="filtroSala = 'ativas'"
            >
              Ativas <span class="chip-num">{{ salasAtivasList.length }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'com-oculos' }]"
              @click="filtroSala = 'com-oculos'"
            >
              Com Óculos <span class="chip-num">{{ totalSalasComOculos }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'sem-oculos' }]"
              @click="filtroSala = 'sem-oculos'"
            >
              Sem Óculos <span class="chip-num">{{ store.salasVR.length - totalSalasComOculos }}</span>
            </button>
          </div>

          <div class="subbar-right-tools">
            <span class="workspace-hint">
              {{ userData?.FacilitadorPlus ? 'Clique na sala para conduzir' : 'Modo visualização' }}
            </span>
            <div class="view-toggle-group" role="group" aria-label="Modo de visualização">
              <button
                type="button"
                class="view-toggle-btn"
                :class="{ active: modoVisualizacaoSala === 'grade' }"
                @click="modoVisualizacaoSala = 'grade'"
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
                :class="{ active: modoVisualizacaoSala === 'lista' }"
                @click="modoVisualizacaoSala = 'lista'"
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
          <div class="chips-filter-group">
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroMembro === 'todos' }]"
              @click="filtroMembro = 'todos'"
            >
              Todos <span class="chip-num">{{ store.membros.length }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroMembro === 'facilitador' }]"
              @click="filtroMembro = 'facilitador'"
            >
              Facilitadores <span class="chip-num">{{ totalFacilitadores }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroMembro === 'usuario' }]"
              @click="filtroMembro = 'usuario'"
            >
              Professores / Alunos <span class="chip-num">{{ totalUsuarios }}</span>
            </button>
          </div>
          <span class="workspace-hint">Ordenado por função e nome</span>
        </template>
      </div>

      <!-- Erro de Rede -->
      <div v-if="store.error && !store.loading" class="inline-error-glass">
        <span>{{ store.error }}</span>
        <button type="button" class="btn-retry-inline" @click="forcarAtualizacao">Tentar novamente</button>
      </div>

      <!-- SKELETON SHIMMER (1ª carga sem cache) -->
      <div v-if="store.loading" class="workspace-skeleton">
        <div v-if="abaAtiva === 'salas'" class="compact-rooms-grid">
          <div v-for="n in 6" :key="n" class="skeleton-card shimmer"></div>
        </div>
        <div v-else class="compact-members-list">
          <div v-for="n in 6" :key="n" class="skeleton-row shimmer"></div>
        </div>
      </div>

      <!-- CONTEÚDO DAS ABAS -->
      <Transition v-else name="workspace-tab" mode="out-in">
        <!-- ABA 1: SALAS VR -->
        <div v-if="abaAtiva === 'salas'" key="tab-salas" class="workspace-body">
          <div v-if="salasPaginadas.length === 0" class="empty-workspace-glass">
            <div class="empty-icon-circle">🥽</div>
            <h4>Nenhuma sala encontrada</h4>
            <p v-if="buscaTexto || filtroSala !== 'todas'">
              Ajuste a busca ou remova o filtro ativo para visualizar outras salas.
            </p>
            <p v-else>Nenhuma sala VR configurada nesta instituição pelos facilitadores.</p>
          </div>

          <!-- Modo Grade Compacta (6/pág) -->
          <div v-else-if="modoVisualizacaoSala === 'grade'" class="compact-rooms-grid">
            <article
              v-for="sala in salasPaginadas"
              :key="sala.id"
              class="compact-room-card"
              :class="{ 'is-live-card': isSalaAtiva(sala) }"
              @click="abrirDetalhesSala(sala)"
              tabindex="0"
              @keydown.enter="abrirDetalhesSala(sala)"
            >
              <div class="room-card-head">
                <span :class="['status-pill', isSalaAtiva(sala) ? 'is-active' : 'is-idle']">
                  <span class="status-dot"></span>
                  {{ isSalaAtiva(sala) ? 'Ativa' : 'Inativa' }}
                </span>
                <span class="type-pill">
                  {{ sala.targetType === 'grupo' ? '👥 Grupo' : '👤 Individual' }}
                </span>
              </div>

              <h4 class="compact-room-title notranslate" translate="no" :title="sala.roomName">
                {{ sala.roomName || 'Sala sem nome' }}
              </h4>
              <p v-if="getFacilitadorNome(sala)" class="room-fac-sub notranslate" translate="no">
                Por {{ getFacilitadorNome(sala) }}
              </p>

              <div class="compact-chips-row">
                <span class="mini-chip">Mesas: {{ sala.numDesks || 0 }}</span>
                <span class="mini-chip">Alunos: {{ getTotalAlunosSala(sala) }}</span>
                <span v-if="sala.numTEA" class="mini-chip chip-tea">TEA {{ sala.numTEA }}</span>
                <span v-if="sala.numADHD" class="mini-chip chip-tdah">TDAH {{ sala.numADHD }}</span>
                <span v-if="sala.totalSessoes > 0" class="mini-chip chip-sessoes">
                  {{ sala.totalSessoes }} {{ sala.totalSessoes === 1 ? 'sessão' : 'sessões' }}
                </span>
              </div>

              <div class="room-card-foot">
                <span v-if="sala.activeHeadsetId" class="headset-tag connected">
                  🥽 Óculos Conectado
                </span>
                <span v-else class="headset-tag pending">
                  ⚠️ Sem Óculos
                </span>
                <span class="room-go-arrow" aria-hidden="true">&rarr;</span>
              </div>
            </article>
          </div>

          <!-- Modo Lista Compacta (8/pág) -->
          <div v-else class="compact-rooms-list">
            <div
              v-for="sala in salasPaginadas"
              :key="sala.id"
              class="compact-room-row"
              :class="{ 'is-live-row': isSalaAtiva(sala) }"
              @click="abrirDetalhesSala(sala)"
              tabindex="0"
              @keydown.enter="abrirDetalhesSala(sala)"
            >
              <div class="row-main-info">
                <span :class="['row-status-dot', isSalaAtiva(sala) ? 'is-active' : 'is-idle']" :title="isSalaAtiva(sala) ? 'Ativa' : 'Inativa'"></span>
                <div class="row-title-stack">
                  <span class="row-room-name notranslate" translate="no" :title="sala.roomName">{{ sala.roomName }}</span>
                  <span class="row-room-meta">
                    {{ sala.numDesks || 0 }} mesas &middot; {{ getTotalAlunosSala(sala) }} alunos
                    <template v-if="getFacilitadorNome(sala)"> &middot; <span class="notranslate" translate="no">{{ getFacilitadorNome(sala) }}</span></template>
                  </span>
                </div>
              </div>

              <div class="row-badges-col">
                <span v-if="sala.numTEA" class="mini-chip chip-tea">TEA {{ sala.numTEA }}</span>
                <span v-if="sala.numADHD" class="mini-chip chip-tdah">TDAH {{ sala.numADHD }}</span>
                <span v-if="sala.totalSessoes > 0" class="mini-chip chip-sessoes">{{ sala.totalSessoes }} sess.</span>
              </div>

              <div class="row-right-col">
                <span class="type-pill">{{ sala.targetType === 'grupo' ? 'Grupo' : 'Individual' }}</span>
                <span v-if="sala.activeHeadsetId" class="headset-tag connected">🥽 Conectado</span>
                <span v-else class="headset-tag pending">Sem Óculos</span>
                <span class="room-go-arrow" aria-hidden="true">&rarr;</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ABA 2: MEMBROS (LISTA GLASS COMPACTA) -->
        <div v-else key="tab-membros" class="workspace-body">
          <div v-if="membrosPaginados.length === 0" class="empty-workspace-glass">
            <div class="empty-icon-circle">👥</div>
            <h4>Nenhum membro encontrado</h4>
            <p>Nenhum usuário corresponde à busca ou filtro selecionado.</p>
          </div>

          <div v-else class="compact-members-list">
            <div
              v-for="membro in membrosPaginados"
              :key="membro.id"
              class="compact-member-row"
            >
              <div class="member-identity">
                <div
                  class="member-avatar-circle notranslate"
                  translate="no"
                  :class="isFacilitador(membro) ? 'avatar-fac' : 'avatar-user'"
                >
                  {{ getInicialMembro(membro.nome) }}
                </div>
                <div class="member-text-stack">
                  <span class="member-row-name notranslate" translate="no" :title="membro.nome">{{ membro.nome }}</span>
                  <span class="member-row-email notranslate" translate="no" :title="membro.email">{{ membro.email || 'E-mail não informado' }}</span>
                </div>
              </div>

              <div class="member-row-actions">
                <span :class="['member-role-pill', isFacilitador(membro) ? 'role-fac' : 'role-user']">
                  {{ isFacilitador(membro) ? 'Facilitador' : 'Professor / Aluno' }}
                </span>

                <button
                  v-if="membro.email"
                  type="button"
                  class="btn-copy-email"
                  :class="{ 'is-copied': emailCopiadoId === membro.id }"
                  @click="copiarEmail(membro)"
                  :title="emailCopiadoId === membro.id ? 'E-mail copiado!' : `Copiar ${membro.email}`"
                >
                  <svg v-if="emailCopiadoId === membro.id" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="copy-svg">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="copy-svg">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>{{ emailCopiadoId === membro.id ? 'Copiado' : 'Copiar' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- RODAPÉ DE PAGINAÇÃO LIMPA -->
      <footer v-if="!store.loading && totalItensAbaAtual > 0" class="workspace-pagination-bar">
        <span class="pagination-summary">
          Mostrando <strong>{{ faixaInicio }}–{{ faixaFim }}</strong> de <strong>{{ totalItensAbaAtual }}</strong>
          {{ abaAtiva === 'salas' ? 'salas' : 'membros' }}
        </span>

        <div v-if="totalPaginas > 1" class="pagination-controls">
          <button
            type="button"
            class="page-nav-btn"
            :disabled="paginaAtual === 1"
            @click="paginaAtual--"
          >
            &lsaquo; Anterior
          </button>

          <template v-for="(item, idx) in paginasVisiveis" :key="`${item}-${idx}`">
            <span v-if="item === '...'" class="page-ellipsis">&hellip;</span>
            <button
              v-else
              type="button"
              class="page-num-btn"
              :class="{ active: paginaAtual === item }"
              @click="paginaAtual = item"
            >
              {{ item }}
            </button>
          </template>

          <button
            type="button"
            class="page-nav-btn"
            :disabled="paginaAtual === totalPaginas"
            @click="paginaAtual++"
          >
            Próxima &rsaquo;
          </button>
        </div>
      </footer>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInstituicaoHomeStore } from '../../stores/instituicaoHome'
import { useOculosModalStore } from '../../stores/oculosModal'
import { isSalaAtiva, getTotalAlunosSala } from '../../utils/salaUtils'

const props = defineProps({
  userData: { type: Object, required: true }
})

defineEmits(['abrir-linkar-oculos', 'abrir-gerenciar-oculos'])

const router = useRouter()
const store = useInstituicaoHomeStore()
const oculosModalStore = useOculosModalStore()

const abaAtiva = ref('salas')
const modoVisualizacaoSala = ref('grade')
const filtroSala = ref('todas')
const filtroMembro = ref('todos')
const buscaTexto = ref('')
const paginaAtual = ref(1)
const emailCopiadoId = ref('')
let copyTimer = null

const animatedKpis = reactive({
  salas: 0,
  membros: 0,
  oculos: 0,
  grupos: 0
})
const animFrames = {}

const animateValue = (key, targetValue) => {
  const target = Math.max(0, Number(targetValue) || 0)
  if (animFrames[key]) {
    cancelAnimationFrame(animFrames[key])
    delete animFrames[key]
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReduced) {
    animatedKpis[key] = target
    return
  }

  const startValue = animatedKpis[key]
  if (startValue === target) return

  const duration = 420
  const startTime = performance.now()

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    animatedKpis[key] = Math.round(startValue + (target - startValue) * eased)
    if (progress < 1) {
      animFrames[key] = requestAnimationFrame(step)
    } else {
      animatedKpis[key] = target
      delete animFrames[key]
    }
  }

  animFrames[key] = requestAnimationFrame(step)
}

const instId = computed(() => props.userData?.id || props.userData?.instituicaoId || '')

const initials = computed(() => {
  const nome = props.userData.nomeFaculdade || props.userData.nomeInstituicao || 'Gestor'
  const nomes = String(nome).trim().split(/\s+/)
  if (nomes.length === 1) {
    return nomes[0].length <= 4 ? nomes[0].toUpperCase() : nomes[0].substring(0, 2).toUpperCase()
  }
  return (nomes[0][0] + nomes[nomes.length - 1][0]).toUpperCase()
})

const ultimaAtualizacaoTexto = computed(() => {
  if (!store.lastFetchedAt) return ''
  return new Date(store.lastFetchedAt).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  })
})

const isFacilitador = (membro) => {
  const tipo = (membro?.tipoCadastro || membro?.tipo || '').toLowerCase()
  return tipo.includes('facilitador')
}

const getInicialMembro = (nome) => {
  const clean = String(nome || 'U').trim()
  return (clean.charAt(0) || 'U').toUpperCase()
}

const facilitadoresPorId = computed(() => {
  const mapa = {}
  for (const m of store.membros) {
    if (m.id) mapa[m.id] = m.nome
  }
  return mapa
})

const getFacilitadorNome = (sala) => {
  if (!sala?.facilitadorId) return ''
  return facilitadoresPorId.value[sala.facilitadorId] || ''
}

const totalFacilitadores = computed(() => store.membros.filter(isFacilitador).length)
const totalUsuarios = computed(() => store.membros.length - totalFacilitadores.value)

const salasAtivasList = computed(() => store.salasVR.filter((s) => isSalaAtiva(s)))
const totalSalasComOculos = computed(() => store.salasVR.filter((s) => Boolean(s.activeHeadsetId)).length)

const salasFiltradas = computed(() => {
  const termo = buscaTexto.value.trim().toLowerCase()
  return store.salasVR.filter((sala) => {
    if (filtroSala.value === 'ativas' && !isSalaAtiva(sala)) return false
    if (filtroSala.value === 'com-oculos' && !sala.activeHeadsetId) return false
    if (filtroSala.value === 'sem-oculos' && sala.activeHeadsetId) return false

    if (termo) {
      const nomeSala = (sala.roomName || '').toLowerCase()
      const facNome = getFacilitadorNome(sala).toLowerCase()
      return nomeSala.includes(termo) || facNome.includes(termo)
    }
    return true
  })
})

const membrosFiltrados = computed(() => {
  const termo = buscaTexto.value.trim().toLowerCase()
  return store.membros.filter((membro) => {
    const tipo = (membro.tipoCadastro || membro.tipo || '').toLowerCase()
    if (filtroMembro.value !== 'todos' && !tipo.includes(filtroMembro.value)) return false

    if (termo) {
      const nome = (membro.nome || '').toLowerCase()
      const email = (membro.email || '').toLowerCase()
      const roleLabel = isFacilitador(membro) ? 'facilitador' : 'professor aluno'
      return nome.includes(termo) || email.includes(termo) || roleLabel.includes(termo)
    }
    return true
  })
})

const itensPorPagina = computed(() => {
  if (abaAtiva.value === 'salas' && modoVisualizacaoSala.value === 'grade') return 6
  return 8
})

const totalItensAbaAtual = computed(() =>
  abaAtiva.value === 'salas' ? salasFiltradas.value.length : membrosFiltrados.value.length
)

const totalPaginas = computed(() =>
  Math.max(1, Math.ceil(totalItensAbaAtual.value / itensPorPagina.value))
)

const salasPaginadas = computed(() => {
  const start = (paginaAtual.value - 1) * itensPorPagina.value
  return salasFiltradas.value.slice(start, start + itensPorPagina.value)
})

const membrosPaginados = computed(() => {
  const start = (paginaAtual.value - 1) * itensPorPagina.value
  return membrosFiltrados.value.slice(start, start + itensPorPagina.value)
})

const faixaInicio = computed(() => {
  if (totalItensAbaAtual.value === 0) return 0
  return (paginaAtual.value - 1) * itensPorPagina.value + 1
})

const faixaFim = computed(() =>
  Math.min(paginaAtual.value * itensPorPagina.value, totalItensAbaAtual.value)
)

const paginasVisiveis = computed(() => {
  const total = totalPaginas.value
  const atual = paginaAtual.value
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  if (atual <= 3) return [1, 2, 3, 4, '...', total]
  if (atual >= total - 2) return [1, '...', total - 3, total - 2, total - 1, total]
  return [1, '...', atual - 1, atual, atual + 1, '...', total]
})

const ativarAba = (aba) => {
  if (abaAtiva.value === aba) return
  abaAtiva.value = aba
  buscaTexto.value = ''
  paginaAtual.value = 1
}

const abrirDetalhesSala = (sala) => {
  if (sala?.id) {
    router.push(`/configurar-sala/${sala.id}`)
  }
}

const forcarAtualizacao = async () => {
  await store.carregarDados(props.userData, { force: true })
}

const copiarEmail = async (membro) => {
  if (!membro?.email) return
  try {
    await navigator.clipboard.writeText(membro.email)
    emailCopiadoId.value = membro.id
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      emailCopiadoId.value = ''
    }, 1800)
  } catch (err) {
    console.warn('Não foi possível copiar o e-mail:', err)
  }
}

watch([buscaTexto, filtroSala, filtroMembro, modoVisualizacaoSala], () => {
  paginaAtual.value = 1
})

watch(totalPaginas, (novoTotal) => {
  if (paginaAtual.value > novoTotal) {
    paginaAtual.value = novoTotal
  }
})

watch(
  () => store.salasVR.length,
  (val) => animateValue('salas', val),
  { immediate: true }
)
watch(
  () => store.membros.length,
  (val) => animateValue('membros', val),
  { immediate: true }
)
watch(
  () => store.oculosCount,
  (val) => animateValue('oculos', val),
  { immediate: true }
)
watch(
  () => store.gruposCount,
  (val) => animateValue('grupos', val),
  { immediate: true }
)

watch(
  () => [oculosModalStore.isLinkarOpen, oculosModalStore.isGerenciarOpen],
  ([linkar, gerenciar], [prevLinkar, prevGerenciar]) => {
    if ((prevLinkar && !linkar) || (prevGerenciar && !gerenciar)) {
      store.atualizarContagemOculos(instId.value)
    }
  }
)

onMounted(() => {
  store.carregarDados(props.userData)
})

onUnmounted(() => {
  if (copyTimer) clearTimeout(copyTimer)
  Object.values(animFrames).forEach((id) => cancelAnimationFrame(id))
})
</script>

<style scoped>
.inst-home {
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

.bento-header-left {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
  flex: 1 1 320px;
}

.inst-avatar-glass {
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
  background: rgba(239, 246, 255, 0.95);
  border: 1px solid rgba(191, 219, 254, 0.95);
  color: #0071e3;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0071e3;
  box-shadow: 0 0 8px #0071e3;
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

.inst-welcome-title {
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
  -webkit-text-fill-color: transparent;
}

.inst-welcome-sub {
  margin: 0;
  font-size: 0.88rem;
  color: #64748b;
}

.bento-header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.icon-svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.btn-refresh-glass,
.btn-secondary-glass,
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
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  white-space: nowrap;
}

.btn-refresh-glass {
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(203, 213, 225, 0.85);
  color: #334155;
}

.btn-refresh-glass:hover:not(:disabled) {
  background: #ffffff;
  border-color: #94a3b8;
  transform: translateY(-1px);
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
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(16, 185, 129, 0.16);
}

.btn-primary-gradient {
  background: linear-gradient(135deg, #0071e3 0%, #2563eb 100%);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(0, 113, 227, 0.25);
}

.btn-primary-gradient:hover {
  transform: translateY(-1px);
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
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  animation: kpiSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--stagger-idx, 0) * 60ms);
  min-width: 0;
  overflow: hidden;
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
  transform: translateY(-3px);
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 14px 28px rgba(0, 113, 227, 0.1);
  border-color: rgba(191, 219, 254, 0.9);
}

.kpi-bento-card.is-focused {
  border-color: rgba(0, 113, 227, 0.45);
  box-shadow: 0 10px 26px rgba(0, 113, 227, 0.12), inset 0 0 0 1px rgba(0, 113, 227, 0.15);
}

.kpi-oculos {
  cursor: default;
}

.kpi-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  font-size: 0.78rem;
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
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.kpi-number {
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1;
  letter-spacing: -0.6px;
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
  animation: liveSonar 1.6s ease-in-out infinite;
}

.kpi-pending-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
  color: #b45309;
  background: #fef3c7;
  border: 1px solid #fcd34d;
  animation: liveSonar 1.8s ease-in-out infinite;
}

@keyframes liveSonar {
  0%,
  100% {
    transform: scale(0.95);
    opacity: 0.85;
  }
  50% {
    transform: scale(1.12);
    opacity: 1;
  }
}

.kpi-sub {
  margin: 0;
  font-size: 0.79rem;
  color: #64748b;
  font-weight: 500;
  line-height: 1.3;
}

.kpi-link-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #0071e3;
  font-weight: 600;
}

.arrow-slide {
  transition: transform 0.22s ease;
}

.kpi-grupos:hover .arrow-slide {
  transform: translateX(4px);
}

.kpi-inline-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
  flex-wrap: wrap;
}

.kpi-mini-btn {
  flex: 1;
  min-width: 0;
  padding: 5px 10px;
  border-radius: 9px;
  font-size: 0.76rem;
  font-weight: 700;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(248, 250, 252, 0.9);
  color: #334155;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
}

.kpi-mini-btn:hover {
  background: #ffffff;
  border-color: #94a3b8;
  color: #0f172a;
}

.kpi-mini-btn.highlight {
  background: rgba(124, 58, 237, 0.1);
  border-color: rgba(167, 139, 250, 0.6);
  color: #6d28d9;
}

.kpi-mini-btn.highlight:hover {
  background: rgba(124, 58, 237, 0.18);
  border-color: #7c3aed;
}

/* 3. FAIXA AO VIVO */
.live-sessions-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 11px 16px;
  border-radius: 16px;
  background: rgba(236, 253, 245, 0.85);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(134, 239, 172, 0.9);
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.08);
}

.live-banner-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.sonar-beacon {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #16a34a;
  box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.22);
  animation: liveSonar 1.5s infinite;
}

.live-banner-title {
  font-size: 0.82rem;
  font-weight: 800;
  color: #166534;
}

.live-pills-track {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.live-room-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 9999px;
  background: #ffffff;
  border: 1px solid #86efac;
  color: #15803d;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.live-room-pill:hover {
  background: #f0fdf4;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.16);
}

.live-pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16a34a;
}

.live-pill-arrow {
  transition: transform 0.2s ease;
}

.live-room-pill:hover .live-pill-arrow {
  transform: translateX(3px);
}

.live-banner-enter-active,
.live-banner-leave-active {
  transition: all 0.28s ease;
}
.live-banner-enter-from,
.live-banner-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* 4. WORKSPACE UNIFICADO */
.workspace-glass-panel {
  background: rgba(255, 255, 255, 0.76);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 22px;
  padding: 20px 22px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.05);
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

/* Segmented Control com Pill Deslizante */
.segmented-tabs {
  position: relative;
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  border-radius: 14px;
  background: rgba(241, 245, 249, 0.92);
  border: 1px solid rgba(226, 232, 240, 0.9);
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
  pointer-events: none;
}

.segmented-slider.is-right {
  transform: translateX(100%);
}

.segmented-tab-btn {
  position: relative;
  z-index: 1;
  border: none;
  background: transparent;
  padding: 8px 16px;
  border-radius: 10px;
  font-size: 0.86rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: color 0.2s ease;
}

.segmented-tab-btn.active {
  color: #0071e3;
}

.tab-count-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 9999px;
  background: rgba(148, 163, 184, 0.18);
  color: #475569;
  transition: all 0.2s ease;
}

.segmented-tab-btn.active .tab-count-pill {
  background: rgba(0, 113, 227, 0.12);
  color: #0071e3;
}

/* Busca Instantânea */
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
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.85);
  font-size: 0.85rem;
  color: #0f172a;
  outline: none;
  transition: all 0.2s ease;
}

.workspace-search-input:focus {
  background: #ffffff;
  border-color: #0071e3;
  box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.14);
}

.btn-clear-search {
  position: absolute;
  right: 8px;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: rgba(226, 232, 240, 0.85);
  color: #475569;
  font-size: 0.95rem;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-clear-search:hover {
  background: #cbd5e1;
  color: #0f172a;
}

/* Sub-barra Contextual */
.workspace-subbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.75);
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
  gap: 6px;
  padding: 5px 11px;
  border-radius: 9999px;
  border: 1px solid rgba(226, 232, 240, 0.95);
  background: rgba(248, 250, 252, 0.85);
  color: #475569;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.chip-filter-btn:hover {
  background: #ffffff;
  border-color: #cbd5e1;
}

.chip-filter-btn.active {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #0071e3;
  font-weight: 700;
}

.chip-num {
  font-size: 0.72rem;
  opacity: 0.8;
}

.subbar-right-tools {
  display: flex;
  align-items: center;
  gap: 12px;
}

.workspace-hint {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 500;
}

.view-toggle-group {
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
  gap: 2px;
}

.view-toggle-btn {
  width: 28px;
  height: 26px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
}

.view-toggle-btn svg {
  width: 14px;
  height: 14px;
}

.view-toggle-btn.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

/* Transição entre Abas */
.workspace-tab-enter-active,
.workspace-tab-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.workspace-tab-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.workspace-tab-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* Skeleton Shimmer */
.skeleton-card {
  height: 142px;
  border-radius: 16px;
}

.skeleton-row {
  height: 54px;
  border-radius: 14px;
}

.shimmer {
  background: linear-gradient(
    90deg,
    rgba(241, 245, 249, 0.9) 25%,
    rgba(226, 232, 240, 0.7) 50%,
    rgba(241, 245, 249, 0.9) 75%
  );
  background-size: 200% 100%;
  animation: shimmerAnim 1.4s infinite linear;
}

@keyframes shimmerAnim {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* Erro Inline */
.inline-error-glass {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.84rem;
  font-weight: 600;
}

.btn-retry-inline {
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid #fca5a5;
  background: #ffffff;
  color: #b91c1c;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

/* GRADE COMPACTA DE SALAS (3 COLUNAS) */
.compact-rooms-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.compact-room-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(226, 232, 240, 0.9);
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.03);
  cursor: pointer;
  transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
  min-width: 0;
  overflow: hidden;
}

.compact-room-card:hover,
.compact-room-card:focus-visible {
  transform: translateY(-3px);
  background: #ffffff;
  border-color: rgba(147, 197, 253, 0.95);
  box-shadow: 0 12px 24px rgba(0, 113, 227, 0.1);
  outline: none;
}

.compact-room-card.is-live-card {
  border-color: rgba(134, 239, 172, 0.95);
  background: rgba(240, 253, 244, 0.55);
}

.room-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.71rem;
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
  border: 1px solid #cbd5e1;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #94a3b8;
}

.status-pill.is-active .status-dot {
  background: #16a34a;
  animation: liveSonar 1.6s infinite;
}

.type-pill {
  font-size: 0.72rem;
  font-weight: 600;
  color: #475569;
  background: rgba(241, 245, 249, 0.9);
  padding: 3px 8px;
  border-radius: 7px;
  white-space: nowrap;
}

.compact-room-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.room-fac-sub {
  margin: -6px 0 0 0;
  font-size: 0.76rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.compact-chips-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.mini-chip {
  font-size: 0.72rem;
  font-weight: 600;
  color: #475569;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 2px 7px;
  border-radius: 6px;
}

.mini-chip.chip-tea {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1d4ed8;
}

.mini-chip.chip-tdah {
  background: #fffbeb;
  border-color: #fde68a;
  color: #b45309;
}

.mini-chip.chip-sessoes {
  background: #f5f3ff;
  border-color: #ddd6fe;
  color: #6d28d9;
}

.room-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid rgba(226, 232, 240, 0.7);
}

.headset-tag {
  font-size: 0.73rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 7px;
}

.headset-tag.connected {
  background: #ecfdf5;
  color: #047857;
}

.headset-tag.pending {
  background: #fffbeb;
  color: #b45309;
}

.room-go-arrow {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0071e3;
  transition: transform 0.22s ease;
}

.compact-room-card:hover .room-go-arrow,
.compact-room-row:hover .room-go-arrow {
  transform: translateX(4px);
}

/* MODO LISTA COMPACTA DE SALAS */
.compact-rooms-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.compact-room-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 11px 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(226, 232, 240, 0.9);
  cursor: pointer;
  transition: all 0.2s ease;
}

.compact-room-row:hover,
.compact-room-row:focus-visible {
  background: #ffffff;
  border-color: rgba(147, 197, 253, 0.95);
  box-shadow: 0 6px 16px rgba(0, 113, 227, 0.08);
  outline: none;
}

.compact-room-row.is-live-row {
  border-color: rgba(134, 239, 172, 0.95);
  background: rgba(240, 253, 244, 0.55);
}

.row-main-info {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.row-status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #94a3b8;
  flex-shrink: 0;
}

.row-status-dot.is-active {
  background: #16a34a;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.2);
}

.row-title-stack {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.row-room-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-room-meta {
  font-size: 0.76rem;
  color: #64748b;
}

.row-badges-col {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.row-right-col {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

/* LISTA COMPACTA DE MEMBROS */
.compact-members-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.compact-member-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(226, 232, 240, 0.9);
  transition: all 0.2s ease;
}

.compact-member-row:hover {
  background: #ffffff;
  border-color: rgba(191, 219, 254, 0.9);
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.04);
}

.member-identity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.member-avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.88rem;
  font-weight: 800;
  flex-shrink: 0;
}

.member-avatar-circle.avatar-fac {
  background: linear-gradient(135deg, #059669, #10b981);
}

.member-avatar-circle.avatar-user {
  background: linear-gradient(135deg, #0071e3, #3b82f6);
}

.member-text-stack {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.member-row-name {
  font-size: 0.9rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.member-row-email {
  font-size: 0.77rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.member-row-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.member-role-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 9999px;
}

.member-role-pill.role-fac {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}

.member-role-pill.role-user {
  background: #eff6ff;
  color: #0071e3;
  border: 1px solid #bfdbfe;
}

.btn-copy-email {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 9px;
  border: 1px solid rgba(226, 232, 240, 0.95);
  background: rgba(248, 250, 252, 0.9);
  color: #475569;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-copy-email:hover {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #0f172a;
}

.btn-copy-email.is-copied {
  background: #ecfdf5;
  border-color: #86efac;
  color: #059669;
}

.copy-svg {
  width: 13px;
  height: 13px;
}

/* EMPTY STATE */
.empty-workspace-glass {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 36px 20px;
  gap: 8px;
  color: #64748b;
}

.empty-icon-circle {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: rgba(241, 245, 249, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  margin-bottom: 4px;
}

.empty-workspace-glass h4 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
}

.empty-workspace-glass p {
  margin: 0;
  font-size: 0.84rem;
}

/* PAGINAÇÃO */
.workspace-pagination-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 12px;
  border-top: 1px solid rgba(226, 232, 240, 0.75);
}

.pagination-summary {
  font-size: 0.79rem;
  color: #64748b;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 5px;
}

.page-nav-btn,
.page-num-btn {
  height: 30px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid rgba(226, 232, 240, 0.95);
  background: rgba(255, 255, 255, 0.9);
  color: #334155;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.page-num-btn {
  min-width: 30px;
  padding: 0 6px;
}

.page-nav-btn:hover:not(:disabled),
.page-num-btn:hover:not(.active) {
  background: #ffffff;
  border-color: #93c5fd;
  color: #0071e3;
}

.page-nav-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.page-num-btn.active {
  background: #0071e3;
  border-color: #0071e3;
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(0, 113, 227, 0.25);
}

.page-ellipsis {
  padding: 0 4px;
  color: #94a3b8;
  font-size: 0.85rem;
}

/* RESPONSIVIDADE */
@media (max-width: 1024px) {
  .kpi-bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .compact-rooms-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .bento-header {
    padding: 16px;
  }
  .bento-header-left {
    flex-basis: 100%;
    gap: 12px;
  }
  .bento-header-actions {
    width: 100%;
  }
  .bento-header-actions > * {
    flex: 1;
    justify-content: center;
  }
  .inst-welcome-title {
    font-size: 1.25rem;
  }
  .kpi-bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .kpi-bento-card {
    padding: 13px 14px;
  }
  .kpi-label {
    font-size: 0.7rem;
    line-height: 1.2;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .kpi-icon-box {
    width: 28px;
    height: 28px;
    border-radius: 8px;
  }
  .kpi-icon-box svg {
    width: 14px;
    height: 14px;
  }
  .kpi-number {
    font-size: 1.42rem;
  }
  .kpi-sub {
    font-size: 0.73rem;
    overflow-wrap: break-word;
  }
  .kpi-inline-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }
  .kpi-mini-btn {
    width: 100%;
    padding: 6px 8px;
    font-size: 0.74rem;
  }
  .live-sessions-banner {
    padding: 10px 12px;
  }
  .workspace-glass-panel {
    padding: 14px;
    border-radius: 18px;
  }
  .workspace-subbar {
    flex-direction: column;
    align-items: stretch;
  }
  .subbar-right-tools {
    justify-content: space-between;
  }
  .compact-rooms-grid {
    grid-template-columns: 1fr;
  }
  .segmented-tabs {
    width: 100%;
    min-width: 0;
  }
  .workspace-search-box {
    max-width: 100%;
    width: 100%;
  }
  .compact-room-row,
  .compact-member-row {
    flex-direction: column;
    align-items: flex-start;
  }
  .row-right-col,
  .member-row-actions {
    width: 100%;
    justify-content: space-between;
  }
  .workspace-pagination-bar {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .pagination-controls {
    flex-wrap: wrap;
    justify-content: center;
  }
}

@media (max-width: 380px) {
  .kpi-bento-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .inst-home,
  .kpi-bento-card,
  .shimmer,
  .live-dot,
  .kpi-pending-pill,
  .sonar-beacon,
  .status-pill.is-active .status-dot,
  .btn-refresh-glass.is-spinning .icon-svg {
    animation: none !important;
  }
  .segmented-slider,
  .workspace-tab-enter-active,
  .workspace-tab-leave-active,
  .compact-room-card,
  .kpi-bento-card {
    transition: none !important;
  }
}
</style>
