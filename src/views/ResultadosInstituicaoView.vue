<style scoped src="../css/HomeView.css"></style>

<template>
  <div class="home-layout">
    <div class="animated-background"></div>

    <TopNavbar :user-data="userData" />

    <main class="main-content">
      <div v-if="isLoading" class="loading-state stagger-in">
        <div class="spinner"></div>
        <p>Carregando relatórios e análise de dados VR...</p>
      </div>

      <div v-else class="analytics-page">
        <!-- 1. HEADER BENTO + EXPORTAÇÃO CIENTÍFICA -->
        <header class="bento-header">
          <div class="bento-header-top">
            <div class="bento-header-left">
              <div class="inst-avatar-glass notranslate" translate="no" aria-hidden="true">
                {{ initials }}
              </div>
              <div class="header-titles">
                <span class="role-badge-glass">
                  <span class="pulse-dot"></span>
                  <span>Analytics Científico VR</span>
                </span>
                <h1 class="inst-welcome-title">Análise de Dados & Desempenho VR</h1>
                <p class="inst-welcome-sub">
                  <span class="notranslate" translate="no">
                    {{ userData.nomeInstituicao || userData.nomeFaculdade || 'Instituição' }}
                  </span>
                  &middot; Extraia padrões pedagógicos, ritmo de intervenções e comparativos de cenários.
                </p>
              </div>
            </div>

            <div class="bento-header-actions">
              <button
                type="button"
                class="btn-action-glass"
                :class="{ 'is-spinning': refreshing }"
                :disabled="refreshing"
                @click="atualizarDados"
                title="Recarregar dados do Firebase"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
                  <polyline points="23 4 23 10 17 10"></polyline>
                  <polyline points="1 20 1 14 7 14"></polyline>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                </svg>
                <span>Atualizar</span>
              </button>

              <button
                type="button"
                class="btn-action-glass"
                :disabled="metricasFiltradas.sessoesTodas.length === 0"
                @click="exportarCSV(true)"
                title="Exportar dataset anonimizado (PART_001, FAC_01) para pesquisa científica e conformidade LGPD"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
                <span>CSV Anonimizado</span>
              </button>

              <button
                type="button"
                class="btn-primary-gradient"
                :disabled="metricasFiltradas.sessoesTodas.length === 0"
                @click="exportarCSV(false)"
                title="Exportar relatório completo das sessões filtradas em CSV"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                <span>Exportar CSV</span>
              </button>
            </div>
          </div>

          <!-- BARRA DE FILTROS GLOBAIS (CROSS-FILTERING REAL) -->
          <div class="global-filters-bar">
            <div class="filter-field">
              <label for="f-periodo">Período</label>
              <select id="f-periodo" v-model="filtroPeriodo" class="filter-select">
                <option value="all">Todo o período</option>
                <option value="7">Últimos 7 dias</option>
                <option value="30">Últimos 30 dias</option>
                <option value="90">Últimos 90 dias</option>
              </select>
            </div>

            <div class="filter-field">
              <label for="f-fac">Facilitador</label>
              <select id="f-fac" v-model="filtroFacId" class="filter-select">
                <option value="">Todos os facilitadores</option>
                <option
                  v-for="fac in opcoesFacilitadores"
                  :key="fac.id"
                  :value="fac.id"
                  class="notranslate"
                  translate="no"
                >
                  {{ fac.nome }}
                </option>
              </select>
            </div>

            <div class="filter-field">
              <label for="f-sala">Sala VR</label>
              <select id="f-sala" v-model="filtroSalaId" class="filter-select">
                <option value="">Todas as salas</option>
                <option
                  v-for="s in opcoesSalas"
                  :key="s.id"
                  :value="s.id"
                  class="notranslate"
                  translate="no"
                >
                  {{ s.roomName }}
                </option>
              </select>
            </div>

            <div class="filter-field">
              <label for="f-cenario">Perfil do Cenário</label>
              <select id="f-cenario" v-model="filtroPerfilCenario" class="filter-select">
                <option value="all">Todos os cenários</option>
                <option value="TEA + TDAH">TEA + TDAH</option>
                <option value="Com TEA">Com TEA</option>
                <option value="Com TDAH">Com TDAH</option>
                <option value="Padrão">Padrão</option>
              </select>
            </div>

            <button
              v-if="filtroIntentAtivo"
              type="button"
              class="active-intent-chip"
              @click="filtroIntentAtivo = ''"
              title="Remover filtro de intervenção"
            >
              <span>Ação: <strong>{{ filtroIntentAtivo }}</strong></span>
              <span aria-hidden="true">&times;</span>
            </button>

            <button
              v-if="temFiltroGlobalAtivo"
              type="button"
              class="btn-clear-global"
              @click="limparFiltrosGlobais"
            >
              Limpar filtros
            </button>
          </div>

          <!-- ABAS PRINCIPAIS -->
          <nav class="analytics-segmented-nav" role="tablist" aria-label="Seções de análise">
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'analise'"
              :class="['seg-nav-btn', { active: activeTab === 'analise' }]"
              @click="activeTab = 'analise'"
            >
              <span>Painel Analítico</span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'sessoes'"
              :class="['seg-nav-btn', { active: activeTab === 'sessoes' }]"
              @click="activeTab = 'sessoes'"
            >
              <span>Explorador de Sessões</span>
              <span class="seg-count">{{ metricasFiltradas.sessoesTodas.length }}</span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'salas'"
              :class="['seg-nav-btn', { active: activeTab === 'salas' }]"
              @click="activeTab = 'salas'"
            >
              <span>Salas VR</span>
              <span class="seg-count">{{ metricasFiltradas.salas.length }}</span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'participantes'"
              :class="['seg-nav-btn', { active: activeTab === 'participantes' }]"
              @click="activeTab = 'participantes'"
            >
              <span>Participantes</span>
              <span class="seg-count">{{ metricasFiltradas.alunosList.length }}</span>
            </button>
          </nav>
        </header>

        <!-- 2. FAIXA DE INSIGHTS EXECUTIVOS AUTOMÁTICOS -->
        <section v-if="insightsAutomaticos.length > 0" class="insights-strip" aria-label="Síntese analítica">
          <div v-for="ins in insightsAutomaticos" :key="ins.titulo" class="insight-pill-card">
            <span class="insight-icon">{{ ins.icon }}</span>
            <div class="insight-texts">
              <span class="insight-kicker">{{ ins.titulo }}</span>
              <span class="insight-value">{{ ins.texto }}</span>
            </div>
          </div>
        </section>

        <!-- 3. KPI BENTO GRID -->
        <section class="kpi-bento-grid" aria-label="Indicadores principais">
          <div class="kpi-bento-card">
            <div class="kpi-card-top">
              <span class="kpi-label">Simulações Concluídas</span>
              <span class="kpi-icon-box emerald">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
              </span>
            </div>
            <span class="kpi-number">{{ metricasFiltradas.kpis.totalSessoes }}</span>
            <p class="kpi-sub">
              {{ metricasFiltradas.kpis.totalAlunosParticipantes }}
              {{ pluralizar(metricasFiltradas.kpis.totalAlunosParticipantes, 'participante único', 'participantes únicos') }}
              &middot; {{ salasComSessoesCount }} {{ pluralizar(salasComSessoesCount, 'sala ativa', 'salas ativas') }}
            </p>
          </div>

          <div class="kpi-bento-card">
            <div class="kpi-card-top">
              <span class="kpi-label">Tempo de Imersão</span>
              <span class="kpi-icon-box purple">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </span>
            </div>
            <span class="kpi-number">{{ metricasFiltradas.kpis.tempoTotalFormatado }}</span>
            <p class="kpi-sub">Média de {{ metricasFiltradas.kpis.tempoMedioFormatado }} por simulação</p>
          </div>

          <div class="kpi-bento-card">
            <div class="kpi-card-top">
              <span class="kpi-label">Intervenções Registradas</span>
              <span class="kpi-icon-box amber">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
              </span>
            </div>
            <span class="kpi-number">{{ metricasFiltradas.kpis.totalIntentsGeral }}</span>
            <p class="kpi-sub">
              Ritmo médio de <strong>{{ metricasFiltradas.kpis.acoesPorMinutoMedio }}</strong> ações/min
            </p>
          </div>

          <div class="kpi-bento-card">
            <div class="kpi-card-top">
              <span class="kpi-label">Manejo Positivo</span>
              <span class="kpi-icon-box blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </span>
            </div>
            <span class="kpi-number">{{ metricasFiltradas.kpis.indicePositivoPct }}%</span>
            <p class="kpi-sub">
              Acolhimento + Mediação &middot; {{ metricasFiltradas.kpis.indiceContencaoPct }}% contenção
            </p>
          </div>
        </section>

        <!-- ============================================================ -->
        <!-- ABA 1: PAINEL ANALÍTICO                                      -->
        <!-- ============================================================ -->
        <Transition name="tab-fade" mode="out-in">
          <section v-if="activeTab === 'analise'" key="aba-analise" class="tab-content-stack">
            <div class="charts-bento-grid">
              <div class="glass-panel">
                <div class="card-head-flex">
                  <div>
                    <h3 class="card-title">Perfil Pedagógico & Intervenções</h3>
                    <p class="card-sub">Distribuição por dimensão pedagógica e ações mais frequentes.</p>
                  </div>
                  <span class="pill-counter">
                    {{ metricasFiltradas.kpis.totalIntentsGeral }}
                    {{ pluralizar(metricasFiltradas.kpis.totalIntentsGeral, 'ação', 'ações') }}
                  </span>
                </div>
                <IntentsDonutChart
                  :items="metricasFiltradas.intentsGlobaisList"
                  :categorias="metricasFiltradas.categoriasGlobais"
                  :total="metricasFiltradas.kpis.totalIntentsGeral"
                  :selected-intent="filtroIntentAtivo"
                  @select-intent="toggleFiltroIntent"
                />
              </div>

              <div class="glass-panel">
                <div class="card-head-flex">
                  <div>
                    <h3 class="card-title">Evolução Temporal</h3>
                    <p class="card-sub">Volume diário de simulações, intervenções e tempo em VR.</p>
                  </div>
                  <span class="pill-counter">
                    {{ metricasFiltradas.kpis.totalSessoes }}
                    {{ pluralizar(metricasFiltradas.kpis.totalSessoes, 'sessão', 'sessões') }}
                  </span>
                </div>
                <TimelineActivityChart :series="metricasFiltradas.timelineSeries" />
              </div>

              <div class="glass-panel">
                <div class="card-head-flex">
                  <div>
                    <h3 class="card-title">Desempenho por Facilitador</h3>
                    <p class="card-sub">Clique em um facilitador para filtrar todo o painel.</p>
                  </div>
                  <span class="pill-counter">
                    {{ metricasFiltradas.facilitadoresList.length }}
                    {{ pluralizar(metricasFiltradas.facilitadoresList.length, 'facilitador', 'facilitadores') }}
                  </span>
                </div>
                <FacilitatorsBarChart
                  :facilitadores="metricasFiltradas.facilitadoresList"
                  :selected-id="filtroFacId"
                  @select-facilitador="toggleFiltroFacilitador"
                />
              </div>

              <div class="glass-panel">
                <div class="card-head-flex">
                  <div>
                    <h3 class="card-title">Taxa de Conclusão por Sala VR</h3>
                    <p class="card-sub">Proporção de participantes vinculados que concluíram a simulação.</p>
                  </div>
                  <span class="pill-counter">
                    {{ metricasFiltradas.salas.length }}
                    {{ pluralizar(metricasFiltradas.salas.length, 'sala', 'salas') }}
                  </span>
                </div>
                <RoomEngagementProgress
                  :salas="metricasFiltradas.salas"
                  @select-sala="abrirModalSala"
                />
              </div>
            </div>

            <!-- Comparativo por Perfil de Cenário (TEA / TDAH / Padrão) -->
            <div v-if="metricasFiltradas.comparativoCenarios.length > 0" class="glass-panel">
              <div class="card-head-flex">
                <div>
                  <h3 class="card-title">Comparativo por Perfil de Cenário (TEA & TDAH)</h3>
                  <p class="card-sub">
                    Compare duração média, densidade de intervenções e manejo positivo conforme a composição da turma virtual.
                  </p>
                </div>
                <span class="pill-counter">
                  {{ metricasFiltradas.comparativoCenarios.length }}
                  {{ pluralizar(metricasFiltradas.comparativoCenarios.length, 'perfil', 'perfis') }}
                </span>
              </div>

              <div class="scenarios-compare-grid">
                <div
                  v-for="cen in metricasFiltradas.comparativoCenarios"
                  :key="cen.perfil"
                  class="scenario-compare-card"
                >
                  <div class="sc-head">
                    <span :class="['sc-badge', getClassePerfilCenario(cen.perfil)]">{{ cen.perfil }}</span>
                    <span class="sc-sessions">
                      {{ cen.totalSessoes }} {{ pluralizar(cen.totalSessoes, 'sessão', 'sessões') }}
                    </span>
                  </div>

                  <div class="sc-metrics-grid">
                    <div class="sc-metric">
                      <strong>{{ cen.tempoMedioFormatado }}</strong>
                      <span>Tempo médio</span>
                    </div>
                    <div class="sc-metric">
                      <strong>{{ cen.mediaAcoesPorSessao }}</strong>
                      <span>Ações / sessão</span>
                    </div>
                    <div class="sc-metric">
                      <strong>{{ cen.acoesPorMinuto }}/min</strong>
                      <span>Ritmo médio</span>
                    </div>
                    <div class="sc-metric">
                      <strong class="positive-pct">{{ cen.indicePositivoPct }}%</strong>
                      <span>Manejo positivo</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- ============================================================ -->
          <!-- ABA 2: EXPLORADOR DE SESSÕES                                 -->
          <!-- ============================================================ -->
          <section v-else-if="activeTab === 'sessoes'" key="aba-sessoes" class="tab-content-stack">
            <div class="glass-panel">
              <div class="panel-toolbar">
                <div>
                  <h3 class="card-title">Explorador de Sessões VR</h3>
                  <p class="card-sub">Clique em qualquer sessão para inspecionar o perfil pedagógico e todas as ações.</p>
                </div>
                <div class="toolbar-right-filters">
                  <select v-model="ordemSessoes" class="filter-select-sm" aria-label="Ordenar sessões">
                    <option value="recentes">Mais recentes</option>
                    <option value="duracao">Maior duração</option>
                    <option value="acoes">Mais intervenções</option>
                    <option value="ritmo">Maior ritmo (ações/min)</option>
                  </select>

                  <div class="search-input-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-svg">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                      v-model="buscaSessoes"
                      type="text"
                      placeholder="Buscar por participante, sala, facilitador ou ação..."
                      class="search-input-glass"
                    />
                  </div>
                </div>
              </div>

              <div v-if="sessoesPaginadas.length > 0" class="compact-rows-list">
                <button
                  v-for="sessao in sessoesPaginadas"
                  :key="sessao.id"
                  type="button"
                  class="compact-session-row"
                  @click="abrirModalSessao(sessao)"
                >
                  <div class="sess-col-user">
                    <div class="row-avatar-sm notranslate" translate="no">{{ sessao.alunoAvatar }}</div>
                    <div class="row-text-stack">
                      <span class="row-primary-txt notranslate" translate="no">{{ sessao.alunoNome }}</span>
                      <span class="row-secondary-txt">
                        <span class="notranslate" translate="no">{{ sessao.salaNome }}</span>
                        &middot;
                        <span class="notranslate" translate="no">{{ sessao.facilitadorNome }}</span>
                      </span>
                    </div>
                  </div>

                  <div class="sess-col-scenario">
                    <span :class="['sc-badge-sm', getClassePerfilCenario(sessao.perfilCenario)]">
                      {{ sessao.perfilCenario }}
                    </span>
                    <span
                      v-if="sessao.categoriaPredominante"
                      class="cat-pred-pill"
                      :style="{
                        backgroundColor: sessao.categoriaPredominante.bg,
                        color: sessao.categoriaPredominante.color
                      }"
                    >
                      {{ sessao.categoriaPredominante.shortLabel }}
                    </span>
                  </div>

                  <div class="sess-col-intents">
                    <template v-if="sessao.intentsArray.length > 0">
                      <span
                        v-for="int in sessao.intentsArray.slice(0, 2)"
                        :key="int.label"
                        class="mini-intent-pill"
                        :style="{ backgroundColor: int.bg, color: int.color, borderColor: int.color + '40' }"
                      >
                        {{ int.icon }} {{ int.label }}: <strong>{{ int.quantidade }}x</strong>
                      </span>
                      <span v-if="sessao.intentsArray.length > 2" class="more-intents-tag">
                        +{{ sessao.intentsArray.length - 2 }}
                      </span>
                    </template>
                    <span v-else class="no-intents-muted">Sem intervenções</span>
                  </div>

                  <div class="sess-col-meta">
                    <span class="duration-pill">⏱️ {{ sessao.duracaoFormatada }}</span>
                    <span class="rate-pill">{{ sessao.acoesPorMinuto }}/min</span>
                    <span class="date-muted">{{ formatarData(sessao.dataInicio) }}</span>
                    <span class="row-arrow">&rarr;</span>
                  </div>
                </button>
              </div>

              <div v-else class="empty-workspace">
                <span>🎮</span>
                <p>Nenhuma simulação encontrada com os critérios selecionados.</p>
              </div>

              <footer v-if="sessoesBuscadas.length > 0" class="pagination-bar">
                <span class="pagination-info">
                  Mostrando <strong>{{ faixaSessoes.inicio }}–{{ faixaSessoes.fim }}</strong> de
                  <strong>{{ sessoesBuscadas.length }}</strong>
                  {{ pluralizar(sessoesBuscadas.length, 'sessão', 'sessões') }}
                </span>
                <div v-if="totalPaginasSessoes > 1" class="pagination-btns">
                  <button type="button" class="pg-btn" :disabled="paginaSessoes === 1" @click="paginaSessoes--">
                    &lsaquo; Anterior
                  </button>
                  <span class="pg-status">{{ paginaSessoes }} / {{ totalPaginasSessoes }}</span>
                  <button
                    type="button"
                    class="pg-btn"
                    :disabled="paginaSessoes === totalPaginasSessoes"
                    @click="paginaSessoes++"
                  >
                    Próxima &rsaquo;
                  </button>
                </div>
              </footer>
            </div>
          </section>

          <!-- ============================================================ -->
          <!-- ABA 3: SALAS VR                                              -->
          <!-- ============================================================ -->
          <section v-else-if="activeTab === 'salas'" key="aba-salas" class="tab-content-stack">
            <div class="glass-panel">
              <div class="panel-toolbar">
                <div>
                  <h3 class="card-title">Salas de Aula VR & Turmas</h3>
                  <p class="card-sub">Configuração 3D, composição TEA/TDAH e conclusão por ambiente virtual.</p>
                </div>
                <div class="toolbar-right-filters">
                  <div class="filter-chips-bar">
                    <button
                      type="button"
                      :class="['f-chip', { active: filtroSalaStatus === 'todas' }]"
                      @click="filtroSalaStatus = 'todas'"
                    >
                      Todas ({{ metricasFiltradas.salas.length }})
                    </button>
                    <button
                      type="button"
                      :class="['f-chip', { active: filtroSalaStatus === 'com-sessoes' }]"
                      @click="filtroSalaStatus = 'com-sessoes'"
                    >
                      Com sessões ({{ salasComSessoesCount }})
                    </button>
                    <button
                      type="button"
                      :class="['f-chip', { active: filtroSalaStatus === 'sem-sessoes' }]"
                      @click="filtroSalaStatus = 'sem-sessoes'"
                    >
                      Sem sessões ({{ metricasFiltradas.salas.length - salasComSessoesCount }})
                    </button>
                  </div>

                  <div class="search-input-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-svg">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                      v-model="buscaSala"
                      type="text"
                      placeholder="Buscar sala, turma ou facilitador..."
                      class="search-input-glass"
                    />
                  </div>
                </div>
              </div>

              <div v-if="salasPaginadas.length > 0" class="salas-compact-grid">
                <article v-for="sala in salasPaginadas" :key="sala.id" class="sala-compact-card">
                  <div class="sala-c-head">
                    <div class="sala-c-titles">
                      <div class="sala-c-badges">
                        <span class="badge-target">
                          {{ sala.targetType === 'grupo' ? '👥 Turma: ' : '👤 Individual: ' }}
                          <strong class="notranslate" translate="no">{{ sala.nomeAlvo }}</strong>
                        </span>
                        <span :class="['sc-badge-sm', getClassePerfilCenario(sala.perfilCenario)]">
                          {{ sala.perfilCenario }}
                        </span>
                        <span v-if="sala.grupoEncerrado" class="badge-archived">Grupo encerrado</span>
                      </div>
                      <h4 class="sala-c-name notranslate" translate="no" :title="sala.roomName">{{ sala.roomName }}</h4>
                      <span class="sala-c-meta">
                        Orientador: <strong class="notranslate" translate="no">{{ sala.facilitadorNome }}</strong>
                        &middot; {{ getShapeName(sala.shape) }} ({{ sala.numDesks || 0 }} mesas)
                      </span>
                    </div>

                    <div class="sala-c-pct-box">
                      <span class="sala-c-pct">{{ sala.taxaConclusao || 0 }}%</span>
                      <span class="sala-c-pct-lbl">conclusão</span>
                    </div>
                  </div>

                  <div class="sala-c-progress-track">
                    <div class="sala-c-progress-fill" :style="{ width: `${sala.taxaConclusao || 0}%` }"></div>
                  </div>

                  <div class="fac-mini-kpis">
                    <div class="mini-kpi">
                      <strong>{{ sala.totalSessoes }}</strong>
                      <span>{{ pluralizar(sala.totalSessoes, 'Sessão', 'Sessões') }}</span>
                    </div>
                    <div class="mini-kpi">
                      <strong>{{ sala.tempoTotalFormatado }}</strong>
                      <span>Tempo</span>
                    </div>
                    <div class="mini-kpi">
                      <strong>{{ sala.totalIntentsSala }}</strong>
                      <span>{{ pluralizar(sala.totalIntentsSala, 'Ação', 'Ações') }}</span>
                    </div>
                    <div class="mini-kpi">
                      <strong>{{ sala.participantesUnicosIds.length }}/{{ sala.alunosVinculados.length }}</strong>
                      <span>Concluíram</span>
                    </div>
                  </div>

                  <div class="sala-c-chips-summary">
                    <span v-if="sala.qtdAlunosVR > 0" class="summary-chip">
                      🥽 {{ sala.qtdAlunosVR }} {{ pluralizar(sala.qtdAlunosVR, 'aluno virtual', 'alunos virtuais') }}
                      <template v-if="sala.qtdTEA > 0"> &middot; 🧩 {{ sala.qtdTEA }} TEA</template>
                      <template v-if="sala.qtdTDAH > 0"> &middot; ⚡ {{ sala.qtdTDAH }} TDAH</template>
                    </span>
                    <span v-if="sala.criadoEm" class="summary-chip">
                      📅 {{ formatarData(sala.criadoEm, 'data') }}
                    </span>
                  </div>

                  <button type="button" class="btn-card-action" @click="abrirModalSala(sala)">
                    <span>
                      Ver detalhes e {{ sala.totalSessoes }} {{ pluralizar(sala.totalSessoes, 'sessão', 'sessões') }}
                    </span>
                    <span>&rarr;</span>
                  </button>
                </article>
              </div>

              <div v-else class="empty-workspace">
                <span>🥽</span>
                <p>Nenhuma sala encontrada com os filtros selecionados.</p>
              </div>

              <footer v-if="salasBuscadas.length > 0" class="pagination-bar">
                <span class="pagination-info">
                  Mostrando <strong>{{ faixaSalas.inicio }}–{{ faixaSalas.fim }}</strong> de
                  <strong>{{ salasBuscadas.length }}</strong>
                  {{ pluralizar(salasBuscadas.length, 'sala', 'salas') }}
                </span>
                <div v-if="totalPaginasSalas > 1" class="pagination-btns">
                  <button type="button" class="pg-btn" :disabled="paginaSalas === 1" @click="paginaSalas--">
                    &lsaquo; Anterior
                  </button>
                  <span class="pg-status">{{ paginaSalas }} / {{ totalPaginasSalas }}</span>
                  <button type="button" class="pg-btn" :disabled="paginaSalas === totalPaginasSalas" @click="paginaSalas++">
                    Próxima &rsaquo;
                  </button>
                </div>
              </footer>
            </div>
          </section>

          <!-- ============================================================ -->
          <!-- ABA 4: PARTICIPANTES                                         -->
          <!-- ============================================================ -->
          <section v-else key="aba-participantes" class="tab-content-stack">
            <div class="glass-panel">
              <div class="panel-toolbar">
                <div>
                  <h3 class="card-title">Desempenho por Participante</h3>
                  <p class="card-sub">Métricas individuais, perfil pedagógico e histórico de simulações.</p>
                </div>
                <div class="toolbar-right-filters">
                  <div class="filter-chips-bar">
                    <button
                      type="button"
                      :class="['f-chip', { active: filtroAlunoStatus === 'com-sessoes' }]"
                      @click="filtroAlunoStatus = 'com-sessoes'"
                    >
                      Com sessões ({{ alunosComSessoesCount }})
                    </button>
                    <button
                      type="button"
                      :class="['f-chip', { active: filtroAlunoStatus === 'todos' }]"
                      @click="filtroAlunoStatus = 'todos'"
                    >
                      Todos ({{ metricasFiltradas.alunosList.length }})
                    </button>
                    <button
                      type="button"
                      :class="['f-chip', { active: filtroAlunoStatus === 'sem-sessoes' }]"
                      @click="filtroAlunoStatus = 'sem-sessoes'"
                    >
                      Sem sessões ({{ metricasFiltradas.alunosList.length - alunosComSessoesCount }})
                    </button>
                  </div>

                  <select v-model="ordemAlunos" class="filter-select-sm" aria-label="Ordenar participantes">
                    <option value="sessoes">Mais sessões</option>
                    <option value="tempo">Maior tempo</option>
                    <option value="acoes">Mais intervenções</option>
                  </select>

                  <div class="search-input-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-svg">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                      v-model="buscaAluno"
                      type="text"
                      placeholder="Buscar por nome ou e-mail..."
                      class="search-input-glass"
                    />
                  </div>
                </div>
              </div>

              <div v-if="alunosPaginados.length > 0" class="compact-rows-list">
                <div
                  v-for="aluno in alunosPaginados"
                  :key="aluno.id"
                  :class="['compact-student-row', { 'is-clickable': aluno.sessoes.length > 0 }]"
                  :tabindex="aluno.sessoes.length > 0 ? 0 : undefined"
                  @click="aluno.sessoes.length > 0 && abrirModalAluno(aluno)"
                  @keydown.enter="aluno.sessoes.length > 0 && abrirModalAluno(aluno)"
                >
                  <div class="sess-col-user">
                    <div class="row-avatar-sm notranslate" translate="no">
                      {{ (aluno.nome || 'P').charAt(0).toUpperCase() }}
                    </div>
                    <div class="row-text-stack">
                      <span class="row-primary-txt notranslate" translate="no">{{ aluno.nome }}</span>
                      <span class="row-secondary-txt notranslate" translate="no">
                        {{ aluno.email || `ID: ${(aluno.id || '').substring(0, 8)}` }}
                      </span>
                    </div>
                  </div>

                  <div class="student-metrics-inline">
                    <span class="st-kpi-pill">
                      <strong>{{ aluno.totalSessoes }}</strong> {{ pluralizar(aluno.totalSessoes, 'sessão', 'sessões') }}
                    </span>
                    <span class="st-kpi-pill"><strong>{{ aluno.tempoTotalFormatado }}</strong></span>
                    <span class="st-kpi-pill">
                      <strong>{{ aluno.acoesPorMinutoMedio }}</strong>/min
                    </span>
                  </div>

                  <div class="student-profile-bar-col">
                    <div
                      v-if="aluno.totalIntents > 0"
                      class="mini-stacked-profile"
                      :title="aluno.categoriasResumo.filter(c => c.quantidade > 0).map(c => `${c.shortLabel}: ${c.percentual}%`).join(' | ')"
                    >
                      <div
                        v-for="cat in aluno.categoriasResumo.filter(c => c.quantidade > 0)"
                        :key="cat.id"
                        class="mini-stack-seg"
                        :style="{ width: `${cat.percentual}%`, backgroundColor: cat.color }"
                      ></div>
                    </div>
                    <span v-else class="no-intents-muted">Sem ações registradas</span>
                  </div>

                  <div class="student-action-col">
                    <button
                      v-if="aluno.sessoes.length > 0"
                      type="button"
                      class="btn-history-sm"
                      @click.stop="abrirModalAluno(aluno)"
                    >
                      Ver histórico &rarr;
                    </button>
                    <span v-else class="pending-badge-neutral">Pendente</span>
                  </div>
                </div>
              </div>

              <div v-else class="empty-workspace">
                <span>🎓</span>
                <p>Nenhum participante encontrado com os filtros selecionados.</p>
              </div>

              <footer v-if="alunosBuscados.length > 0" class="pagination-bar">
                <span class="pagination-info">
                  Mostrando <strong>{{ faixaAlunos.inicio }}–{{ faixaAlunos.fim }}</strong> de
                  <strong>{{ alunosBuscados.length }}</strong>
                  {{ pluralizar(alunosBuscados.length, 'participante', 'participantes') }}
                </span>
                <div v-if="totalPaginasAlunos > 1" class="pagination-btns">
                  <button type="button" class="pg-btn" :disabled="paginaAlunos === 1" @click="paginaAlunos--">
                    &lsaquo; Anterior
                  </button>
                  <span class="pg-status">{{ paginaAlunos }} / {{ totalPaginasAlunos }}</span>
                  <button
                    type="button"
                    class="pg-btn"
                    :disabled="paginaAlunos === totalPaginasAlunos"
                    @click="paginaAlunos++"
                  >
                    Próxima &rsaquo;
                  </button>
                </div>
              </footer>
            </div>
          </section>
        </Transition>
      </div>
    </main>

    <!-- ============================================================ -->
    <!-- MODAL 1: HISTÓRICO DO PARTICIPANTE                           -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <Transition name="glass-modal">
        <div v-if="alunoModal" class="modal-overlay" @click.self="fecharModalAluno">
          <div class="modal-glass-container" @click.stop style="max-width: 700px;">
            <div class="modal-header">
              <div class="modal-title-wrapper">
                <span class="modal-tag">HISTÓRICO DO PARTICIPANTE</span>
                <h3 class="modal-title notranslate" translate="no">{{ alunoModal.nome }}</h3>
              </div>
              <button type="button" class="close-btn" @click="fecharModalAluno" aria-label="Fechar">&times;</button>
            </div>

            <div class="modal-body">
              <div class="modal-kpis-strip cols-4">
                <div class="modal-kpi-box">
                  <span class="mk-val">{{ alunoModal.totalSessoes }}</span>
                  <span class="mk-lbl">{{ pluralizar(alunoModal.totalSessoes, 'Sessão', 'Sessões') }}</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-val">{{ alunoModal.tempoTotalFormatado }}</span>
                  <span class="mk-lbl">Tempo Total</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-val">{{ alunoModal.totalIntents }}</span>
                  <span class="mk-lbl">Intervenções</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-val">{{ alunoModal.acoesPorMinutoMedio }}/min</span>
                  <span class="mk-lbl">Ritmo Médio</span>
                </div>
              </div>

              <h4 class="section-subtitle">
                Simulações Executadas ({{ alunoModal.sessoes.length }})
              </h4>
              <div v-if="alunoModal.sessoes.length > 0" class="modal-sessions-scroll-list">
                <button
                  v-for="s in alunoModal.sessoes"
                  :key="s.id"
                  type="button"
                  class="modal-session-card-glass"
                  @click="abrirModalSessao(s)"
                >
                  <div class="m-sess-header">
                    <div class="m-sess-user">
                      <div class="m-sess-avatar-room">🥽</div>
                      <div class="m-sess-user-text">
                        <span class="m-sess-name notranslate" translate="no">{{ s.salaNome }}</span>
                        <span class="m-sess-date">📅 {{ formatarData(s.dataInicio) }}</span>
                      </div>
                    </div>
                    <span class="m-sess-time-badge">⏱️ {{ s.duracaoFormatada }} &middot; {{ s.acoesPorMinuto }}/min</span>
                  </div>

                  <div v-if="s.intentsArray && s.intentsArray.length > 0" class="m-sess-intents">
                    <span
                      v-for="int in s.intentsArray"
                      :key="int.label"
                      class="m-intent-chip"
                      :style="{ backgroundColor: int.bg, color: int.color, borderColor: int.color + '40' }"
                    >
                      {{ int.icon }} {{ int.label }}: <strong>{{ int.quantidade }}x</strong>
                    </span>
                  </div>
                  <div v-else class="m-no-intents">
                    <span>Simulação concluída sem intervenções registradas</span>
                  </div>

                  <div class="m-sess-footer">
                    <span class="m-sess-action-hint">Ver detalhes desta sessão &rarr;</span>
                  </div>
                </button>
              </div>
              <div v-else class="empty-workspace">
                <span>🎓</span>
                <p>Nenhuma sessão registrada para este participante ainda.</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ============================================================ -->
    <!-- MODAL 2: DETALHES & SESSÕES DA SALA VR                       -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <Transition name="glass-modal">
        <div v-if="salaModal" class="modal-overlay" @click.self="fecharModalSala">
          <div class="modal-glass-container" @click.stop style="max-width: 760px;">
            <div class="modal-header">
              <div class="modal-title-wrapper">
                <span class="modal-tag">DETALHES & SESSÕES DA SALA VR</span>
                <h3 class="modal-title notranslate" translate="no">{{ salaModal.roomName }}</h3>
              </div>
              <button type="button" class="close-btn" @click="fecharModalSala" aria-label="Fechar">&times;</button>
            </div>

            <div class="modal-body">
              <div class="modal-kpis-strip cols-4">
                <div class="modal-kpi-box">
                  <span class="mk-val">{{ salaModal.totalSessoes }}</span>
                  <span class="mk-lbl">{{ pluralizar(salaModal.totalSessoes, 'Sessão', 'Sessões') }}</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-val">{{ salaModal.tempoTotalFormatado }}</span>
                  <span class="mk-lbl">Tempo Total</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-val">{{ salaModal.totalIntentsSala }}</span>
                  <span class="mk-lbl">Intervenções</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-val">{{ salaModal.participantesUnicosIds.length }} / {{ salaModal.alunosVinculados.length }}</span>
                  <span class="mk-lbl">Concluíram</span>
                </div>
              </div>

              <div v-if="salaModal.alunosVinculados.length > 0" class="modal-vr-students-box">
                <div class="modal-vr-header">
                  <span class="m-vr-title">Participantes Vinculados ({{ salaModal.alunosVinculados.length }})</span>
                </div>
                <div class="modal-vr-chips">
                  <div
                    v-for="al in salaModal.alunosVinculados"
                    :key="al.id"
                    :class="['student-enrolled-pill', { 'has-played': salaModal.participantesUnicosIds.includes(normalizarId(al.id)) }]"
                  >
                    <span class="st-dot"></span>
                    <span class="st-name notranslate" translate="no">{{ al.nome }}</span>
                    <span class="st-status">
                      {{ salaModal.participantesUnicosIds.includes(normalizarId(al.id)) ? '✓ Concluiu' : 'Pendente' }}
                    </span>
                  </div>
                </div>
              </div>

              <div v-if="getAlunosVR(salaModal.Alunos).length > 0" class="modal-vr-students-box">
                <div class="modal-vr-header">
                  <span class="m-vr-title">🥽 Alunos Virtuais 3D ({{ getAlunosVR(salaModal.Alunos).length }})</span>
                  <div class="modal-vr-tags">
                    <span v-if="getMetricasCondicoesVR(salaModal.Alunos).tea > 0" class="mini-cond-tag cond-tea">
                      🧩 {{ getMetricasCondicoesVR(salaModal.Alunos).tea }} TEA
                    </span>
                    <span v-if="getMetricasCondicoesVR(salaModal.Alunos).tdah > 0" class="mini-cond-tag cond-tdah">
                      ⚡ {{ getMetricasCondicoesVR(salaModal.Alunos).tdah }} TDAH
                    </span>
                  </div>
                </div>
                <div class="modal-vr-chips">
                  <div
                    v-for="aluno in getAlunosVR(salaModal.Alunos)"
                    :key="aluno.key"
                    class="vr-student-enrolled-pill notranslate"
                    translate="no"
                    :class="{
                      'is-tea': aluno.isTEA,
                      'is-tdah': aluno.isTDAH,
                      'is-tipico': aluno.isTipico
                    }"
                  >
                    <span class="st-dot"></span>
                    <span class="st-name">{{ aluno.nome }}</span>
                    <span v-if="aluno.isTEA" class="st-cond-badge badge-tea">🧩 TEA</span>
                    <span v-else-if="aluno.isTDAH" class="st-cond-badge badge-tdah">⚡ TDAH</span>
                  </div>
                </div>
              </div>

              <h4 class="section-subtitle">
                Sessões Realizadas nesta Sala ({{ salaModal.sessoes.length }})
              </h4>
              <div v-if="salaModal.sessoes.length > 0" class="modal-sessions-scroll-list">
                <button
                  v-for="sessao in salaModal.sessoes"
                  :key="sessao.id"
                  type="button"
                  class="modal-session-card-glass"
                  @click="abrirModalSessao(sessao)"
                >
                  <div class="m-sess-header">
                    <div class="m-sess-user">
                      <div class="m-sess-avatar notranslate" translate="no">{{ sessao.alunoAvatar }}</div>
                      <div class="m-sess-user-text">
                        <span class="m-sess-name notranslate" translate="no">{{ sessao.alunoNome }}</span>
                        <span class="m-sess-date">📅 {{ formatarData(sessao.dataInicio) }}</span>
                      </div>
                    </div>
                    <span class="m-sess-time-badge">⏱️ {{ sessao.duracaoFormatada }} &middot; {{ sessao.acoesPorMinuto }}/min</span>
                  </div>

                  <div v-if="sessao.intentsArray && sessao.intentsArray.length > 0" class="m-sess-intents">
                    <span
                      v-for="int in sessao.intentsArray"
                      :key="int.label"
                      class="m-intent-chip"
                      :style="{ backgroundColor: int.bg, color: int.color, borderColor: int.color + '40' }"
                    >
                      {{ int.icon }} {{ int.label }}: <strong>{{ int.quantidade }}x</strong>
                    </span>
                  </div>
                  <div v-else class="m-no-intents">
                    <span>Simulação concluída sem intervenções registradas</span>
                  </div>

                  <div class="m-sess-footer">
                    <span class="m-sess-action-hint">Ver detalhes desta sessão &rarr;</span>
                  </div>
                </button>
              </div>
              <div v-else class="empty-workspace">
                <span>🥽</span>
                <p>Nenhuma sessão VR foi executada nesta sala ainda.</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ============================================================ -->
    <!-- MODAL 3: DETALHAMENTO COMPLETO DA SESSÃO VR                  -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <Transition name="glass-modal">
        <div v-if="sessaoSelecionada" class="modal-overlay modal-overlay-detail" @click.self="fecharModalSessao">
          <div class="modal-glass-container" @click.stop>
            <div class="modal-header">
              <div class="modal-title-wrapper">
                <span class="modal-tag">DETALHAMENTO DA SESSÃO VR</span>
                <h3 class="modal-title notranslate" translate="no">{{ sessaoSelecionada.sessaoKey }}</h3>
              </div>
              <button type="button" class="close-btn" @click="fecharModalSessao" aria-label="Fechar">&times;</button>
            </div>

            <div class="modal-body">
              <div class="session-modal-hero">
                <div class="hero-avatar notranslate" translate="no">{{ sessaoSelecionada.alunoAvatar }}</div>
                <div class="hero-info">
                  <span class="hero-name notranslate" translate="no">{{ sessaoSelecionada.alunoNome }}</span>
                  <span v-if="sessaoSelecionada.alunoEmail" class="hero-email notranslate" translate="no">
                    {{ sessaoSelecionada.alunoEmail }}
                  </span>
                  <span class="hero-room">
                    Sala: <strong class="notranslate" translate="no">{{ sessaoSelecionada.salaNome }}</strong>
                    &bull; Orientador: <strong class="notranslate" translate="no">{{ sessaoSelecionada.facilitadorNome }}</strong>
                  </span>
                </div>
              </div>

              <div class="modal-kpis-strip cols-4">
                <div class="modal-kpi-box">
                  <span class="mk-lbl">Data</span>
                  <span class="mk-val-sm">{{ formatarData(sessaoSelecionada.dataInicio) }}</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-lbl">Duração</span>
                  <span class="mk-val">{{ sessaoSelecionada.duracaoFormatada }}</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-lbl">Intervenções</span>
                  <span class="mk-val">{{ sessaoSelecionada.totalIntents }}</span>
                </div>
                <div class="modal-kpi-box">
                  <span class="mk-lbl">Ritmo</span>
                  <span class="mk-val">{{ sessaoSelecionada.acoesPorMinuto }}/min</span>
                </div>
              </div>

              <!-- Perfil Pedagógico da Sessão -->
              <div v-if="sessaoSelecionada.totalIntents > 0" class="session-ped-breakdown">
                <span class="ped-box-title">Equilíbrio Pedagógico da Sessão</span>
                <div class="ped-pills-wrap">
                  <span
                    v-for="cat in sessaoSelecionada.categoriasResumo.filter(c => c.quantidade > 0)"
                    :key="cat.id"
                    class="ped-cat-pill"
                    :style="{ backgroundColor: cat.bg, color: cat.color }"
                  >
                    {{ cat.shortLabel }}: <strong>{{ cat.quantidade }}</strong> ({{ cat.percentual }}%)
                  </span>
                </div>
              </div>

              <h4 class="section-subtitle">Ações e Comportamentos Registrados</h4>
              <div class="intents-modal-list">
                <div
                  v-for="item in sessaoSelecionada.intentsArray"
                  :key="item.label"
                  class="intent-modal-row"
                  :style="{ borderLeftColor: item.color }"
                >
                  <div class="intent-row-left">
                    <span class="intent-modal-icon">{{ item.icon }}</span>
                    <div>
                      <span class="intent-modal-label">{{ item.label }}</span>
                      <span class="intent-cat-sub">{{ item.categoriaLabel }}</span>
                    </div>
                  </div>
                  <span class="intent-modal-qty" :style="{ color: item.color }">
                    {{ item.quantidade }} {{ pluralizar(item.quantidade, 'vez', 'vezes') }}
                  </span>
                </div>
                <p v-if="sessaoSelecionada.intentsArray.length === 0" class="empty-hint-text">
                  Nenhuma ação específica registrada nesta sessão.
                </p>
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
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import TopNavbar from '../components/generic/TopNavbar.vue'
import IntentsDonutChart from '../components/instituicao/charts/IntentsDonutChart.vue'
import FacilitatorsBarChart from '../components/instituicao/charts/FacilitatorsBarChart.vue'
import TimelineActivityChart from '../components/instituicao/charts/TimelineActivityChart.vue'
import RoomEngagementProgress from '../components/instituicao/charts/RoomEngagementProgress.vue'

import {
  carregarDadosCompletosInstituicao,
  processarMetricasInstituicao,
  formatarData,
  formatarDuracao,
  normalizarId,
  pluralizar
} from '../services/resultadosService'
import { parseAlunosVR, calcularMetricasCondicoesVR } from '../utils/alunosVRUtils'

const getAlunosVR = (rawAlunos) => parseAlunosVR(rawAlunos)
const getMetricasCondicoesVR = (rawAlunos) => calcularMetricasCondicoesVR(parseAlunosVR(rawAlunos))

const router = useRouter()
const authStore = useAuthStore()
const isLoading = ref(true)
const refreshing = ref(false)
const userData = ref({})

const activeTab = ref('analise')

// Filtros Globais (Cross-filtering)
const filtroPeriodo = ref('all')
const filtroFacId = ref('')
const filtroSalaId = ref('')
const filtroPerfilCenario = ref('all')
const filtroIntentAtivo = ref('')

// Filtros locais das abas
const buscaSessoes = ref('')
const ordemSessoes = ref('recentes')
const paginaSessoes = ref(1)

const buscaSala = ref('')
const filtroSalaStatus = ref('todas')
const paginaSalas = ref(1)

const buscaAluno = ref('')
const filtroAlunoStatus = ref('com-sessoes')
const ordemAlunos = ref('sessoes')
const paginaAlunos = ref(1)

const rawData = ref({ salas: [], usuarios: [], grupos: [], sessoesTodas: [] })

// Modais
const sessaoSelecionada = ref(null)
const alunoModal = ref(null)
const salaModal = ref(null)

const initials = computed(() => {
  const nome = userData.value.nomeFaculdade || userData.value.nomeInstituicao || userData.value.nome || '?'
  const nomes = String(nome).trim().split(/\s+/)
  if (nomes.length === 1) {
    return nomes[0].length <= 4 ? nomes[0].toUpperCase() : nomes[0].substring(0, 2).toUpperCase()
  }
  return (nomes[0][0] + nomes[nomes.length - 1][0]).toUpperCase()
})

const opcoesFacilitadores = computed(() => {
  const mapa = new Map()
  for (const s of rawData.value.salas) {
    if (s.facilitadorId) mapa.set(s.facilitadorId, s.facilitadorNome || 'Facilitador')
  }
  return Array.from(mapa.entries())
    .map(([id, nome]) => ({ id, nome }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
})

const opcoesSalas = computed(() => {
  let base = rawData.value.salas
  if (filtroFacId.value) {
    base = base.filter((s) => normalizarId(s.facilitadorId) === normalizarId(filtroFacId.value))
  }
  return [...base].sort((a, b) => (a.roomName || '').localeCompare(b.roomName || '', 'pt-BR'))
})

const temFiltroGlobalAtivo = computed(() =>
  filtroPeriodo.value !== 'all' ||
  Boolean(filtroFacId.value) ||
  Boolean(filtroSalaId.value) ||
  filtroPerfilCenario.value !== 'all' ||
  Boolean(filtroIntentAtivo.value)
)

const limparFiltrosGlobais = () => {
  filtroPeriodo.value = 'all'
  filtroFacId.value = ''
  filtroSalaId.value = ''
  filtroPerfilCenario.value = 'all'
  filtroIntentAtivo.value = ''
}

const toggleFiltroFacilitador = (fac) => {
  if (!fac?.id) return
  filtroFacId.value = filtroFacId.value === fac.id ? '' : fac.id
}

const toggleFiltroIntent = (intentLabel) => {
  if (!intentLabel) return
  filtroIntentAtivo.value = filtroIntentAtivo.value === intentLabel ? '' : intentLabel
}

// Recalcula todo o dataset analítico a partir dos filtros globais sem baixar nada do Firebase
const metricasFiltradas = computed(() => {
  const agora = Date.now()
  const dias = filtroPeriodo.value === 'all' ? 0 : Number(filtroPeriodo.value)
  const limiteTime = dias > 0 ? agora - dias * 24 * 60 * 60 * 1000 : 0

  const sessoesFiltradas = rawData.value.sessoesTodas.filter((s) => {
    if (limiteTime > 0) {
      const t = new Date(s.dataInicio || 0).getTime()
      if (!t || t < limiteTime) return false
    }
    if (filtroFacId.value && normalizarId(s.facilitadorId) !== normalizarId(filtroFacId.value)) {
      return false
    }
    if (filtroSalaId.value && s.salaId !== filtroSalaId.value) {
      return false
    }
    if (filtroPerfilCenario.value !== 'all' && s.perfilCenario !== filtroPerfilCenario.value) {
      return false
    }
    if (filtroIntentAtivo.value) {
      const hasIntent = (s.intentsArray || []).some((i) => i.label === filtroIntentAtivo.value && i.quantidade > 0)
      if (!hasIntent) return false
    }
    return true
  })

  const sessoesPorSalaMap = {}
  for (const s of sessoesFiltradas) {
    if (!sessoesPorSalaMap[s.salaId]) sessoesPorSalaMap[s.salaId] = []
    sessoesPorSalaMap[s.salaId].push(s)
  }

  const salasFiltradasGlobal = rawData.value.salas
    .filter((sala) => {
      if (filtroFacId.value && normalizarId(sala.facilitadorId) !== normalizarId(filtroFacId.value)) {
        return false
      }
      if (filtroSalaId.value && sala.id !== filtroSalaId.value) {
        return false
      }
      if (filtroPerfilCenario.value !== 'all' && sala.perfilCenario !== filtroPerfilCenario.value) {
        return false
      }
      return true
    })
    .map((sala) => {
      const sessSala = sessoesPorSalaMap[sala.id] || []
      const totalSessoes = sessSala.length
      const tempoTotalSegundos = sessSala.reduce((acc, item) => acc + item.duracaoSegundos, 0)
      const tempoMedioSegundos = totalSessoes > 0 ? Math.round(tempoTotalSegundos / totalSessoes) : 0
      const totalIntentsSala = sessSala.reduce((acc, item) => acc + item.totalIntents, 0)
      const participantesUnicosIds = [
        ...new Set(sessSala.map((item) => normalizarId(item.alunoId || item.activeParticipantId)))
      ].filter(Boolean)
      const totalVinculados = sala.alunosVinculados.length
      const taxaConclusao = totalVinculados > 0
        ? Math.min(100, Math.round((participantesUnicosIds.length / totalVinculados) * 100))
        : (totalSessoes > 0 ? 100 : 0)

      return {
        ...sala,
        sessoes: sessSala,
        totalSessoes,
        tempoTotalSegundos,
        tempoTotalFormatado: formatarDuracao(tempoTotalSegundos),
        tempoMedioSegundos,
        tempoMedioFormatado: formatarDuracao(tempoMedioSegundos),
        totalIntentsSala,
        participantesUnicosIds,
        taxaConclusao
      }
    })

  return processarMetricasInstituicao({
    salas: salasFiltradasGlobal,
    usuarios: rawData.value.usuarios,
    grupos: rawData.value.grupos,
    sessoesTodas: sessoesFiltradas
  })
})

const salasComSessoesCount = computed(() =>
  metricasFiltradas.value.salas.filter((s) => (s.totalSessoes || 0) > 0).length
)

const alunosComSessoesCount = computed(() =>
  metricasFiltradas.value.alunosList.filter((a) => (a.totalSessoes || 0) > 0).length
)

// Insights Executivos Automáticos
const insightsAutomaticos = computed(() => {
  const m = metricasFiltradas.value
  if (m.kpis.totalSessoes === 0) return []

  const insights = []
  const topCat = m.categoriasGlobais.find((c) => c.quantidade > 0)
  if (topCat) {
    insights.push({
      icon: '🧭',
      titulo: 'Dimensão predominante',
      texto: `${topCat.label} representa ${topCat.percentual}% das intervenções (${m.kpis.indiceContencaoPct}% de contenção).`
    })
  }

  const topIntent = m.intentsGlobaisList[0]
  if (topIntent) {
    insights.push({
      icon: topIntent.icon || '⚡',
      titulo: 'Ação mais recorrente',
      texto: `${topIntent.label} foi registrada ${topIntent.quantidade} ${pluralizar(topIntent.quantidade, 'vez', 'vezes')} (${topIntent.percentual}% do total).`
    })
  }

  const cenarios = m.comparativoCenarios
  if (cenarios.length >= 2) {
    const maisIntenso = [...cenarios].sort((a, b) => b.acoesPorMinuto - a.acoesPorMinuto)[0]
    insights.push({
      icon: '🔬',
      titulo: 'Maior demanda de manejo',
      texto: `Cenários "${maisIntenso.perfil}" tiveram maior ritmo (${maisIntenso.acoesPorMinuto} ações/min em ${maisIntenso.totalSessoes} ${pluralizar(maisIntenso.totalSessoes, 'sessão', 'sessões')}).`
    })
  } else {
    insights.push({
      icon: '⏱️',
      titulo: 'Ritmo médio das sessões',
      texto: `${m.kpis.acoesPorMinutoMedio} intervenções por minuto com duração média de ${m.kpis.tempoMedioFormatado}.`
    })
  }

  return insights
})

// Aba 2: Explorador de Sessões
const sessoesBuscadas = computed(() => {
  const termo = buscaSessoes.value.trim().toLowerCase()
  const base = metricasFiltradas.value.sessoesTodas.filter((s) => {
    if (!termo) return true
    const matchIntent = (s.intentsArray || []).some((i) => i.label.toLowerCase().includes(termo))
    return (
      (s.alunoNome || '').toLowerCase().includes(termo) ||
      (s.salaNome || '').toLowerCase().includes(termo) ||
      (s.facilitadorNome || '').toLowerCase().includes(termo) ||
      (s.alunoEmail || '').toLowerCase().includes(termo) ||
      matchIntent
    )
  })

  const sorted = [...base]
  if (ordemSessoes.value === 'duracao') {
    sorted.sort((a, b) => b.duracaoSegundos - a.duracaoSegundos)
  } else if (ordemSessoes.value === 'acoes') {
    sorted.sort((a, b) => b.totalIntents - a.totalIntents)
  } else if (ordemSessoes.value === 'ritmo') {
    sorted.sort((a, b) => b.acoesPorMinuto - a.acoesPorMinuto)
  } else {
    sorted.sort((a, b) => (new Date(b.dataInicio || 0).getTime() || 0) - (new Date(a.dataInicio || 0).getTime() || 0))
  }
  return sorted
})

const totalPaginasSessoes = computed(() => Math.max(1, Math.ceil(sessoesBuscadas.value.length / 8)))
const sessoesPaginadas = computed(() => {
  const start = (paginaSessoes.value - 1) * 8
  return sessoesBuscadas.value.slice(start, start + 8)
})
const faixaSessoes = computed(() => ({
  inicio: sessoesBuscadas.value.length === 0 ? 0 : (paginaSessoes.value - 1) * 8 + 1,
  fim: Math.min(paginaSessoes.value * 8, sessoesBuscadas.value.length)
}))

// Aba 3: Salas VR
const salasBuscadas = computed(() => {
  let list = metricasFiltradas.value.salas
  if (filtroSalaStatus.value === 'com-sessoes') {
    list = list.filter((s) => (s.totalSessoes || 0) > 0)
  } else if (filtroSalaStatus.value === 'sem-sessoes') {
    list = list.filter((s) => (s.totalSessoes || 0) === 0)
  }
  const termo = buscaSala.value.trim().toLowerCase()
  if (!termo) return list
  return list.filter(
    (s) =>
      (s.roomName || '').toLowerCase().includes(termo) ||
      (s.facilitadorNome || '').toLowerCase().includes(termo) ||
      (s.nomeAlvo || '').toLowerCase().includes(termo)
  )
})

const totalPaginasSalas = computed(() => Math.max(1, Math.ceil(salasBuscadas.value.length / 6)))
const salasPaginadas = computed(() => {
  const start = (paginaSalas.value - 1) * 6
  return salasBuscadas.value.slice(start, start + 6)
})
const faixaSalas = computed(() => ({
  inicio: salasBuscadas.value.length === 0 ? 0 : (paginaSalas.value - 1) * 6 + 1,
  fim: Math.min(paginaSalas.value * 6, salasBuscadas.value.length)
}))

// Aba 4: Participantes
const alunosBuscados = computed(() => {
  let list = metricasFiltradas.value.alunosList
  if (filtroAlunoStatus.value === 'com-sessoes') {
    list = list.filter((a) => (a.totalSessoes || 0) > 0)
  } else if (filtroAlunoStatus.value === 'sem-sessoes') {
    list = list.filter((a) => (a.totalSessoes || 0) === 0)
  }
  const termo = buscaAluno.value.trim().toLowerCase()
  const filtered = termo
    ? list.filter((a) => (a.nome || '').toLowerCase().includes(termo) || (a.email || '').toLowerCase().includes(termo))
    : list

  const sorted = [...filtered]
  if (ordemAlunos.value === 'tempo') {
    sorted.sort((a, b) => b.tempoTotalSegundos - a.tempoTotalSegundos)
  } else if (ordemAlunos.value === 'acoes') {
    sorted.sort((a, b) => b.totalIntents - a.totalIntents)
  } else {
    sorted.sort((a, b) => b.totalSessoes - a.totalSessoes || b.tempoTotalSegundos - a.tempoTotalSegundos)
  }
  return sorted
})

const totalPaginasAlunos = computed(() => Math.max(1, Math.ceil(alunosBuscados.value.length / 8)))
const alunosPaginados = computed(() => {
  const start = (paginaAlunos.value - 1) * 8
  return alunosBuscados.value.slice(start, start + 8)
})
const faixaAlunos = computed(() => ({
  inicio: alunosBuscados.value.length === 0 ? 0 : (paginaAlunos.value - 1) * 8 + 1,
  fim: Math.min(paginaAlunos.value * 8, alunosBuscados.value.length)
}))

const getShapeName = (shape) => {
  if (shape === 1) return 'Semicírculo'
  if (shape === 2) return 'Circular'
  return 'Retangular'
}

const getClassePerfilCenario = (perfil) => {
  if (perfil === 'TEA + TDAH') return 'sc-both'
  if (perfil === 'Com TEA') return 'sc-tea'
  if (perfil === 'Com TDAH') return 'sc-tdah'
  return 'sc-padrao'
}

const abrirModalSessao = (sessao) => { sessaoSelecionada.value = sessao }
const fecharModalSessao = () => { sessaoSelecionada.value = null }

const abrirModalAluno = (aluno) => { alunoModal.value = aluno }
const fecharModalAluno = () => { alunoModal.value = null }

const abrirModalSala = (sala) => { salaModal.value = sala }
const fecharModalSala = () => { salaModal.value = null }

const escaparCSV = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

const exportarCSV = (anonimizado = false) => {
  const partMap = new Map()
  const facMap = new Map()
  let partSeq = 1
  let facSeq = 1

  const getPartCode = (id) => {
    const key = id || 'anon'
    if (!partMap.has(key)) partMap.set(key, `PART_${String(partSeq++).padStart(3, '0')}`)
    return partMap.get(key)
  }

  const getFacCode = (id) => {
    const key = id || 'fac'
    if (!facMap.has(key)) facMap.set(key, `FAC_${String(facSeq++).padStart(2, '0')}`)
    return facMap.get(key)
  }

  const headers = [
    'Data',
    'Participante',
    'Email',
    'Sala',
    'Turma_Alvo',
    'Perfil_Cenario',
    'Qtd_TEA',
    'Qtd_TDAH',
    'Facilitador',
    'Duracao_Segundos',
    'Total_Acoes',
    'Acoes_Por_Minuto',
    'Pct_Acolhimento',
    'Pct_Mediacao',
    'Pct_Gestao',
    'Pct_Contencao',
    'Acoes_Detalhadas'
  ]

  const rows = metricasFiltradas.value.sessoesTodas.map((s) => {
    const catById = {}
    for (const c of s.categoriasResumo || []) {
      catById[c.id] = c.percentual
    }
    const detalhes = (s.intentsArray || [])
      .map((i) => `${i.label}:${i.quantidade}`)
      .join(' | ')

    return [
      escaparCSV(formatarData(s.dataInicio)),
      escaparCSV(anonimizado ? getPartCode(s.alunoId) : s.alunoNome),
      escaparCSV(anonimizado ? '' : (s.alunoEmail || '')),
      escaparCSV(s.salaNome),
      escaparCSV(s.nomeAlvo || s.salaNome),
      escaparCSV(s.perfilCenario),
      escaparCSV(s.qtdTEA),
      escaparCSV(s.qtdTDAH),
      escaparCSV(anonimizado ? getFacCode(s.facilitadorId) : s.facilitadorNome),
      escaparCSV(s.duracaoSegundos),
      escaparCSV(s.totalIntents),
      escaparCSV(s.acoesPorMinuto),
      escaparCSV(catById.acolhimento ?? 0),
      escaparCSV(catById.mediacao ?? 0),
      escaparCSV(catById.gestao ?? 0),
      escaparCSV(catById.contencao ?? 0),
      escaparCSV(detalhes)
    ].join(';')
  })

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  const sufixo = anonimizado ? 'anonimizado' : 'completo'
  link.download = `didascalias-${sufixo}-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const buscarDados = async () => {
  const profile = await authStore.getUserProfile()
  if (profile && profile.tipo !== 'indefinido') {
    userData.value = profile
    const idUsado = profile.id || profile.instituicaoId
    const idsIdentificadores = [
      idUsado,
      profile.uid,
      profile.instituicaoId,
      profile.idCurto,
      profile.authUid
    ].filter(Boolean)

    rawData.value = await carregarDadosCompletosInstituicao(idUsado, idsIdentificadores)

    if (alunosComSessoesCount.value === 0) {
      filtroAlunoStatus.value = 'todos'
    }
  } else {
    router.push('/')
  }
}

const atualizarDados = async () => {
  refreshing.value = true
  try {
    await buscarDados()
  } catch (err) {
    console.error('Erro ao atualizar relatórios:', err)
  } finally {
    refreshing.value = false
  }
}

watch(filtroFacId, () => {
  if (filtroSalaId.value && !opcoesSalas.value.some((s) => s.id === filtroSalaId.value)) {
    filtroSalaId.value = ''
  }
})

watch([filtroPeriodo, filtroFacId, filtroSalaId, filtroPerfilCenario, filtroIntentAtivo], () => {
  paginaSessoes.value = 1
  paginaSalas.value = 1
  paginaAlunos.value = 1
})

watch([buscaSessoes, ordemSessoes], () => { paginaSessoes.value = 1 })
watch([buscaSala, filtroSalaStatus], () => { paginaSalas.value = 1 })
watch([buscaAluno, filtroAlunoStatus, ordemAlunos], () => { paginaAlunos.value = 1 })

onMounted(async () => {
  try {
    await buscarDados()
  } catch (error) {
    console.error('Erro ao carregar relatórios institucionais:', error)
  } finally {
    isLoading.value = false
  }
})
</script>

<style scoped>
.analytics-page {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: bentoFadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes bentoFadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Header Bento */
.bento-header {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px 24px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
}

.bento-header-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.bento-header-left { display: flex; align-items: center; gap: 16px; min-width: 0; flex: 1 1 320px; }

.inst-avatar-glass {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: linear-gradient(135deg, #0071e3 0%, #3b82f6 52%, #10b981 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  font-weight: 800;
  box-shadow: 0 8px 20px rgba(0, 113, 227, 0.25);
  flex-shrink: 0;
}

.header-titles { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.role-badge-glass {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.71rem;
  font-weight: 700;
  background: rgba(239, 246, 255, 0.95);
  border: 1px solid rgba(191, 219, 254, 0.95);
  color: #0071e3;
  align-self: flex-start;
}
.pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: #0071e3; }
.inst-welcome-title { margin: 0; font-size: 1.42rem; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
.inst-welcome-sub { margin: 0; font-size: 0.86rem; color: #64748b; }

.bento-header-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }
.icon-svg { width: 15px; height: 15px; flex-shrink: 0; }

.btn-action-glass, .btn-primary-gradient {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 13px;
  border-radius: 11px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.btn-action-glass { background: rgba(255, 255, 255, 0.9); border: 1px solid rgba(203, 213, 225, 0.9); color: #334155; }
.btn-action-glass:hover:not(:disabled) { background: #ffffff; border-color: #93c5fd; color: #0071e3; }
.btn-action-glass:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-action-glass.is-spinning .icon-svg { animation: spinSmooth 0.85s linear infinite; }
@keyframes spinSmooth { to { transform: rotate(360deg); } }

.btn-primary-gradient {
  background: linear-gradient(135deg, #0071e3 0%, #2563eb 100%);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(0, 113, 227, 0.24);
}
.btn-primary-gradient:hover:not(:disabled) { box-shadow: 0 10px 22px rgba(0, 113, 227, 0.32); }
.btn-primary-gradient:disabled { opacity: 0.5; cursor: not-allowed; }

/* Barra de Filtros Globais */
.global-filters-bar {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(248, 250, 252, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
}

.filter-field { display: flex; flex-direction: column; gap: 3px; min-width: 150px; flex: 1 1 150px; }
.filter-field label { font-size: 0.69rem; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.35px; }

.filter-select, .filter-select-sm {
  padding: 7px 10px;
  border-radius: 10px;
  border: 1px solid rgba(203, 213, 225, 0.9);
  background: #ffffff;
  font-size: 0.81rem;
  font-weight: 600;
  color: #0f172a;
  outline: none;
}
.filter-select:focus, .filter-select-sm:focus { border-color: #0071e3; }

.active-intent-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border-radius: 10px;
  border: 1px solid #93c5fd;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 0.78rem;
  cursor: pointer;
}

.btn-clear-global {
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #dc2626;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

/* Segmented Tabs */
.analytics-segmented-nav {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  border-radius: 14px;
  background: rgba(241, 245, 249, 0.92);
  border: 1px solid rgba(226, 232, 240, 0.9);
  align-self: flex-start;
}

.seg-nav-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #64748b;
  font-size: 0.83rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}
.seg-nav-btn:hover { color: #0f172a; }
.seg-nav-btn.active { background: #ffffff; color: #0071e3; box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08); }
.seg-count { font-size: 0.71rem; font-weight: 700; padding: 1px 7px; border-radius: 9999px; background: rgba(148, 163, 184, 0.2); color: #475569; }
.seg-nav-btn.active .seg-count { background: rgba(0, 113, 227, 0.12); color: #0071e3; }

/* Insights Strip */
.insights-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.insight-pill-card {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px 15px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
}
.insight-icon { font-size: 1.3rem; flex-shrink: 0; }
.insight-texts { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.insight-kicker { font-size: 0.69rem; font-weight: 700; text-transform: uppercase; color: #0071e3; letter-spacing: 0.35px; }
.insight-value { font-size: 0.8rem; font-weight: 600; color: #0f172a; line-height: 1.3; }

/* KPI Bento Grid */
.kpi-bento-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.kpi-bento-card {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 16px 18px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.04);
  min-width: 0;
  overflow: hidden;
}
.kpi-card-top { display: flex; align-items: center; justify-content: space-between; }
.kpi-label { font-size: 0.74rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; color: #64748b; }
.kpi-icon-box { width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
.kpi-icon-box svg { width: 16px; height: 16px; }
.kpi-icon-box.blue { background: #eff6ff; color: #0071e3; border: 1px solid #bfdbfe; }
.kpi-icon-box.emerald { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
.kpi-icon-box.purple { background: #f5f3ff; color: #7c3aed; border: 1px solid #ddd6fe; }
.kpi-icon-box.amber { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }
.kpi-number { font-size: 1.68rem; font-weight: 800; color: #0f172a; line-height: 1.05; letter-spacing: -0.6px; }
.kpi-sub { margin: 0; font-size: 0.77rem; color: #64748b; }

/* Tab Stack */
.tab-content-stack { display: flex; flex-direction: column; gap: 16px; }
.tab-fade-enter-active, .tab-fade-leave-active { transition: opacity 0.18s ease; }
.tab-fade-enter-from, .tab-fade-leave-to { opacity: 0; }

/* Charts 2x2 */
.charts-bento-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: stretch; }

.glass-panel {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(22px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 20px;
  padding: 20px 22px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.card-head-flex { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.card-title { margin: 0; font-size: 1.02rem; font-weight: 800; color: #0f172a; }
.card-sub { margin: 2px 0 0 0; font-size: 0.78rem; color: #64748b; }
.pill-counter { font-size: 0.73rem; font-weight: 700; color: #0071e3; background: #eff6ff; border: 1px solid #bfdbfe; padding: 3px 10px; border-radius: 9999px; white-space: nowrap; }

/* Comparativo de Cenários */
.scenarios-compare-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr)); gap: 12px; }
.scenario-compare-card {
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(248, 250, 252, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.sc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.sc-badge, .sc-badge-sm { font-size: 0.72rem; font-weight: 800; padding: 3px 9px; border-radius: 9999px; }
.sc-badge-sm { font-size: 0.68rem; padding: 2px 7px; }
.sc-both { background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe; }
.sc-tea { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
.sc-tdah { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
.sc-padrao { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; }
.sc-sessions { font-size: 0.75rem; font-weight: 700; color: #64748b; }

.sc-metrics-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.sc-metric { display: flex; flex-direction: column; padding: 7px 9px; border-radius: 10px; background: #ffffff; border: 1px solid #e2e8f0; }
.sc-metric strong { font-size: 0.9rem; color: #0f172a; }
.sc-metric strong.positive-pct { color: #059669; }
.sc-metric span { font-size: 0.68rem; color: #64748b; }

/* Toolbars */
.panel-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
.toolbar-right-filters { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: 1 1 340px; justify-content: flex-end; }
.filter-chips-bar { display: inline-flex; gap: 4px; padding: 3px; border-radius: 10px; background: rgba(241, 245, 249, 0.9); border: 1px solid #e2e8f0; flex-wrap: wrap; }
.f-chip { border: none; background: transparent; padding: 5px 10px; border-radius: 7px; font-size: 0.75rem; font-weight: 700; color: #64748b; cursor: pointer; }
.f-chip.active { background: #ffffff; color: #0071e3; box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08); }

.search-input-wrap { position: relative; display: flex; align-items: center; flex: 1 1 220px; max-width: 320px; }
.search-svg { position: absolute; left: 11px; width: 15px; height: 15px; color: #94a3b8; pointer-events: none; }
.search-input-glass { width: 100%; padding: 8px 12px 8px 34px; border-radius: 10px; border: 1px solid rgba(203, 213, 225, 0.9); background: #ffffff; font-size: 0.82rem; color: #0f172a; outline: none; }
.search-input-glass:focus { border-color: #0071e3; }

/* Explorador de Sessões e Participantes (sem falsos hovers) */
.compact-rows-list { display: flex; flex-direction: column; gap: 8px; }

.compact-session-row {
  width: 100%;
  text-align: left;
  display: grid;
  grid-template-columns: 1.2fr auto 1.2fr auto;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 13px;
  background: rgba(248, 250, 252, 0.88);
  border: 1px solid rgba(226, 232, 240, 0.9);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.compact-session-row:hover { background: #ffffff; border-color: #93c5fd; }

.compact-student-row {
  display: grid;
  grid-template-columns: 1.2fr auto 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 10px 14px;
  border-radius: 13px;
  background: rgba(248, 250, 252, 0.88);
  border: 1px solid rgba(226, 232, 240, 0.9);
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.compact-student-row.is-clickable { cursor: pointer; }
.compact-student-row.is-clickable:hover { background: #ffffff; border-color: #93c5fd; }

.sess-col-user { display: flex; align-items: center; gap: 10px; min-width: 0; }
.row-avatar-sm { width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, #0071e3, #10b981); color: #ffffff; font-size: 0.84rem; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.row-text-stack { display: flex; flex-direction: column; min-width: 0; }
.row-primary-txt { font-size: 0.86rem; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row-secondary-txt { font-size: 0.73rem; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.sess-col-scenario { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.cat-pred-pill { font-size: 0.69rem; font-weight: 700; padding: 2px 7px; border-radius: 9999px; }

.sess-col-intents { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.mini-intent-pill { font-size: 0.71rem; font-weight: 600; padding: 2px 8px; border-radius: 7px; border: 1px solid; white-space: nowrap; }
.more-intents-tag { font-size: 0.71rem; font-weight: 700; color: #64748b; }
.no-intents-muted { font-size: 0.74rem; color: #94a3b8; }

.sess-col-meta { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.duration-pill { font-size: 0.73rem; font-weight: 700; color: #047857; background: #ecfdf5; padding: 3px 8px; border-radius: 7px; }
.rate-pill { font-size: 0.73rem; font-weight: 700; color: #1d4ed8; background: #eff6ff; padding: 3px 7px; border-radius: 7px; }
.date-muted { font-size: 0.73rem; color: #64748b; white-space: nowrap; }
.row-arrow { font-weight: 800; color: #0071e3; }

.student-metrics-inline { display: flex; align-items: center; gap: 6px; }
.st-kpi-pill { font-size: 0.73rem; color: #334155; background: #ffffff; border: 1px solid #e2e8f0; padding: 3px 8px; border-radius: 7px; white-space: nowrap; }

.student-profile-bar-col { min-width: 140px; }
.mini-stacked-profile { display: flex; height: 8px; width: 100%; border-radius: 9999px; overflow: hidden; background: #e2e8f0; gap: 1px; }
.mini-stack-seg { height: 100%; }

.student-action-col { display: flex; justify-content: flex-end; }
.btn-history-sm { padding: 6px 11px; border-radius: 9px; border: 1px solid #bfdbfe; background: #eff6ff; color: #0071e3; font-size: 0.75rem; font-weight: 700; cursor: pointer; }
.pending-badge-neutral { font-size: 0.73rem; font-weight: 600; color: #94a3b8; padding: 4px 10px; border-radius: 8px; background: #f1f5f9; }

/* Salas Grid */
.salas-compact-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.sala-compact-card {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 16px 18px;
  border-radius: 16px;
  background: rgba(248, 250, 252, 0.88);
  border: 1px solid rgba(226, 232, 240, 0.9);
  transition: background-color 0.16s ease, border-color 0.16s ease;
  min-width: 0;
  overflow: hidden;
}
.sala-compact-card:hover { background: #ffffff; border-color: #93c5fd; }

.sala-c-head { display: flex; justify-content: space-between; gap: 12px; }
.sala-c-titles { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.sala-c-badges { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.badge-target { font-size: 0.72rem; color: #1d4ed8; background: #eff6ff; border: 1px solid #bfdbfe; padding: 2px 8px; border-radius: 7px; }
.badge-archived { font-size: 0.69rem; font-weight: 700; color: #64748b; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 2px 7px; border-radius: 7px; }
.sala-c-name { margin: 0; font-size: 1rem; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sala-c-meta { font-size: 0.76rem; color: #64748b; }

.sala-c-pct-box { display: flex; flex-direction: column; align-items: flex-end; flex-shrink: 0; }
.sala-c-pct { font-size: 1.22rem; font-weight: 800; color: #0071e3; line-height: 1; }
.sala-c-pct-lbl { font-size: 0.68rem; color: #64748b; }
.sala-c-progress-track { width: 100%; height: 6px; border-radius: 9999px; background: #e2e8f0; overflow: hidden; }
.sala-c-progress-fill { height: 100%; border-radius: 9999px; background: linear-gradient(90deg, #0071e3, #10b981); }

.fac-mini-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.mini-kpi { display: flex; flex-direction: column; align-items: center; padding: 7px 4px; border-radius: 10px; background: #ffffff; border: 1px solid #e2e8f0; }
.mini-kpi strong { font-size: 0.85rem; color: #0f172a; }
.mini-kpi span { font-size: 0.67rem; color: #64748b; }

.sala-c-chips-summary { display: flex; gap: 6px; flex-wrap: wrap; }
.summary-chip { font-size: 0.72rem; font-weight: 600; color: #475569; background: #ffffff; border: 1px solid #e2e8f0; padding: 3px 8px; border-radius: 7px; }

.btn-card-action {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #bfdbfe;
  background: #ffffff;
  color: #0071e3;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.btn-card-action:hover { background: #0071e3; color: #ffffff; border-color: #0071e3; }

/* Pagination & Empty */
.pagination-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 10px; border-top: 1px solid rgba(226, 232, 240, 0.75); }
.pagination-info { font-size: 0.78rem; color: #64748b; }
.pagination-btns { display: flex; align-items: center; gap: 8px; }
.pg-btn { padding: 5px 11px; border-radius: 9px; border: 1px solid #cbd5e1; background: #ffffff; color: #334155; font-size: 0.76rem; font-weight: 700; cursor: pointer; }
.pg-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.pg-status { font-size: 0.78rem; font-weight: 700; color: #334155; }

.empty-workspace { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 32px 16px; gap: 6px; color: #64748b; font-size: 0.85rem; }
.empty-workspace span { font-size: 1.8rem; }

/* Modais */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 10500;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.modal-overlay-detail { z-index: 11000; }

.modal-glass-container {
  width: min(620px, 100%);
  max-height: 88vh;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 22px;
  border: 1px solid #ffffff;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.glass-modal-enter-active, .glass-modal-leave-active { transition: opacity 0.2s ease; }
.glass-modal-enter-from, .glass-modal-leave-to { opacity: 0; }

.modal-header { padding: 18px 22px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.modal-tag { font-size: 0.69rem; font-weight: 800; color: #0071e3; letter-spacing: 0.5px; }
.modal-title { margin: 2px 0 0 0; font-size: 1.15rem; font-weight: 800; color: #0f172a; }
.close-btn { width: 32px; height: 32px; border-radius: 10px; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 1.25rem; cursor: pointer; }

.modal-body { padding: 18px 22px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; }
.modal-kpis-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.modal-kpis-strip.cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.modal-kpi-box { padding: 10px 12px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 2px; }
.mk-val { font-size: 1.05rem; font-weight: 800; color: #0f172a; }
.mk-val-sm { font-size: 0.86rem; font-weight: 700; color: #0f172a; }
.mk-lbl { font-size: 0.69rem; font-weight: 700; color: #64748b; text-transform: uppercase; }

.section-subtitle { margin: 0; font-size: 0.92rem; font-weight: 700; color: #0f172a; }
.modal-vr-students-box { padding: 12px 14px; border-radius: 14px; background: #f8fafc; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 8px; }
.modal-vr-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.m-vr-title { font-size: 0.8rem; font-weight: 700; color: #334155; }
.modal-vr-tags { display: flex; gap: 6px; }
.mini-cond-tag { font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 9999px; }
.mini-cond-tag.cond-tea { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
.mini-cond-tag.cond-tdah { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
.modal-vr-chips { display: flex; flex-wrap: wrap; gap: 6px; }

.student-enrolled-pill, .vr-student-enrolled-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 0.74rem;
  font-weight: 600;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #334155;
}
.student-enrolled-pill.has-played { background: #ecfdf5; border-color: #86efac; color: #15803d; }
.st-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.st-status { font-size: 0.69rem; opacity: 0.85; }
.vr-student-enrolled-pill.is-tea { background: #eff6ff; border-color: #93c5fd; color: #1e40af; }
.vr-student-enrolled-pill.is-tdah { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
.st-cond-badge { font-size: 0.68rem; font-weight: 800; }

.modal-sessions-scroll-list { display: flex; flex-direction: column; gap: 10px; max-height: 310px; overflow-y: auto; }
.modal-session-card-glass {
  width: 100%;
  text-align: left;
  padding: 12px 14px;
  border-radius: 13px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.modal-session-card-glass:hover { background: #ffffff; border-color: #93c5fd; }

.m-sess-header { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.m-sess-user { display: flex; align-items: center; gap: 10px; }
.m-sess-avatar, .m-sess-avatar-room { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #0071e3, #10b981); color: #ffffff; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.m-sess-user-text { display: flex; flex-direction: column; }
.m-sess-name { font-size: 0.86rem; font-weight: 700; color: #0f172a; }
.m-sess-date { font-size: 0.72rem; color: #64748b; }
.m-sess-time-badge { font-size: 0.74rem; font-weight: 700; color: #047857; background: #ecfdf5; padding: 3px 8px; border-radius: 7px; }
.m-sess-intents { display: flex; flex-wrap: wrap; gap: 5px; }
.m-intent-chip { font-size: 0.71rem; font-weight: 600; padding: 2px 7px; border-radius: 6px; border: 1px solid; }
.m-no-intents { font-size: 0.76rem; color: #94a3b8; }
.m-sess-footer { font-size: 0.74rem; font-weight: 700; color: #0071e3; text-align: right; }

.session-modal-hero { display: flex; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 14px; background: #f8fafc; border: 1px solid #e2e8f0; }
.hero-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #0071e3, #10b981); color: #ffffff; font-size: 1.1rem; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.hero-info { display: flex; flex-direction: column; gap: 2px; }
.hero-name { font-size: 1rem; font-weight: 800; color: #0f172a; }
.hero-email { font-size: 0.77rem; color: #64748b; }
.hero-room { font-size: 0.78rem; color: #334155; }

.session-ped-breakdown { display: flex; flex-direction: column; gap: 7px; padding: 10px 12px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; }
.ped-box-title { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #64748b; }
.ped-pills-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
.ped-cat-pill { font-size: 0.74rem; font-weight: 600; padding: 3px 9px; border-radius: 9999px; }

.intents-modal-list { display: flex; flex-direction: column; gap: 7px; }
.intent-modal-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 12px; border-radius: 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid; }
.intent-row-left { display: flex; align-items: center; gap: 8px; }
.intent-modal-label { display: block; font-size: 0.85rem; font-weight: 700; color: #0f172a; }
.intent-cat-sub { display: block; font-size: 0.7rem; color: #64748b; }
.intent-modal-qty { font-size: 0.84rem; font-weight: 800; }
.empty-hint-text { margin: 0; font-size: 0.8rem; color: #64748b; }

@media (max-width: 1024px) {
  .kpi-bento-grid, .insights-strip, .charts-bento-grid, .salas-compact-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .charts-bento-grid, .salas-compact-grid, .insights-strip {
    grid-template-columns: 1fr;
  }
  .compact-session-row, .compact-student-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}

@media (max-width: 640px) {
  .bento-header { padding: 16px; }
  .bento-header-left { flex-basis: 100%; gap: 12px; }
  .bento-header-actions { width: 100%; }
  .bento-header-actions > * { flex: 1 1 calc(50% - 6px); min-width: 130px; justify-content: center; }
  .global-filters-bar { padding: 10px; gap: 8px; }
  .filter-field { min-width: 100%; flex: 1 1 100%; }
  .analytics-segmented-nav { width: 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .seg-nav-btn { justify-content: center; padding: 8px 6px; font-size: 0.76rem; }
  .kpi-bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .kpi-label { font-size: 0.68rem; line-height: 1.2; min-width: 0; overflow-wrap: break-word; }
  .kpi-icon-box { width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0; }
  .kpi-number { font-size: 1.38rem; }
  .glass-panel { padding: 14px; border-radius: 16px; }
  .card-head-flex { flex-direction: column; align-items: flex-start; gap: 6px; }
  .fac-mini-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .student-metrics-inline { flex-wrap: wrap; }
  .student-profile-bar-col { min-width: 0; width: 100%; }
  .sess-col-meta { flex-wrap: wrap; }
  .toolbar-right-filters { width: 100%; justify-content: stretch; flex-basis: 100%; }
  .search-input-wrap { max-width: 100%; width: 100%; }
  .modal-overlay { padding: 10px; }
  .modal-glass-container { border-radius: 18px; max-height: 92dvh; }
  .modal-header, .modal-body { padding: 14px 16px; }
  .modal-kpis-strip, .modal-kpis-strip.cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .session-modal-hero { flex-direction: column; align-items: flex-start; gap: 10px; }
  .pagination-bar { flex-direction: column; align-items: center; text-align: center; }
}

@media (max-width: 380px) {
  .kpi-bento-grid {
    grid-template-columns: 1fr;
  }
}
</style>
