<template>
  <div class="user-home">
    <!-- 1. HEADER BENTO COMPACTO -->
    <header class="bento-header">
      <div class="bento-header-left">
        <div class="user-avatar-glass notranslate" translate="no" aria-hidden="true">
          {{ initials }}
        </div>
        <div class="header-titles">
          <div class="header-badge-row">
            <span class="role-badge-glass">
              <span class="pulse-dot"></span>
              <span>Professor / Participante</span>
            </span>
            <span v-if="nomeInstituicao" class="inst-pill-glass notranslate" translate="no">
              🏛️ {{ nomeInstituicao }}
            </span>
            <span
              v-if="ultimaAtualizacaoTexto"
              class="sync-status-pill"
              :class="{ 'is-syncing': refreshing }"
            >
              <span class="sync-dot"></span>
              <span>{{ refreshing ? 'Sincronizando...' : `Atualizado às ${ultimaAtualizacaoTexto}` }}</span>
            </span>
          </div>

          <h1 class="user-welcome-title">
            Olá,
            <span class="highlight-gradient notranslate" translate="no">
              {{ userData.nome || 'Participante' }}
            </span>
          </h1>
          <p class="user-welcome-sub">
            Acompanhe seu progresso em realidade virtual, salas disponíveis e turmas vinculadas.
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
          title="Atualizar salas e resultados"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          <span>Atualizar</span>
        </button>

        <router-link
          to="/meus-grupos-usuario"
          class="btn-secondary-glass"
          title="Ver minhas turmas e colegas"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <span>Meus Grupos</span>
        </router-link>

        <router-link
          to="/meus-resultados"
          class="btn-primary-gradient"
          title="Ver histórico detalhado e análises VR"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
          </svg>
          <span>Meus Resultados VR</span>
        </router-link>
      </div>
    </header>

    <!-- 2. BENTO GRID DE 4 KPIs DE PROGRESSO PESSOAL -->
    <section class="kpi-bento-grid" aria-label="Indicadores de aprendizagem">
      <!-- KPI 1: Progresso de Treinamento -->
      <button
        type="button"
        class="kpi-bento-card"
        :class="{ 'is-focused': abaAtiva === 'salas' }"
        style="--stagger-idx: 0"
        @click="focarSalas('todas')"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Progresso VR</span>
          <span class="kpi-icon-box emerald">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ taxaConclusao }}%</span>
          <span v-if="salasPendentesCount > 0" class="kpi-pending-pill">
            {{ salasPendentesCount }} {{ pluralizar(salasPendentesCount, 'pendente', 'pendentes') }}
          </span>
        </div>
        <div class="kpi-progress-track" aria-hidden="true">
          <div class="kpi-progress-fill" :style="{ width: `${taxaConclusao}%` }"></div>
        </div>
        <p class="kpi-sub">
          <template v-if="salasVR.length > 0">
            {{ salasConcluidasCount }} de {{ salasVR.length }} {{ pluralizar(salasVR.length, 'sala concluída', 'salas concluídas') }}
          </template>
          <template v-else>
            Nenhuma sala atribuída no momento
          </template>
        </p>
      </button>

      <!-- KPI 2: Sessões Concluídas -->
      <div class="kpi-bento-card kpi-static" style="--stagger-idx: 1">
        <div class="kpi-card-top">
          <span class="kpi-label">Sessões Concluídas</span>
          <span class="kpi-icon-box blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ minhasSessoesCount }}</span>
        </div>
        <p class="kpi-sub">
          Tempo total em VR: <strong>{{ formatarDuracao(tempoTotalVR) }}</strong>
        </p>
      </div>

      <!-- KPI 3: Ações Pedagógicas -->
      <router-link
        to="/meus-resultados"
        class="kpi-bento-card"
        style="--stagger-idx: 2"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Ações no VR</span>
          <span class="kpi-icon-box purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ totalIntentsVR }}</span>
        </div>
        <p class="kpi-sub kpi-link-sub">
          <span>Ver histórico completo</span>
          <span class="arrow-slide" aria-hidden="true">&rarr;</span>
        </p>
      </router-link>

      <!-- KPI 4: Minhas Turmas -->
      <button
        type="button"
        class="kpi-bento-card"
        :class="{ 'is-focused': abaAtiva === 'grupos' }"
        style="--stagger-idx: 3"
        @click="ativarAba('grupos')"
      >
        <div class="kpi-card-top">
          <span class="kpi-label">Minhas Turmas</span>
          <span class="kpi-icon-box amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-number">{{ grupos.length }}</span>
        </div>
        <p class="kpi-sub">
          <template v-if="salasPendentesCount > 0">
            {{ salasPendentesCount }} {{ pluralizar(salasPendentesCount, 'simulação pendente', 'simulações pendentes') }}
          </template>
          <template v-else-if="salasVR.length > 0">
            Todas as simulações em dia!
          </template>
          <template v-else>
            Visualizar colegas e orientadores
          </template>
        </p>
      </button>
    </section>

    <!-- 3. FAIXA CONDICIONAL DE SALAS ATIVAS NO MOMENTO -->
    <Transition name="live-banner">
      <section v-if="salasAtivasList.length > 0" class="live-sessions-banner" aria-label="Salas ativas para você agora">
        <div class="live-banner-left">
          <span class="sonar-beacon" aria-hidden="true"></span>
          <span class="live-banner-title">Sala ativa para você agora:</span>
        </div>
        <div class="live-pills-track">
          <button
            v-for="sala in salasAtivasList"
            :key="sala.id"
            type="button"
            class="live-room-pill notranslate"
            translate="no"
            @click="abrirModalSala(sala)"
          >
            <span class="live-pill-dot"></span>
            <span class="live-pill-name">{{ sala.roomName || 'Sala VR' }}</span>
            <span class="live-pill-arrow" aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </section>
    </Transition>

    <!-- 4. WORKSPACE UNIFICADO (ABAS DESLIZANTES + BUSCA + FILTROS + PAGINAÇÃO) -->
    <section class="workspace-glass-panel">
      <!-- Barra Superior: Segmented Control + Busca -->
      <div class="workspace-topbar">
        <div class="segmented-tabs" role="tablist" aria-label="Navegação do participante">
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
            <span class="tab-count-pill">{{ salasVR.length }}</span>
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
            <span class="tab-count-pill">{{ grupos.length }}</span>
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
            placeholder="Buscar sala VR ou turma..."
            aria-label="Pesquisar salas VR"
          />
          <input
            v-else
            v-model="buscaGrupos"
            type="text"
            class="workspace-search-input"
            placeholder="Buscar grupo ou facilitador..."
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
              Todas <span class="chip-num">{{ salasVR.length }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'pendentes' }]"
              @click="filtroSala = 'pendentes'"
            >
              Pendentes <span class="chip-num">{{ salasPendentesCount }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'concluidas' }]"
              @click="filtroSala = 'concluidas'"
            >
              Concluídas <span class="chip-num">{{ salasConcluidasCount }}</span>
            </button>
            <button
              type="button"
              :class="['chip-filter-btn', { active: filtroSala === 'ativas' }]"
              @click="filtroSala = 'ativas'"
            >
              Ao Vivo <span class="chip-num">{{ salasAtivasList.length }}</span>
            </button>
          </div>

          <div class="subbar-right-tools">
            <span class="workspace-hint">Clique em uma sala para ver tentativas e detalhes</span>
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
            Veja os colegas e o facilitador responsável por cada turma.
          </span>
          <router-link to="/meus-grupos-usuario" class="btn-subbar-cta">
            Abrir Página de Grupos &rarr;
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
            <h4>{{ salasVR.length === 0 ? 'Nenhuma sala VR agendada' : 'Nenhuma sala encontrada' }}</h4>
            <p v-if="buscaSalas || filtroSala !== 'todas'">
              Ajuste a busca ou remova o filtro ativo para visualizar outras salas.
            </p>
            <p v-else>
              Não há sessões de realidade virtual atribuídas a você ou aos seus grupos no momento.
            </p>
            <div v-if="buscaSalas || filtroSala !== 'todas'" class="empty-actions-row">
              <button type="button" class="btn-empty-secondary" @click="limparFiltrosSalas">
                Limpar filtros
              </button>
            </div>
          </div>

          <!-- Modo Grade Compacta -->
          <div v-else-if="modoVisualizacaoSalas === 'grid'" class="compact-cards-grid">
            <article
              v-for="sala in salasPaginadas"
              :key="sala.id"
              class="compact-room-card"
              :class="{ 'is-live-card': isSalaAtiva(sala), 'is-done-card': sala.jaFez && !isSalaAtiva(sala) }"
              tabindex="0"
              @click="abrirModalSala(sala)"
              @keydown.enter="abrirModalSala(sala)"
            >
              <div class="room-card-head">
                <div class="head-pills-left">
                  <span :class="['status-pill', isSalaAtiva(sala) ? 'is-active' : 'is-idle']">
                    <span class="status-dot"></span>
                    {{ isSalaAtiva(sala) ? 'Ao Vivo' : 'Inativa' }}
                  </span>
                  <span v-if="sala.jaFez" class="completion-pill completed">
                    ✓ Realizada ({{ sala.minhasSessoesCount }}x)
                  </span>
                  <span v-else class="completion-pill pending">
                    ⏳ Pendente
                  </span>
                </div>

                <span class="target-pill notranslate" translate="no" :title="sala.grupoNome || 'Individual'">
                  {{ sala.targetType === 'grupo' ? `👥 ${sala.grupoNome}` : '👤 Individual' }}
                </span>
              </div>

              <h4 class="compact-room-title notranslate" translate="no" :title="sala.roomName">
                {{ sala.roomName || 'Sala sem nome' }}
              </h4>

              <div class="compact-chips-row">
                <span class="mini-chip">Alunos: {{ getTotalAlunosSala(sala) }}</span>
                <span class="mini-chip">Mesas: {{ sala.numDesks || 0 }}</span>
                <span class="mini-chip">Layout: {{ getShapeName(sala.shape) }}</span>
                <span v-if="Number(sala.numTEA || 0) > 0" class="mini-chip chip-tea">🧩 {{ sala.numTEA }} TEA</span>
                <span v-if="Number(sala.numADHD || 0) > 0" class="mini-chip chip-tdah">⚡ {{ sala.numADHD }} TDAH</span>
              </div>

              <div class="room-card-foot">
                <span v-if="sala.ultimaSessao" class="attempt-foot-tag">
                  Última: {{ formatarData(sala.ultimaSessao.dataInicio, 'curto') }} &middot; {{ formatarDuracao(sala.ultimaSessao.duracaoSegundos) }}
                </span>
                <span v-else class="attempt-foot-pending">
                  Aguardando primeira sessão
                </span>
                <span class="room-go-link">
                  <span>Ver Detalhes</span>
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
              @click="abrirModalSala(sala)"
              @keydown.enter="abrirModalSala(sala)"
            >
              <div class="row-main-info">
                <span :class="['row-status-dot', isSalaAtiva(sala) ? 'is-active' : 'is-idle']"></span>
                <div class="row-title-stack">
                  <span class="row-room-name notranslate" translate="no">{{ sala.roomName || 'Sala sem nome' }}</span>
                  <span class="row-room-meta">
                    {{ getShapeName(sala.shape) }} &middot; {{ getTotalAlunosSala(sala) }} alunos &middot;
                    <span class="notranslate" translate="no">{{ sala.targetType === 'grupo' ? sala.grupoNome : 'Individual' }}</span>
                  </span>
                </div>
              </div>

              <div class="row-right-col">
                <span v-if="sala.jaFez" class="completion-pill completed">
                  ✓ {{ sala.minhasSessoesCount }}x
                </span>
                <span v-else class="completion-pill pending">
                  Pendente
                </span>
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
            <h4>{{ grupos.length === 0 ? 'Nenhum grupo vinculado' : 'Nenhum grupo encontrado' }}</h4>
            <p v-if="buscaGrupos">
              Nenhuma turma corresponde a "{{ buscaGrupos }}".
            </p>
            <p v-else>
              Você ainda não foi adicionado a nenhuma turma pelos facilitadores da instituição.
            </p>
          </div>

          <div v-else class="compact-cards-grid">
            <article
              v-for="grupo in gruposPaginados"
              :key="grupo.id"
              class="compact-group-card"
              tabindex="0"
              @click="abrirModalGrupo(grupo)"
              @keydown.enter="abrirModalGrupo(grupo)"
            >
              <div class="group-card-head">
                <span v-if="getSalasCountGrupo(grupo.id) > 0" class="mini-chip chip-vr-count">
                  🥽 {{ getSalasCountGrupo(grupo.id) }} {{ pluralizar(getSalasCountGrupo(grupo.id), 'sala VR', 'salas VR') }}
                </span>
                <span v-else class="group-active-pill">Turma ativa</span>
                <span class="member-count-pill">
                  {{ getParticipantesGrupo(grupo).length }} {{ pluralizar(getParticipantesGrupo(grupo).length, 'participante', 'participantes') }}
                </span>
              </div>

              <h4 class="compact-group-title notranslate" translate="no" :title="grupo.nome">
                {{ grupo.nome || 'Grupo sem nome' }}
              </h4>

              <div class="facilitador-line">
                <span class="f-label">Facilitador:</span>
                <span class="f-name notranslate" translate="no">{{ grupo.facilitadorNome || 'Orientador' }}</span>
              </div>

              <div class="group-card-foot">
                <div class="avatar-stack" aria-hidden="true">
                  <span
                    v-for="part in getParticipantesGrupo(grupo).slice(0, 4)"
                    :key="part.id || part.nome"
                    class="stack-avatar notranslate"
                    translate="no"
                  >
                    {{ getInitial(part.nome) }}
                  </span>
                  <span v-if="getParticipantesGrupo(grupo).length > 4" class="stack-more">
                    +{{ getParticipantesGrupo(grupo).length - 4 }}
                  </span>
                </div>
                <span class="room-go-link">
                  <span>Ver Turma</span>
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

    <!-- 5. MODAL APPLE GLASS DE DETALHES DA SALA VR E TENTATIVAS PESSOAIS -->
    <Teleport to="body">
      <Transition name="glass-modal">
        <div v-if="salaSelecionada" class="modal-overlay" @click="fecharModalSala">
          <div class="modal-glass-container modal-sala" role="dialog" aria-modal="true" aria-label="Detalhes da Sala VR" @click.stop>
            <div class="modal-header">
              <div class="modal-title-wrapper">
                <div class="modal-badges-top">
                  <span class="modal-tag">DETALHES DO AMBIENTE VR</span>
                  <span :class="['status-pill', isSalaAtiva(salaSelecionada) ? 'is-active' : 'is-idle']">
                    <span class="status-dot"></span>
                    {{ isSalaAtiva(salaSelecionada) ? 'Sala Ao Vivo' : 'Sala Inativa' }}
                  </span>
                  <span class="target-pill notranslate" translate="no">
                    {{ salaSelecionada.targetType === 'grupo' ? `👥 ${salaSelecionada.grupoNome}` : '👤 Individual' }}
                  </span>
                </div>
                <h3 class="modal-title notranslate" translate="no">{{ salaSelecionada.roomName || 'Sala VR' }}</h3>
              </div>
              <button type="button" class="close-btn" @click="fecharModalSala" aria-label="Fechar modal">&times;</button>
            </div>

            <div class="modal-body">
              <!-- Progresso Pessoal na Sala -->
              <div :class="['my-room-progress-box', { 'is-completed': salaSelecionada.jaFez }]">
                <div class="my-progress-header">
                  <span class="p-icon">{{ salaSelecionada.jaFez ? '🏆' : '⏳' }}</span>
                  <div class="p-texts">
                    <span class="p-title">
                      <template v-if="salaSelecionada.jaFez">
                        Você concluiu esta simulação {{ salaSelecionada.minhasSessoesCount }} {{ pluralizar(salaSelecionada.minhasSessoesCount, 'vez', 'vezes') }}
                      </template>
                      <template v-else>
                        Você ainda não realizou esta simulação VR
                      </template>
                    </span>
                    <span class="p-sub">
                      <template v-if="salaSelecionada.jaFez">
                        Tempo acumulado: {{ formatarDuracao(salaSelecionada.tempoTotalSala) }} &middot; {{ salaSelecionada.totalIntentsSala }} ações registradas.
                      </template>
                      <template v-else>
                        Quando o facilitador iniciar uma sessão com seu usuário no headset VR, suas métricas aparecerão aqui.
                      </template>
                    </span>
                  </div>
                </div>

                <div v-if="salaSelecionada.jaFez && salaSelecionada.minhasSessoes?.length > 0" class="my-sessions-in-room-list">
                  <div v-for="(sess, idx) in salaSelecionada.minhasSessoes" :key="sess.id || idx" class="my-mini-session-row">
                    <span class="attempt-badge">Tentativa #{{ salaSelecionada.minhasSessoes.length - idx }}</span>
                    <span class="attempt-date">{{ formatarData(sess.dataInicio) }}</span>
                    <span class="attempt-time">⏱️ {{ formatarDuracao(sess.duracaoSegundos) }}</span>
                    <span class="attempt-intents">⚡ {{ sess.totalIntents }} ações</span>
                  </div>

                  <router-link to="/meus-resultados" class="btn-link-my-results" @click="fecharModalSala">
                    Ver análise pedagógica completa &rarr;
                  </router-link>
                </div>
              </div>

              <!-- Cenário da Sala em Linguagem Clara -->
              <h4 class="section-subtitle">Cenário Pedagógico da Sala</h4>
              <div class="vr-specs-glass">
                <div class="spec-item">
                  <span class="spec-label">Layout da Sala</span>
                  <span class="spec-value">{{ getShapeName(salaSelecionada.shape) }}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Total de Alunos</span>
                  <span class="spec-value">
                    {{ getTotalAlunosSala(salaSelecionada) }}
                    <span class="spec-sub">({{ salaSelecionada.numBoys || 0 }} meninos &middot; {{ salaSelecionada.numGirls || 0 }} meninas)</span>
                  </span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Disposição das Mesas</span>
                  <span class="spec-value">
                    {{ salaSelecionada.numDesks || 0 }} mesas
                    <span v-if="Number(salaSelecionada.shape || 0) === 0 && salaSelecionada.rows && salaSelecionada.cols" class="spec-sub">
                      ({{ salaSelecionada.rows }}x{{ salaSelecionada.cols }})
                    </span>
                    <span v-else-if="Number(salaSelecionada.radius || 0) > 0" class="spec-sub">
                      (Raio {{ salaSelecionada.radius }}m)
                    </span>
                  </span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Perfis de Inclusão</span>
                  <span class="spec-value">
                    <template v-if="Number(salaSelecionada.numTEA || 0) > 0 || Number(salaSelecionada.numADHD || 0) > 0">
                      {{ salaSelecionada.numTEA || 0 }} TEA &middot; {{ salaSelecionada.numADHD || 0 }} TDAH
                    </template>
                    <template v-else>
                      Turma padrão
                    </template>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 6. MODAL APPLE GLASS DE DETALHES DO GRUPO -->
    <Teleport to="body">
      <Transition name="glass-modal">
        <div v-if="grupoSelecionado" class="modal-overlay" @click="fecharModalGrupo">
          <div class="modal-glass-container" role="dialog" aria-modal="true" aria-label="Detalhes do grupo" @click.stop>
            <div class="modal-header">
              <div class="modal-title-wrapper">
                <span class="modal-tag">DETALHES DA TURMA</span>
                <h3 class="modal-title notranslate" translate="no">{{ grupoSelecionado.nome }}</h3>
              </div>
              <button type="button" class="close-btn" @click="fecharModalGrupo" aria-label="Fechar modal">&times;</button>
            </div>

            <div class="modal-body">
              <div class="facilitador-hero-glass">
                <span class="f-label">Facilitador Responsável</span>
                <span class="f-hero-name notranslate" translate="no">
                  {{ grupoSelecionado.facilitadorNome || 'Orientador não informado' }}
                </span>
              </div>

              <div class="colegas-head-row">
                <h4 class="section-subtitle" style="margin: 0;">
                  Colegas de Turma ({{ participantesGrupoSelecionado.length }})
                </h4>
              </div>

              <div v-if="participantesGrupoSelecionado.length > 5" class="modal-search-box">
                <input
                  v-model="buscaColegasModal"
                  type="text"
                  class="modal-search-input"
                  placeholder="Filtrar colegas por nome ou e-mail..."
                />
              </div>

              <div v-if="colegasFiltradosModal.length > 0" class="participants-list-glass">
                <div
                  v-for="p in colegasFiltradosModal"
                  :key="p.id || p.email || p.nome"
                  class="member-item-glass"
                >
                  <div class="p-avatar-glass notranslate" translate="no">{{ getInitial(p.nome) }}</div>
                  <div class="p-info-glass">
                    <span class="p-name-glass notranslate" translate="no">{{ p.nome }}</span>
                    <span v-if="p.email" class="p-email-glass notranslate" translate="no">{{ p.email }}</span>
                  </div>
                </div>
              </div>
              <div v-else class="empty-modal-note">
                Nenhum colega encontrado para este filtro.
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { database } from '../../firebase'
import { ref as dbRef, get, query, orderByChild, equalTo } from 'firebase/database'
import {
  formatarData,
  formatarDuracao,
  isParticipantUser,
  pluralizar
} from '../../services/resultadosService'
import { isSalaAtiva, getTotalAlunosSala } from '../../utils/salaUtils'

const props = defineProps({
  userData: { type: Object, required: true }
})

// Dados
const nomeInstituicao = ref('')
const ultimaAtualizacaoTexto = ref('')
const refreshing = ref(false)

const grupos = ref([])
const loadingGrupos = ref(true)

const salasVR = ref([])
const loadingSalas = ref(true)

// Navegação & Filtros
const abaAtiva = ref('salas')
const buscaSalas = ref('')
const filtroSala = ref('todas')
const modoVisualizacaoSalas = ref('grid')
const paginaSalas = ref(1)

const buscaGrupos = ref('')
const paginaGrupos = ref(1)

// Modais
const salaSelecionada = ref(null)
const grupoSelecionado = ref(null)
const buscaColegasModal = ref('')

// Auxiliares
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

const getShapeName = (shape) => {
  const s = Number(shape ?? 0)
  if (s === 1) return 'Semicírculo'
  if (s === 2) return 'Circular'
  return 'Retangular'
}

const getParticipantesGrupo = (grupo) => {
  if (!grupo) return []
  if (Array.isArray(grupo.participantes)) return grupo.participantes
  if (grupo.participantes && typeof grupo.participantes === 'object') {
    return Object.values(grupo.participantes)
  }
  return []
}

const getSalasCountGrupo = (grupoId) => {
  return salasVR.value.filter(s => s.targetType === 'grupo' && s.targetId === grupoId).length
}

const usuarioPertenceAoGrupo = (grupo) => {
  if (!grupo || grupo.status === 'encerrado') return false
  const lista = getParticipantesGrupo(grupo)
  if (lista.some(p => isParticipantUser(p?.id, props.userData) || p?.id === props.userData.id)) {
    return true
  }
  if (grupo.membros && props.userData.id && grupo.membros[props.userData.id]) {
    return true
  }
  return false
}

// KPIs
const salasAtivasList = computed(() => salasVR.value.filter(s => isSalaAtiva(s)))
const salasConcluidasCount = computed(() => salasVR.value.filter(s => s.jaFez).length)
const salasPendentesCount = computed(() => salasVR.value.length - salasConcluidasCount.value)

const taxaConclusao = computed(() => {
  if (salasVR.value.length === 0) return 0
  return Math.round((salasConcluidasCount.value / salasVR.value.length) * 100)
})

const minhasSessoesCount = computed(() =>
  salasVR.value.reduce((acc, s) => acc + s.minhasSessoesCount, 0)
)

const tempoTotalVR = computed(() =>
  salasVR.value.reduce((acc, s) => acc + s.tempoTotalSala, 0)
)

const totalIntentsVR = computed(() =>
  salasVR.value.reduce((acc, s) => acc + s.totalIntentsSala, 0)
)

// Filtros & Paginação de Salas VR
const salasFiltradas = computed(() => {
  let lista = salasVR.value

  if (filtroSala.value === 'pendentes') {
    lista = lista.filter(s => !s.jaFez)
  } else if (filtroSala.value === 'concluidas') {
    lista = lista.filter(s => s.jaFez)
  } else if (filtroSala.value === 'ativas') {
    lista = lista.filter(s => isSalaAtiva(s))
  }

  const q = buscaSalas.value.trim().toLowerCase()
  if (q) {
    lista = lista.filter(s => {
      const nome = (s.roomName || '').toLowerCase()
      const grp = (s.grupoNome || '').toLowerCase()
      return nome.includes(q) || grp.includes(q)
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
  if (!q) return grupos.value
  return grupos.value.filter(g => {
    const nomeGrupo = (g.nome || '').toLowerCase()
    const nomeFac = (g.facilitadorNome || '').toLowerCase()
    return nomeGrupo.includes(q) || nomeFac.includes(q)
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

// Colegas no modal de grupo
const participantesGrupoSelecionado = computed(() => getParticipantesGrupo(grupoSelecionado.value))

const colegasFiltradosModal = computed(() => {
  const lista = participantesGrupoSelecionado.value
  const q = buscaColegasModal.value.trim().toLowerCase()
  if (!q) return lista
  return lista.filter(
    p =>
      (p.nome && p.nome.toLowerCase().includes(q)) ||
      (p.email && p.email.toLowerCase().includes(q))
  )
})

// Navegação do Workspace
const ativarAba = (aba) => {
  abaAtiva.value = aba
}

const focarSalas = (filtro = 'todas') => {
  abaAtiva.value = 'salas'
  filtroSala.value = filtro
}

const limparBuscaAtual = () => {
  if (abaAtiva.value === 'salas') buscaSalas.value = ''
  else buscaGrupos.value = ''
}

const limparFiltrosSalas = () => {
  buscaSalas.value = ''
  filtroSala.value = 'todas'
}

// Modais
const abrirModalSala = (sala) => {
  salaSelecionada.value = sala
}

const fecharModalSala = () => {
  salaSelecionada.value = null
}

const abrirModalGrupo = (grupo) => {
  grupoSelecionado.value = grupo
  buscaColegasModal.value = ''
}

const fecharModalGrupo = () => {
  grupoSelecionado.value = null
  buscaColegasModal.value = ''
}

// Carregamento Firebase
const carregarDados = async () => {
  try {
    let todosGrupos = {}

    if (props.userData.instituicaoId) {
      const [nomeFacSnap, nomeInstSnap, gruposSnap] = await Promise.all([
        get(dbRef(database, `instituicoes/${props.userData.instituicaoId}/nomeFaculdade`)),
        get(dbRef(database, `instituicoes/${props.userData.instituicaoId}/nomeInstituicao`)),
        get(dbRef(database, `instituicoes/${props.userData.instituicaoId}/grupos`))
      ])

      nomeInstituicao.value =
        (nomeFacSnap.exists() && nomeFacSnap.val()) ||
        (nomeInstSnap.exists() && nomeInstSnap.val()) ||
        'Instituição Vinculada'

      if (gruposSnap.exists()) {
        todosGrupos = gruposSnap.val()
      }
    } else {
      const gruposSnap = await get(dbRef(database, 'grupos'))
      if (gruposSnap.exists()) {
        todosGrupos = gruposSnap.val()
      }
    }

    const todosGruposMap = {}
    Object.keys(todosGrupos).forEach(key => {
      todosGruposMap[key] = { id: key, ...todosGrupos[key] }
    })

    const gruposAtivosDoUsuario = Object.values(todosGruposMap)
      .filter(g => usuarioPertenceAoGrupo(g))
      .sort((a, b) => new Date(b.criadoEm || 0) - new Date(a.criadoEm || 0))

    grupos.value = gruposAtivosDoUsuario
    loadingGrupos.value = false

    let todasSalas = {}
    if (props.userData.instituicaoId) {
      const qSalas = query(
        dbRef(database, 'classroom_configs'),
        orderByChild('instituicaoId'),
        equalTo(props.userData.instituicaoId)
      )
      const salasSnap = await get(qSalas)
      if (salasSnap.exists()) {
        todasSalas = salasSnap.val()
      }
    }

    const listaSalas = Object.keys(todasSalas)
      .map(key => {
        const raw = todasSalas[key]
        const minhasSessoes = []

        if (raw.Resultados && typeof raw.Resultados === 'object') {
          for (const sKey in raw.Resultados) {
            const sess = raw.Resultados[sKey]
            const pId = sess?.activeParticipantId || sess?.participantId || ''
            if (isParticipantUser(pId, props.userData)) {
              minhasSessoes.push({
                id: sKey,
                dataInicio: sess.dataInicio || sess.data || '',
                duracaoSegundos: Number(sess.duracaoSegundos || sess.duracao || 0),
                totalIntents: Number(sess.totalIntents || 0),
                intentsDetalhada: sess.intentsDetalhada || sess.intents || {}
              })
            }
          }
        }

        minhasSessoes.sort((a, b) => new Date(b.dataInicio || 0) - new Date(a.dataInicio || 0))

        const tempoTotalSala = minhasSessoes.reduce((acc, s) => acc + s.duracaoSegundos, 0)
        const totalIntentsSala = minhasSessoes.reduce((acc, s) => acc + s.totalIntents, 0)
        const grupoVinculado = raw.targetType === 'grupo' ? todosGruposMap[raw.targetId] : null

        return {
          id: key,
          ...raw,
          grupoNome: grupoVinculado?.nome || (raw.targetType === 'grupo' ? 'Turma vinculada' : 'Individual'),
          minhasSessoes,
          minhasSessoesCount: minhasSessoes.length,
          jaFez: minhasSessoes.length > 0,
          tempoTotalSala,
          totalIntentsSala,
          ultimaSessao: minhasSessoes[0] || null
        }
      })
      .filter(s => {
        if (s.targetType === 'aluno' && isParticipantUser(s.targetId, props.userData)) {
          return true
        }
        if (s.targetType === 'grupo' && gruposAtivosDoUsuario.some(g => g.id === s.targetId)) {
          return true
        }
        // Preserva acesso visual a salas nas quais o usuário já concluiu sessões (mesmo se o grupo foi encerrado)
        return s.minhasSessoesCount > 0
      })
      .sort((a, b) => {
        const aAtiva = isSalaAtiva(a) ? 1 : 0
        const bAtiva = isSalaAtiva(b) ? 1 : 0
        if (aAtiva !== bAtiva) return bAtiva - aAtiva

        const aPendente = a.jaFez ? 0 : 1
        const bPendente = b.jaFez ? 0 : 1
        if (aPendente !== bPendente) return bPendente - aPendente

        return new Date(b.criadoEm || 0) - new Date(a.criadoEm || 0)
      })

    salasVR.value = listaSalas
    ultimaAtualizacaoTexto.value = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    console.error('Erro ao buscar dados do usuário:', error)
  } finally {
    loadingGrupos.value = false
    loadingSalas.value = false
  }
}

const forcarAtualizacao = async () => {
  if (refreshing.value) return
  refreshing.value = true
  try {
    await carregarDados()
  } finally {
    refreshing.value = false
  }
}

onMounted(() => {
  carregarDados()
})
</script>

<style scoped>
.user-home {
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

.user-avatar-glass {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  background: linear-gradient(135deg, #0071e3 0%, #0ea5e9 52%, #10b981 100%);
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

.inst-pill-glass {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 600;
  background: rgba(236, 253, 245, 0.95);
  border: 1px solid rgba(167, 243, 208, 0.95);
  color: #047857;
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

.user-welcome-title {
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

.user-welcome-sub {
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

.btn-refresh-glass {
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(203, 213, 225, 0.85);
  color: #334155;
}

.btn-refresh-glass:hover:not(:disabled) {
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

.kpi-bento-card.kpi-static {
  cursor: default;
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

.kpi-bento-card:not(.kpi-static):hover {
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
  align-items: center;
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

.kpi-pending-pill {
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 0.71rem;
  font-weight: 700;
  background: #fef3c7;
  border: 1px solid #fde68a;
  color: #b45309;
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
  background: linear-gradient(90deg, #0071e3 0%, #10b981 100%);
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

/* 3. LIVE STRIP */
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
}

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
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #0071e3;
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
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

.compact-room-card.is-done-card {
  border-color: rgba(167, 243, 208, 0.85);
}

.room-card-head,
.group-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.head-pills-left {
  display: flex;
  align-items: center;
  gap: 6px;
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
  border: 1px solid #e2e8f0;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.completion-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.71rem;
  font-weight: 700;
}

.completion-pill.completed {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

.completion-pill.pending {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid #fde68a;
}

.target-pill {
  max-width: 145px;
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

.attempt-foot-tag {
  font-size: 0.75rem;
  font-weight: 700;
  color: #047857;
}

.attempt-foot-pending {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
}

.room-go-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #0071e3;
}

/* Lista Compacta */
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

.row-right-col {
  display: flex;
  align-items: center;
  gap: 8px;
}

.room-go-arrow {
  font-weight: 800;
  color: #0071e3;
}

/* Grupos Cards */
.group-active-pill {
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.71rem;
  font-weight: 700;
  background: #dcfce7;
  color: #15803d;
  border: 1px solid #86efac;
}

.member-count-pill {
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.71rem;
  font-weight: 700;
  background: #f1f5f9;
  color: #334155;
  border: 1px solid #e2e8f0;
}

.facilitador-line {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  min-width: 0;
}

.f-label {
  color: #64748b;
  font-weight: 500;
}

.f-name {
  color: #0f172a;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  margin-top: 10px;
}

.btn-empty-secondary {
  padding: 8px 16px;
  border-radius: 10px;
  background: #ffffff;
  color: #334155;
  border: 1px solid #cbd5e1;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

/* 5 & 6. MODAIS APPLE GLASS */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2100;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.modal-glass-container {
  width: 100%;
  max-width: 520px;
  max-height: 88dvh;
  overflow-y: auto;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 24px 50px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
}

.modal-glass-container.modal-sala {
  max-width: 580px;
}

.modal-header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.modal-title-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.modal-badges-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.modal-tag {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.7px;
  color: #0071e3;
}

.modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  color: #0f172a;
  word-break: break-word;
}

.close-btn {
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

.modal-body {
  padding: 20px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.my-room-progress-box {
  padding: 16px;
  border-radius: 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.my-room-progress-box.is-completed {
  background: rgba(236, 253, 245, 0.85);
  border-color: rgba(167, 243, 208, 0.95);
}

.my-progress-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.p-icon {
  font-size: 1.45rem;
  line-height: 1;
}

.p-texts {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.p-title {
  font-size: 0.94rem;
  font-weight: 800;
  color: #0f172a;
}

.p-sub {
  font-size: 0.8rem;
  color: #475569;
  line-height: 1.4;
}

.my-sessions-in-room-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.my-mini-session-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(203, 213, 225, 0.7);
  font-size: 0.78rem;
}

.attempt-badge {
  font-weight: 800;
  color: #047857;
}

.attempt-date {
  color: #475569;
}

.attempt-time,
.attempt-intents {
  font-weight: 700;
  color: #0f172a;
}

.btn-link-my-results {
  margin-top: 4px;
  align-self: flex-start;
  font-size: 0.82rem;
  font-weight: 700;
  color: #0071e3;
  text-decoration: none;
}

.section-subtitle {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 800;
  color: #0f172a;
}

.vr-specs-glass {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.spec-item {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #64748b;
}

.spec-value {
  font-size: 0.9rem;
  font-weight: 800;
  color: #0f172a;
}

.spec-sub {
  display: block;
  font-size: 0.74rem;
  font-weight: 500;
  color: #64748b;
  margin-top: 2px;
}

.facilitador-hero-glass {
  padding: 14px 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #eff6ff, #ecfdf5);
  border: 1px solid #bfdbfe;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.f-hero-name {
  font-size: 1rem;
  font-weight: 800;
  color: #0f172a;
}

.modal-search-box {
  width: 100%;
}

.modal-search-input {
  width: 100%;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  font-size: 0.85rem;
  outline: none;
}

.participants-list-glass {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
}

.member-item-glass {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.p-avatar-glass {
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

.p-info-glass {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.p-name-glass {
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p-email-glass {
  font-size: 0.74rem;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-modal-note {
  padding: 16px;
  text-align: center;
  font-size: 0.84rem;
  color: #64748b;
}

/* Transições */
.workspace-tab-enter-active,
.workspace-tab-leave-active,
.glass-modal-enter-active,
.glass-modal-leave-active,
.live-banner-enter-active,
.live-banner-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.workspace-tab-enter-from,
.workspace-tab-leave-to,
.glass-modal-enter-from,
.glass-modal-leave-to,
.live-banner-enter-from,
.live-banner-leave-to {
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

  .user-welcome-title {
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

  .vr-specs-glass {
    grid-template-columns: 1fr;
  }

  .bento-header-actions {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .btn-primary-gradient {
    grid-column: 1 / -1;
  }

  .btn-refresh-glass,
  .btn-secondary-glass,
  .btn-primary-gradient {
    justify-content: center;
    padding: 9px 10px;
    font-size: 0.8rem;
  }
}

@media (max-width: 480px) {
  .bento-header-left {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .user-avatar-glass {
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

  .modal-header,
  .modal-body {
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
  .user-home,
  .kpi-bento-card,
  .sonar-beacon,
  .shimmer::after,
  .btn-refresh-glass.is-spinning .icon-svg {
    animation: none !important;
  }
}
</style>
