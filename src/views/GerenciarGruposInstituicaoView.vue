<style scoped src="../css/HomeView.css"></style>

<template>
  <div class="home-layout">
    <div class="animated-background"></div>

    <!-- Toast Flutuante Global -->
    <Transition name="toast-slide">
      <div v-if="toast.visivel" :class="['floating-toast-glass', toast.tipo]">
        <div class="toast-icon-circle">
          <span v-if="toast.tipo === 'success'">✓</span>
          <span v-else-if="toast.tipo === 'error'">✕</span>
          <span v-else>ℹ</span>
        </div>
        <div class="toast-text-group">
          <span class="toast-title">{{ toast.titulo }}</span>
          <span class="toast-message">{{ toast.mensagem }}</span>
        </div>
        <button type="button" class="toast-close-btn" @click="fecharToast" aria-label="Fechar">&times;</button>
      </div>
    </Transition>

    <TopNavbar :user-data="userData" />

    <main class="main-content">
      <div v-if="isLoading" class="loading-state stagger-in">
        <div class="spinner"></div>
        <p>A carregar gestão de grupos...</p>
      </div>

      <div v-else class="grupos-inst-page">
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
                  <span>Gestão de Turmas</span>
                </span>
                <span class="integrity-pill" title="Remoções e encerramentos preservam 100% dos resultados VR">
                  🛡️ Dados Científicos Preservados
                </span>
              </div>
              <h1 class="inst-welcome-title">Grupos da Instituição</h1>
              <p class="inst-welcome-sub">
                Crie turmas, gerencie participantes, altere responsáveis ou encerre grupos mantendo todo o histórico VR intacto.
              </p>
            </div>
          </div>

          <div class="bento-header-actions">
            <button
              type="button"
              class="btn-refresh-glass"
              :class="{ 'is-spinning': refreshing }"
              :disabled="refreshing"
              @click="atualizarTudo"
              title="Atualizar grupos e membros"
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
              class="btn-primary-gradient"
              @click="abrirModalCriarGrupo"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" class="icon-svg">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              <span>Novo Grupo</span>
            </button>
          </div>
        </header>

        <!-- 2. BENTO KPIs (3 CARDS) -->
        <section class="kpi-bento-grid-3" aria-label="Resumo dos grupos">
          <button
            type="button"
            class="kpi-bento-card"
            :class="{ 'is-focused': abaAtiva === 'ativos' }"
            style="--stagger-idx: 0"
            @click="ativarAba('ativos')"
          >
            <div class="kpi-card-top">
              <span class="kpi-label">Grupos Ativos</span>
              <span class="kpi-icon-box blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </span>
            </div>
            <div class="kpi-value-row">
              <span class="kpi-number">{{ gruposAtivos.length }}</span>
            </div>
            <p class="kpi-sub">Disponíveis para novas salas e sessões VR</p>
          </button>

          <div class="kpi-bento-card static-kpi" style="--stagger-idx: 1">
            <div class="kpi-card-top">
              <span class="kpi-label">Participantes Vinculados</span>
              <span class="kpi-icon-box emerald">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <polyline points="16 11 18 13 22 9"></polyline>
                </svg>
              </span>
            </div>
            <div class="kpi-value-row">
              <span class="kpi-number">{{ totalParticipantesAlocados }}</span>
            </div>
            <p class="kpi-sub">{{ totalParticipantesUnicos }} pessoa(s) únicas em grupos ativos</p>
          </div>

          <button
            type="button"
            class="kpi-bento-card"
            :class="{ 'is-focused': abaAtiva === 'encerrados' }"
            style="--stagger-idx: 2"
            @click="ativarAba('encerrados')"
          >
            <div class="kpi-card-top">
              <span class="kpi-label">Grupos Encerrados</span>
              <span class="kpi-icon-box slate">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="21 8 21 21 3 21 3 8"></polyline>
                  <rect x="1" y="3" width="22" height="5"></rect>
                  <line x1="10" y1="12" x2="14" y2="12"></line>
                </svg>
              </span>
            </div>
            <div class="kpi-value-row">
              <span class="kpi-number">{{ gruposEncerrados.length }}</span>
            </div>
            <p class="kpi-sub">Histórico VR preservado &middot; Reativável a qualquer momento</p>
          </button>
        </section>

        <!-- 3. WORKSPACE PRINCIPAL UNIFICADO -->
        <section class="workspace-glass-panel">
          <div class="workspace-topbar">
            <div class="segmented-tabs" role="tablist" aria-label="Status dos grupos">
              <span
                class="segmented-slider"
                :class="{ 'is-right': abaAtiva === 'encerrados' }"
                aria-hidden="true"
              ></span>
              <button
                type="button"
                role="tab"
                :aria-selected="abaAtiva === 'ativos'"
                class="segmented-tab-btn"
                :class="{ active: abaAtiva === 'ativos' }"
                @click="ativarAba('ativos')"
              >
                <span>Ativos</span>
                <span class="tab-count-pill">{{ gruposAtivos.length }}</span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="abaAtiva === 'encerrados'"
                class="segmented-tab-btn"
                :class="{ active: abaAtiva === 'encerrados' }"
                @click="ativarAba('encerrados')"
              >
                <span>Encerrados</span>
                <span class="tab-count-pill">{{ gruposEncerrados.length }}</span>
              </button>
            </div>

            <div class="workspace-filters-right">
              <select v-model="filtroFacilitadorId" class="filter-select-glass" aria-label="Filtrar por facilitador">
                <option value="">Todos os facilitadores</option>
                <option
                  v-for="fac in opcoesFacilitadoresFiltro"
                  :key="fac.id"
                  :value="fac.id"
                  class="notranslate"
                  translate="no"
                >
                  {{ fac.nome }}
                </option>
              </select>

              <div class="workspace-search-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-svg">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  v-model="buscaTexto"
                  type="text"
                  class="workspace-search-input"
                  placeholder="Buscar grupo, facilitador ou pessoa..."
                  aria-label="Pesquisar grupos"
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
          </div>

          <!-- Skeleton Shimmer -->
          <div v-if="loadingGrupos" class="compact-groups-grid">
            <div v-for="n in 6" :key="n" class="skeleton-card shimmer"></div>
          </div>

          <!-- Lista / Grade de Grupos -->
          <Transition v-else name="workspace-tab" mode="out-in">
            <div :key="abaAtiva" class="workspace-body">
              <div v-if="gruposPaginados.length === 0" class="empty-workspace-glass">
                <div class="empty-icon-circle">{{ abaAtiva === 'ativos' ? '👥' : '🗄️' }}</div>
                <h4>
                  {{ abaAtiva === 'ativos' ? 'Nenhum grupo ativo encontrado' : 'Nenhum grupo encerrado' }}
                </h4>
                <p v-if="buscaTexto || filtroFacilitadorId">
                  Tente limpar os filtros de busca ou facilitador.
                </p>
                <p v-else-if="abaAtiva === 'ativos'">
                  Crie o primeiro grupo da instituição clicando em "+ Novo Grupo".
                </p>
                <p v-else>
                  Quando um grupo for encerrado, ele ficará arquivado aqui preservando todas as simulações VR.
                </p>
              </div>

              <div v-else class="compact-groups-grid">
                <article
                  v-for="grupo in gruposPaginados"
                  :key="grupo.id"
                  class="compact-group-card"
                  :class="{ 'is-archived-card': grupo.status === 'encerrado' }"
                  tabindex="0"
                  @click="abrirDrawerGrupo(grupo)"
                  @keydown.enter="abrirDrawerGrupo(grupo)"
                >
                  <div class="group-card-head">
                    <span :class="['status-pill', grupo.status === 'encerrado' ? 'is-archived' : 'is-active']">
                      <span class="status-dot"></span>
                      {{ grupo.status === 'encerrado' ? 'Encerrado' : 'Ativo' }}
                    </span>

                    <div class="head-right-badges">
                      <span v-if="getSalasCountGrupo(grupo.id) > 0" class="mini-rooms-pill" title="Salas VR vinculadas a este grupo">
                        🥽 {{ getSalasCountGrupo(grupo.id) }}
                      </span>
                      <span class="members-count-pill">
                        {{ grupo.participantes.length }} {{ grupo.participantes.length === 1 ? 'pessoa' : 'pessoas' }}
                      </span>
                    </div>
                  </div>

                  <h4 class="compact-group-title notranslate" translate="no" :title="grupo.nome">
                    {{ grupo.nome }}
                  </h4>

                  <div class="group-fac-line">
                    <span class="fac-caption">Responsável:</span>
                    <span class="fac-name notranslate" translate="no" :title="grupo.facilitadorNome || 'Não informado'">
                      {{ grupo.facilitadorNome || 'Não informado' }}
                    </span>
                  </div>

                  <div class="group-card-foot">
                    <div class="avatars-stack" v-if="grupo.participantes.length > 0">
                      <span
                        v-for="(part, idx) in grupo.participantes.slice(0, 4)"
                        :key="part.id || idx"
                        class="mini-avatar-dot notranslate"
                        translate="no"
                        :title="part.nome || part.email"
                      >
                        {{ getInicial(part.nome) }}
                      </span>
                      <span v-if="grupo.participantes.length > 4" class="more-avatars-tag">
                        +{{ grupo.participantes.length - 4 }}
                      </span>
                    </div>
                    <span v-else class="no-members-hint">Sem participantes</span>

                    <span class="manage-link-arrow">
                      <span>{{ grupo.status === 'encerrado' ? 'Histórico' : 'Gerenciar' }}</span>
                      <span class="arrow-slide">&rarr;</span>
                    </span>
                  </div>
                </article>
              </div>
            </div>
          </Transition>

          <!-- Paginação -->
          <footer v-if="!loadingGrupos && gruposFiltrados.length > 0" class="workspace-pagination-bar">
            <span class="pagination-summary">
              Mostrando <strong>{{ faixaInicio }}–{{ faixaFim }}</strong> de <strong>{{ gruposFiltrados.length }}</strong> grupos
            </span>

            <div v-if="totalPaginas > 1" class="pagination-controls">
              <button type="button" class="page-nav-btn" :disabled="paginaAtual === 1" @click="paginaAtual--">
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
              <button type="button" class="page-nav-btn" :disabled="paginaAtual === totalPaginas" @click="paginaAtual++">
                Próxima &rsaquo;
              </button>
            </div>
          </footer>
        </section>
      </div>
    </main>

    <!-- 4. DRAWER LATERAL APPLE GLASS: GESTÃO COMPLETA DO GRUPO -->
    <Teleport to="body">
      <Transition name="glass-slide">
        <div v-if="grupoSelecionado" class="side-panel-overlay" @click.self="fecharDrawer">
          <aside class="side-panel-glass" aria-label="Gerenciar grupo">
            <!-- Header do Drawer -->
            <div class="panel-header-glass">
              <div class="header-left-drawer">
                <div class="drawer-kicker-row">
                  <span class="panel-kicker">
                    {{ grupoSelecionado.status === 'encerrado' ? 'GRUPO ENCERRADO' : 'GERENCIAR GRUPO' }}
                  </span>
                  <span v-if="getSalasCountGrupo(grupoSelecionado.id) > 0" class="drawer-rooms-pill">
                    🥽 {{ getSalasCountGrupo(grupoSelecionado.id) }} sala(s) VR
                  </span>
                </div>

                <!-- Renomear Inline -->
                <div v-if="editandoNome" class="edit-name-group">
                  <input
                    v-model="novoNomeGrupo"
                    type="text"
                    class="input-edit-name"
                    placeholder="Nome do grupo"
                    @keyup.enter="salvarNomeGrupo"
                    @keyup.esc="editandoNome = false"
                  />
                  <div class="name-actions">
                    <button type="button" class="btn-name-save" :disabled="salvandoAcao" @click="salvarNomeGrupo" title="Salvar nome">
                      ✓
                    </button>
                    <button type="button" class="btn-name-cancel" :disabled="salvandoAcao" @click="editandoNome = false" title="Cancelar">
                      &times;
                    </button>
                  </div>
                </div>

                <div v-else class="title-with-edit">
                  <h2 class="panel-title-text notranslate" translate="no">{{ grupoSelecionado.nome }}</h2>
                  <button
                    type="button"
                    class="btn-icon-rename"
                    title="Renomear grupo"
                    @click="iniciarEdicaoNome"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                </div>

                <p class="data-badge">
                  Criado em {{ formatarData(grupoSelecionado.criadoEm) }}
                  <template v-if="grupoSelecionado.status === 'encerrado' && grupoSelecionado.encerradoEm">
                    &middot; Encerrado em {{ formatarData(grupoSelecionado.encerradoEm) }}
                  </template>
                </p>
              </div>

              <button type="button" class="btn-close-drawer" @click="fecharDrawer" aria-label="Fechar painel">&times;</button>
            </div>

            <!-- Corpo do Drawer -->
            <div class="panel-body-glass">
              <!-- Banner de Proteção Científica -->
              <div class="data-shield-banner">
                <span class="shield-icon">🛡️</span>
                <p>
                  <strong>Preservação científica ativa:</strong> remover pessoas ou encerrar o grupo nunca apaga os resultados das simulações VR já realizadas.
                </p>
              </div>

              <!-- Facilitador Responsável (Alterar inline) -->
              <div class="drawer-section-box">
                <div class="drawer-section-row">
                  <span class="drawer-sub-label">Facilitador Responsável</span>
                  <button
                    v-if="!editandoFacilitador && grupoSelecionado.status !== 'encerrado'"
                    type="button"
                    class="btn-inline-link"
                    @click="iniciarEdicaoFacilitador"
                  >
                    Alterar
                  </button>
                </div>

                <div v-if="editandoFacilitador" class="edit-fac-row">
                  <select v-model="novoFacilitadorId" class="glass-select-compact">
                    <option
                      v-for="fac in opcoesResponsaveis"
                      :key="fac.id"
                      :value="fac.id"
                      class="notranslate"
                      translate="no"
                    >
                      {{ fac.nome }} ({{ fac.cargoLabel }})
                    </option>
                  </select>
                  <button type="button" class="btn-name-save" :disabled="salvandoAcao" @click="salvarFacilitadorGrupo" title="Salvar responsável">
                    ✓
                  </button>
                  <button type="button" class="btn-name-cancel" :disabled="salvandoAcao" @click="editandoFacilitador = false" title="Cancelar">
                    &times;
                  </button>
                </div>

                <div v-else class="fac-display-pill notranslate" translate="no">
                  <span>👨‍🏫</span>
                  <span>{{ grupoSelecionado.facilitadorNome || 'Não informado' }}</span>
                </div>
              </div>

              <!-- Participantes Atuais + Adicionar -->
              <div class="members-header-row">
                <div class="members-title-group">
                  <h4 class="members-title">Participantes</h4>
                  <span class="count-badge">{{ grupoSelecionado.participantes.length }}</span>
                </div>
                <button
                  v-if="grupoSelecionado.status !== 'encerrado'"
                  type="button"
                  class="btn-toggle-add"
                  :disabled="salvandoAcao"
                  @click="togglePainelAdicionar"
                >
                  {{ painelAdicionarAberto ? 'Fechar Busca' : '+ Adicionar Pessoas' }}
                </button>
              </div>

              <!-- Painel Expansível: Adicionar Pessoas -->
              <Transition name="expand">
                <div v-if="painelAdicionarAberto && grupoSelecionado.status !== 'encerrado'" class="add-members-glass-box">
                  <div class="add-search-row">
                    <input
                      v-model="buscaAdicionar"
                      type="text"
                      class="glass-search-input-sm"
                      placeholder="Buscar por nome ou e-mail..."
                    />
                    <select v-model="filtroCargoAdicionar" class="glass-select-mini">
                      <option value="todos">Todos</option>
                      <option value="usuario">Prof. / Alunos</option>
                      <option value="facilitador">Facilitadores</option>
                    </select>
                  </div>

                  <div class="available-members-scroll">
                    <div
                      v-for="membro in membrosDisponiveisParaAdicionar"
                      :key="membro.id"
                      class="available-member-chip"
                    >
                      <div class="user-avatar-sm notranslate" translate="no">{{ getInicial(membro.nome) }}</div>
                      <div class="user-meta-info">
                        <span class="u-name notranslate" translate="no">{{ membro.nome }}</span>
                        <span class="u-mail notranslate" translate="no">{{ membro.email || 'Sem e-mail' }}</span>
                      </div>
                      <button
                        type="button"
                        class="btn-add-chip"
                        :disabled="salvandoAcao"
                        @click="adicionarParticipante(membro)"
                      >
                        + Adicionar
                      </button>
                    </div>
                    <p v-if="membrosDisponiveisParaAdicionar.length === 0" class="empty-hint-box">
                      Nenhuma pessoa disponível para adicionar com esse filtro.
                    </p>
                  </div>
                </div>
              </Transition>

              <!-- Lista de Participantes Atuais -->
              <div v-if="grupoSelecionado.participantes.length > 0" class="current-members-list">
                <div
                  v-for="part in grupoSelecionado.participantes"
                  :key="part.id"
                  class="member-row-glass"
                >
                  <div class="member-avatar notranslate" translate="no">{{ getInicial(part.nome) }}</div>
                  <div class="member-info">
                    <span class="member-name notranslate" translate="no">{{ part.nome }}</span>
                    <span class="member-email notranslate" translate="no">{{ part.email || 'E-mail não informado' }}</span>
                  </div>

                  <template v-if="grupoSelecionado.status !== 'encerrado'">
                    <div v-if="confirmandoRemocaoId === part.id" class="inline-remove-confirm">
                      <button
                        type="button"
                        class="btn-confirm-mini"
                        :disabled="salvandoAcao"
                        @click="executarRemocaoParticipante(part)"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        class="btn-cancel-mini"
                        :disabled="salvandoAcao"
                        @click="confirmandoRemocaoId = ''"
                      >
                        Cancelar
                      </button>
                    </div>
                    <button
                      v-else
                      type="button"
                      class="btn-remove-member"
                      title="Remover do grupo (resultados VR preservados)"
                      :disabled="salvandoAcao"
                      @click="confirmandoRemocaoId = part.id"
                    >
                      Remover
                    </button>
                  </template>
                </div>
              </div>
              <div v-else class="empty-members-box">
                Este grupo não possui participantes ativos no momento.
              </div>

              <!-- Seção de Ex-participantes (Histórico Preservado) -->
              <div v-if="exParticipantesLista.length > 0" class="ex-members-section">
                <div class="ex-members-header">
                  <span class="ex-title">Histórico de Ex-participantes ({{ exParticipantesLista.length }})</span>
                  <span class="ex-badge">Dados VR intactos</span>
                </div>
                <div class="ex-members-list">
                  <div v-for="ex in exParticipantesLista" :key="ex.id" class="ex-member-row">
                    <div class="ex-member-meta">
                      <span class="ex-name notranslate" translate="no">{{ ex.nome }}</span>
                      <span class="ex-date" v-if="ex.removidoEm">Removido em {{ formatarData(ex.removidoEm) }}</span>
                    </div>
                    <button
                      v-if="grupoSelecionado.status !== 'encerrado'"
                      type="button"
                      class="btn-readd-ex"
                      :disabled="salvandoAcao"
                      @click="readicionarExParticipante(ex)"
                    >
                      Readicionar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Rodapé do Drawer -->
            <div class="panel-footer-glass">
              <button
                v-if="grupoSelecionado.status !== 'encerrado'"
                type="button"
                class="btn-archive-group"
                :disabled="salvandoAcao"
                @click="abrirModalEncerrarGrupo"
              >
                Encerrar Grupo
              </button>
              <button
                v-else
                type="button"
                class="btn-reactivate-group"
                :disabled="salvandoAcao"
                @click="reativarGrupo"
              >
                ↺ Reativar Grupo
              </button>

              <button type="button" class="btn-close-drawer-bottom" @click="fecharDrawer">
                Concluir
              </button>
            </div>
          </aside>
        </div>
      </Transition>
    </Teleport>

    <!-- 5. MODAL: CRIAR NOVO GRUPO -->
    <Teleport to="body">
      <Transition name="glass-modal">
        <div v-if="modalCriarAberto" class="modal-overlay" @click.self="fecharModalCriarGrupo">
          <div class="modal-glass-box modal-create-group" @click.stop>
            <div class="modal-head">
              <div>
                <span class="modal-kicker">NOVA TURMA INSTITUCIONAL</span>
                <h3 class="modal-title-lg">Criar Novo Grupo</h3>
              </div>
              <button type="button" class="close-btn-round" @click="fecharModalCriarGrupo">&times;</button>
            </div>

            <div class="modal-body-scroll">
              <div class="form-field-glass">
                <label class="field-lbl">Nome do Grupo / Turma</label>
                <input
                  v-model="formCriar.nome"
                  type="text"
                  class="glass-input-lg"
                  placeholder="Ex: Turma Inclusão 2026 - Manhã"
                />
              </div>

              <div class="form-field-glass">
                <label class="field-lbl">Facilitador Responsável</label>
                <select v-model="formCriar.facilitadorId" class="glass-input-lg">
                  <option
                    v-for="fac in opcoesResponsaveis"
                    :key="fac.id"
                    :value="fac.id"
                    class="notranslate"
                    translate="no"
                  >
                    {{ fac.nome }} ({{ fac.cargoLabel }})
                  </option>
                </select>
              </div>

              <div class="form-field-glass">
                <div class="select-members-top">
                  <label class="field-lbl">
                    Selecionar Participantes ({{ formCriar.participantesIds.length }} selecionado(s))
                  </label>
                  <input
                    v-model="buscaCriarMembro"
                    type="text"
                    class="glass-search-input-sm"
                    placeholder="Filtrar por nome ou e-mail..."
                  />
                </div>

                <div class="create-members-checklist">
                  <button
                    v-for="membro in membrosParaCriarFiltrados"
                    :key="membro.id"
                    type="button"
                    class="check-member-item"
                    :class="{ 'is-checked': formCriar.participantesIds.includes(membro.id) }"
                    @click="toggleSelecionadoCriar(membro.id)"
                  >
                    <div class="check-box-square">
                      <span v-if="formCriar.participantesIds.includes(membro.id)">✓</span>
                    </div>
                    <div class="check-member-info">
                      <span class="check-name notranslate" translate="no">{{ membro.nome }}</span>
                      <span class="check-email notranslate" translate="no">{{ membro.email }}</span>
                    </div>
                    <span class="check-role-tag">
                      {{ isFacilitador(membro) ? 'Facilitador' : 'Prof. / Aluno' }}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div class="modal-foot-actions">
              <button type="button" class="btn-modal-cancel" :disabled="criandoGrupo" @click="fecharModalCriarGrupo">
                Cancelar
              </button>
              <button
                type="button"
                class="btn-primary-gradient"
                :disabled="criandoGrupo || !formCriar.nome.trim() || formCriar.participantesIds.length === 0"
                @click="criarGrupo"
              >
                {{ criandoGrupo ? 'Salvando...' : `Criar Grupo (${formCriar.participantesIds.length})` }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 6. MODAL: CONFIRMAR ENCERRAMENTO DE GRUPO (SOFT DELETE) -->
    <Teleport to="body">
      <Transition name="glass-modal">
        <div v-if="modalEncerrarAberto && grupoSelecionado" class="modal-overlay" @click.self="modalEncerrarAberto = false">
          <div class="modal-glass-box modal-archive-confirm" @click.stop>
            <div class="archive-icon-circle">
              <span>{{ salasAtivasDoGrupoSelecionado.length > 0 ? '⛔' : '🗄️' }}</span>
            </div>

            <template v-if="salasAtivasDoGrupoSelecionado.length > 0">
              <h3 class="modal-title-center">Sala VR Ativa no Momento</h3>
              <p class="modal-desc-center">
                O grupo <strong class="notranslate" translate="no">{{ grupoSelecionado.nome }}</strong> está vinculado a
                {{ salasAtivasDoGrupoSelecionado.length }} sala(s) com sessão VR em andamento. Encerre a simulação antes de arquivar o grupo.
              </p>
              <div class="modal-foot-center">
                <button type="button" class="btn-modal-cancel" @click="modalEncerrarAberto = false">
                  Entendido
                </button>
              </div>
            </template>

            <template v-else>
              <h3 class="modal-title-center">Encerrar este grupo?</h3>
              <p class="modal-desc-center">
                O grupo <strong class="notranslate" translate="no">{{ grupoSelecionado.nome }}</strong> será movido para <strong>Encerrados</strong> e deixará de aparecer para novas salas.
              </p>

              <div class="archive-guarantee-box">
                <div>✓ Todos os resultados, gráficos e sessões VR permanecem 100% preservados.</div>
                <div>✓ Você poderá reativar o grupo a qualquer momento na aba "Encerrados".</div>
              </div>

              <div class="modal-foot-actions">
                <button type="button" class="btn-modal-cancel" :disabled="salvandoAcao" @click="modalEncerrarAberto = false">
                  Cancelar
                </button>
                <button type="button" class="btn-confirm-archive" :disabled="salvandoAcao" @click="executarEncerramentoGrupo">
                  {{ salvandoAcao ? 'Encerrando...' : 'Sim, Encerrar Grupo' }}
                </button>
              </div>
            </template>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { database } from '../firebase'
import { ref as dbRef, get, push, set, update } from 'firebase/database'
import { useAuthStore } from '../stores/auth'
import { useInstituicaoHomeStore } from '../stores/instituicaoHome'
import { isSalaAtiva } from '../utils/salaUtils'
import TopNavbar from '../components/generic/TopNavbar.vue'

const router = useRouter()
const authStore = useAuthStore()
const instStore = useInstituicaoHomeStore()

const isLoading = ref(true)
const loadingGrupos = ref(true)
const refreshing = ref(false)
const userData = ref({})
const grupos = ref([])

// Filtros e paginação
const abaAtiva = ref('ativos')
const buscaTexto = ref('')
const filtroFacilitadorId = ref('')
const paginaAtual = ref(1)
const ITENS_POR_PAGINA = 6

// Drawer de Gestão
const grupoSelecionado = ref(null)
const editandoNome = ref(false)
const novoNomeGrupo = ref('')
const editandoFacilitador = ref(false)
const novoFacilitadorId = ref('')
const painelAdicionarAberto = ref(false)
const buscaAdicionar = ref('')
const filtroCargoAdicionar = ref('todos')
const confirmandoRemocaoId = ref('')
const salvandoAcao = ref(false)
const modalEncerrarAberto = ref(false)

// Modal Criar Grupo
const modalCriarAberto = ref(false)
const criandoGrupo = ref(false)
const buscaCriarMembro = ref('')
const formCriar = reactive({
  nome: '',
  facilitadorId: '',
  participantesIds: []
})

// Toast
const toast = reactive({
  visivel: false,
  tipo: 'success',
  titulo: '',
  mensagem: ''
})
let toastTimer = null

const mostrarToast = (tipo, titulo, mensagem) => {
  toast.tipo = tipo
  toast.titulo = titulo
  toast.mensagem = mensagem
  toast.visivel = true
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.visivel = false
  }, 3600)
}

const fecharToast = () => {
  toast.visivel = false
}

const instId = computed(() => userData.value?.id || userData.value?.instituicaoId || '')

const initials = computed(() => {
  const nome = userData.value.nomeFaculdade || userData.value.nomeInstituicao || userData.value.nome || '?'
  const nomes = String(nome).trim().split(/\s+/)
  if (nomes.length === 1) {
    return nomes[0].length <= 4 ? nomes[0].toUpperCase() : nomes[0].substring(0, 2).toUpperCase()
  }
  return (nomes[0][0] + nomes[nomes.length - 1][0]).toUpperCase()
})

const getInicial = (nome) => (String(nome || 'U').trim().charAt(0) || 'U').toUpperCase()

const isFacilitador = (membro) => {
  const t = (membro?.tipoCadastro || membro?.tipo || '').toLowerCase()
  return t.includes('facilitador')
}

const normalizarParticipantes = (raw) => {
  if (!raw) return []
  if (Array.isArray(raw)) return raw.filter(Boolean)
  if (typeof raw === 'object') {
    return Object.entries(raw)
      .filter(([, val]) => Boolean(val))
      .map(([key, val]) =>
        typeof val === 'object' ? { id: val.id || key, ...val } : { id: key, nome: String(val), email: '' }
      )
  }
  return []
}

const normalizarExParticipantes = (raw) => {
  if (!raw || typeof raw !== 'object') return {}
  if (Array.isArray(raw)) {
    const obj = {}
    raw.filter(Boolean).forEach((item, idx) => {
      const id = item.id || `ex_${idx}`
      obj[id] = { id, ...item }
    })
    return obj
  }
  return { ...raw }
}

const formatarData = (iso) => {
  if (!iso) return 'Recentemente'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return 'Recentemente'
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const sincronizarContadorHome = () => {
  const ativos = grupos.value.filter((g) => g.status !== 'encerrado').length
  instStore.definirGruposCount(ativos)
}

const carregarGrupos = async () => {
  const idInst = instId.value
  if (!idInst) {
    loadingGrupos.value = false
    return
  }

  try {
    const snap = await get(dbRef(database, `instituicoes/${idInst}/grupos`))
    if (snap.exists()) {
      const raw = snap.val()
      grupos.value = Object.keys(raw)
        .filter((key) => raw[key] && typeof raw[key] === 'object')
        .map((key) => {
          const g = raw[key]
          return {
            id: key,
            ...g,
            status: g.status === 'encerrado' ? 'encerrado' : 'ativo',
            participantes: normalizarParticipantes(g.participantes),
            exParticipantes: normalizarExParticipantes(g.exParticipantes)
          }
        })
        .sort((a, b) => new Date(b.criadoEm || 0).getTime() - new Date(a.criadoEm || 0).getTime())
    } else {
      grupos.value = []
    }
    sincronizarContadorHome()
  } catch (err) {
    console.error('Erro ao buscar grupos da instituição:', err)
    mostrarToast('error', 'Erro ao carregar', 'Não foi possível carregar os grupos da instituição.')
  } finally {
    loadingGrupos.value = false
  }
}

const atualizarTudo = async () => {
  refreshing.value = true
  try {
    await Promise.all([
      instStore.carregarDados(userData.value, { force: true }),
      carregarGrupos()
    ])
    mostrarToast('info', 'Sincronizado', 'Lista de grupos e membros atualizada.')
  } finally {
    refreshing.value = false
  }
}

const gruposAtivos = computed(() => grupos.value.filter((g) => g.status !== 'encerrado'))
const gruposEncerrados = computed(() => grupos.value.filter((g) => g.status === 'encerrado'))

const totalParticipantesAlocados = computed(() =>
  gruposAtivos.value.reduce((acc, g) => acc + g.participantes.length, 0)
)

const totalParticipantesUnicos = computed(() => {
  const ids = new Set()
  for (const g of gruposAtivos.value) {
    for (const p of g.participantes) {
      if (p.id) ids.add(p.id)
    }
  }
  return ids.size
})

const opcoesResponsaveis = computed(() => {
  const instNome = userData.value.nomeFaculdade || userData.value.nomeInstituicao || 'Administração da Instituição'
  const facs = instStore.membros
    .filter(isFacilitador)
    .map((f) => ({ id: f.id, nome: f.nome, cargoLabel: 'Facilitador' }))

  return [{ id: instId.value, nome: instNome, cargoLabel: 'Instituição' }, ...facs]
})

const opcoesFacilitadoresFiltro = computed(() => {
  const mapa = new Map()
  for (const g of grupos.value) {
    if (g.facilitadorId) {
      mapa.set(g.facilitadorId, g.facilitadorNome || 'Responsável')
    }
  }
  return Array.from(mapa.entries())
    .map(([id, nome]) => ({ id, nome }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
})

const salasPorGrupoMap = computed(() => {
  const mapa = {}
  for (const sala of instStore.salasVR) {
    if (sala.targetType === 'grupo' && sala.targetId) {
      if (!mapa[sala.targetId]) mapa[sala.targetId] = []
      mapa[sala.targetId].push(sala)
    }
  }
  return mapa
})

const getSalasCountGrupo = (grupoId) => (salasPorGrupoMap.value[grupoId] || []).length

const salasAtivasDoGrupoSelecionado = computed(() => {
  if (!grupoSelecionado.value?.id) return []
  return (salasPorGrupoMap.value[grupoSelecionado.value.id] || []).filter((s) => isSalaAtiva(s))
})

const gruposFiltrados = computed(() => {
  const base = abaAtiva.value === 'ativos' ? gruposAtivos.value : gruposEncerrados.value
  const termo = buscaTexto.value.trim().toLowerCase()

  return base.filter((g) => {
    if (filtroFacilitadorId.value && g.facilitadorId !== filtroFacilitadorId.value) return false
    if (!termo) return true

    const matchGrupo = (g.nome || '').toLowerCase().includes(termo)
    const matchFac = (g.facilitadorNome || '').toLowerCase().includes(termo)
    const matchPart = g.participantes.some(
      (p) => (p.nome || '').toLowerCase().includes(termo) || (p.email || '').toLowerCase().includes(termo)
    )
    return matchGrupo || matchFac || matchPart
  })
})

const totalPaginas = computed(() => Math.max(1, Math.ceil(gruposFiltrados.value.length / ITENS_POR_PAGINA)))

const gruposPaginados = computed(() => {
  const start = (paginaAtual.value - 1) * ITENS_POR_PAGINA
  return gruposFiltrados.value.slice(start, start + ITENS_POR_PAGINA)
})

const faixaInicio = computed(() =>
  gruposFiltrados.value.length === 0 ? 0 : (paginaAtual.value - 1) * ITENS_POR_PAGINA + 1
)

const faixaFim = computed(() =>
  Math.min(paginaAtual.value * ITENS_POR_PAGINA, gruposFiltrados.value.length)
)

const paginasVisiveis = computed(() => {
  const total = totalPaginas.value
  const atual = paginaAtual.value
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  if (atual <= 3) return [1, 2, 3, 4, '...', total]
  if (atual >= total - 2) return [1, '...', total - 3, total - 2, total - 1, total]
  return [1, '...', atual - 1, atual, atual + 1, '...', total]
})

const ativarAba = (aba) => {
  if (abaAtiva.value === aba) return
  abaAtiva.value = aba
  paginaAtual.value = 1
}

// ----- Gestão no Drawer -----
const abrirDrawerGrupo = (grupo) => {
  grupoSelecionado.value = {
    ...grupo,
    participantes: [...grupo.participantes],
    exParticipantes: { ...grupo.exParticipantes }
  }
  editandoNome.value = false
  editandoFacilitador.value = false
  painelAdicionarAberto.value = false
  buscaAdicionar.value = ''
  confirmandoRemocaoId.value = ''
}

const fecharDrawer = () => {
  grupoSelecionado.value = null
  editandoNome.value = false
  editandoFacilitador.value = false
  painelAdicionarAberto.value = false
  confirmandoRemocaoId.value = ''
}

const iniciarEdicaoNome = () => {
  novoNomeGrupo.value = grupoSelecionado.value.nome
  editandoNome.value = true
}

const salvarNomeGrupo = async () => {
  const nomeLimpo = novoNomeGrupo.value.trim()
  if (!nomeLimpo || !grupoSelecionado.value) return
  salvandoAcao.value = true
  try {
    const agora = new Date().toISOString()
    await update(dbRef(database, `instituicoes/${instId.value}/grupos/${grupoSelecionado.value.id}`), {
      nome: nomeLimpo,
      atualizadoEm: agora
    })
    grupoSelecionado.value.nome = nomeLimpo
    const idx = grupos.value.findIndex((g) => g.id === grupoSelecionado.value.id)
    if (idx !== -1) grupos.value[idx].nome = nomeLimpo
    editandoNome.value = false
    mostrarToast('success', 'Grupo renomeado', `Nome atualizado para "${nomeLimpo}".`)
  } catch (err) {
    console.error('Erro ao renomear grupo:', err)
    mostrarToast('error', 'Erro', 'Não foi possível renomear o grupo.')
  } finally {
    salvandoAcao.value = false
  }
}

const iniciarEdicaoFacilitador = () => {
  novoFacilitadorId.value = grupoSelecionado.value.facilitadorId || instId.value
  editandoFacilitador.value = true
}

const salvarFacilitadorGrupo = async () => {
  if (!grupoSelecionado.value) return
  const escolhido = opcoesResponsaveis.value.find((o) => o.id === novoFacilitadorId.value)
  if (!escolhido) return

  salvandoAcao.value = true
  try {
    const agora = new Date().toISOString()
    await update(dbRef(database, `instituicoes/${instId.value}/grupos/${grupoSelecionado.value.id}`), {
      facilitadorId: escolhido.id,
      facilitadorNome: escolhido.nome,
      atualizadoEm: agora
    })
    grupoSelecionado.value.facilitadorId = escolhido.id
    grupoSelecionado.value.facilitadorNome = escolhido.nome
    const idx = grupos.value.findIndex((g) => g.id === grupoSelecionado.value.id)
    if (idx !== -1) {
      grupos.value[idx].facilitadorId = escolhido.id
      grupos.value[idx].facilitadorNome = escolhido.nome
    }
    editandoFacilitador.value = false
    mostrarToast('success', 'Responsável atualizado', `Novo responsável: ${escolhido.nome}.`)
  } catch (err) {
    console.error('Erro ao alterar facilitador:', err)
    mostrarToast('error', 'Erro', 'Não foi possível alterar o responsável pelo grupo.')
  } finally {
    salvandoAcao.value = false
  }
}

const togglePainelAdicionar = () => {
  painelAdicionarAberto.value = !painelAdicionarAberto.value
  if (painelAdicionarAberto.value) {
    buscaAdicionar.value = ''
    filtroCargoAdicionar.value = 'todos'
  }
}

const membrosDisponiveisParaAdicionar = computed(() => {
  if (!grupoSelecionado.value) return []
  const idsNoGrupo = new Set(grupoSelecionado.value.participantes.map((p) => p.id))
  const termo = buscaAdicionar.value.trim().toLowerCase()

  return instStore.membros.filter((m) => {
    if (idsNoGrupo.has(m.id)) return false
    if (filtroCargoAdicionar.value === 'facilitador' && !isFacilitador(m)) return false
    if (filtroCargoAdicionar.value === 'usuario' && isFacilitador(m)) return false
    if (termo) {
      return (m.nome || '').toLowerCase().includes(termo) || (m.email || '').toLowerCase().includes(termo)
    }
    return true
  })
})

const atualizarGrupoLocal = (idGrupo, updater) => {
  const idx = grupos.value.findIndex((g) => g.id === idGrupo)
  if (idx !== -1) {
    grupos.value[idx] = updater({ ...grupos.value[idx] })
  }
}

const adicionarParticipante = async (userToAdd) => {
  if (!grupoSelecionado.value) return
  salvandoAcao.value = true
  try {
    const novoPart = {
      id: userToAdd.id,
      nome: userToAdd.nome || 'Participante',
      email: userToAdd.email || '',
      tipo: userToAdd.tipoCadastro || userToAdd.tipo || 'Usuário'
    }
    const novaLista = [...grupoSelecionado.value.participantes, novoPart]
    const agora = new Date().toISOString()

    await update(dbRef(database, `instituicoes/${instId.value}/grupos/${grupoSelecionado.value.id}`), {
      participantes: novaLista,
      [`exParticipantes/${userToAdd.id}`]: null,
      atualizadoEm: agora
    })

    grupoSelecionado.value.participantes = novaLista
    delete grupoSelecionado.value.exParticipantes[userToAdd.id]

    atualizarGrupoLocal(grupoSelecionado.value.id, (g) => {
      const nextEx = { ...g.exParticipantes }
      delete nextEx[userToAdd.id]
      return { ...g, participantes: [...novaLista], exParticipantes: nextEx }
    })

    mostrarToast('success', 'Pessoa adicionada', `${novoPart.nome} foi incluído(a) no grupo.`)
  } catch (err) {
    console.error('Erro ao adicionar participante:', err)
    mostrarToast('error', 'Erro', 'Não foi possível adicionar a pessoa ao grupo.')
  } finally {
    salvandoAcao.value = false
  }
}

const executarRemocaoParticipante = async (part) => {
  if (!grupoSelecionado.value) return
  salvandoAcao.value = true
  try {
    const novaLista = grupoSelecionado.value.participantes.filter((p) => p.id !== part.id)
    const agora = new Date().toISOString()
    const exRegistro = {
      id: part.id,
      nome: part.nome || 'Ex-participante',
      email: part.email || '',
      tipo: part.tipo || 'Usuário',
      removidoEm: agora
    }

    await update(dbRef(database, `instituicoes/${instId.value}/grupos/${grupoSelecionado.value.id}`), {
      participantes: novaLista,
      [`exParticipantes/${part.id}`]: exRegistro,
      atualizadoEm: agora
    })

    grupoSelecionado.value.participantes = novaLista
    grupoSelecionado.value.exParticipantes[part.id] = exRegistro
    confirmandoRemocaoId.value = ''

    atualizarGrupoLocal(grupoSelecionado.value.id, (g) => ({
      ...g,
      participantes: [...novaLista],
      exParticipantes: { ...g.exParticipantes, [part.id]: exRegistro }
    }))

    mostrarToast(
      'success',
      'Participante removido',
      `${part.nome} saiu do grupo. Todos os resultados VR continuam preservados.`
    )
  } catch (err) {
    console.error('Erro ao remover participante:', err)
    mostrarToast('error', 'Erro', 'Não foi possível remover o participante.')
  } finally {
    salvandoAcao.value = false
  }
}

const exParticipantesLista = computed(() => {
  if (!grupoSelecionado.value?.exParticipantes) return []
  return Object.values(grupoSelecionado.value.exParticipantes).sort(
    (a, b) => new Date(b.removidoEm || 0).getTime() - new Date(a.removidoEm || 0).getTime()
  )
})

const readicionarExParticipante = async (ex) => {
  const membroOriginal = instStore.membros.find((m) => m.id === ex.id) || ex
  await adicionarParticipante(membroOriginal)
}

const abrirModalEncerrarGrupo = () => {
  modalEncerrarAberto.value = true
}

const executarEncerramentoGrupo = async () => {
  if (!grupoSelecionado.value || salasAtivasDoGrupoSelecionado.value.length > 0) return
  salvandoAcao.value = true
  try {
    const agora = new Date().toISOString()
    await update(dbRef(database, `instituicoes/${instId.value}/grupos/${grupoSelecionado.value.id}`), {
      status: 'encerrado',
      encerradoEm: agora,
      encerradoPor: instId.value
    })

    const nomeGrupo = grupoSelecionado.value.nome
    const idGrupo = grupoSelecionado.value.id
    atualizarGrupoLocal(idGrupo, (g) => ({
      ...g,
      status: 'encerrado',
      encerradoEm: agora,
      encerradoPor: instId.value
    }))
    sincronizarContadorHome()

    modalEncerrarAberto.value = false
    fecharDrawer()
    mostrarToast('success', 'Grupo encerrado', `"${nomeGrupo}" foi arquivado com histórico VR 100% preservado.`)
  } catch (err) {
    console.error('Erro ao encerrar grupo:', err)
    mostrarToast('error', 'Erro', 'Não foi possível encerrar o grupo.')
  } finally {
    salvandoAcao.value = false
  }
}

const reativarGrupo = async () => {
  if (!grupoSelecionado.value) return
  salvandoAcao.value = true
  try {
    const agora = new Date().toISOString()
    await update(dbRef(database, `instituicoes/${instId.value}/grupos/${grupoSelecionado.value.id}`), {
      status: 'ativo',
      encerradoEm: null,
      reativadoEm: agora,
      atualizadoEm: agora
    })

    grupoSelecionado.value.status = 'ativo'
    grupoSelecionado.value.encerradoEm = null
    atualizarGrupoLocal(grupoSelecionado.value.id, (g) => ({
      ...g,
      status: 'ativo',
      encerradoEm: null
    }))
    sincronizarContadorHome()
    abaAtiva.value = 'ativos'
    mostrarToast('success', 'Grupo reativado', `"${grupoSelecionado.value.nome}" voltou para a lista de grupos ativos.`)
  } catch (err) {
    console.error('Erro ao reativar grupo:', err)
    mostrarToast('error', 'Erro', 'Não foi possível reativar o grupo.')
  } finally {
    salvandoAcao.value = false
  }
}

// ----- Criar Novo Grupo -----
const abrirModalCriarGrupo = () => {
  formCriar.nome = ''
  formCriar.facilitadorId = opcoesResponsaveis.value[0]?.id || instId.value
  formCriar.participantesIds = []
  buscaCriarMembro.value = ''
  modalCriarAberto.value = true
}

const fecharModalCriarGrupo = () => {
  modalCriarAberto.value = false
}

const membrosParaCriarFiltrados = computed(() => {
  const termo = buscaCriarMembro.value.trim().toLowerCase()
  if (!termo) return instStore.membros
  return instStore.membros.filter(
    (m) => (m.nome || '').toLowerCase().includes(termo) || (m.email || '').toLowerCase().includes(termo)
  )
})

const toggleSelecionadoCriar = (id) => {
  if (formCriar.participantesIds.includes(id)) {
    formCriar.participantesIds = formCriar.participantesIds.filter((item) => item !== id)
  } else {
    formCriar.participantesIds.push(id)
  }
}

const criarGrupo = async () => {
  const nomeLimpo = formCriar.nome.trim()
  if (!nomeLimpo || formCriar.participantesIds.length === 0) return

  criandoGrupo.value = true
  try {
    const resp = opcoesResponsaveis.value.find((o) => o.id === formCriar.facilitadorId) || opcoesResponsaveis.value[0]
    const participantesData = formCriar.participantesIds.map((id) => {
      const m = instStore.membros.find((u) => u.id === id)
      return {
        id,
        nome: m?.nome || 'Participante',
        email: m?.email || '',
        tipo: m?.tipoCadastro || m?.tipo || 'Usuário'
      }
    })

    const novoGrupoRef = push(dbRef(database, `instituicoes/${instId.value}/grupos`))
    const payload = {
      nome: nomeLimpo,
      facilitadorId: resp?.id || instId.value,
      facilitadorNome: resp?.nome || 'Instituição',
      instituicaoId: instId.value,
      participantes: participantesData,
      status: 'ativo',
      criadoEm: new Date().toISOString(),
      criadoPor: instId.value
    }

    await set(novoGrupoRef, payload)

    grupos.value.unshift({
      id: novoGrupoRef.key,
      ...payload,
      exParticipantes: {}
    })
    sincronizarContadorHome()
    abaAtiva.value = 'ativos'
    paginaAtual.value = 1
    modalCriarAberto.value = false
    mostrarToast('success', 'Grupo criado', `"${nomeLimpo}" criado com ${participantesData.length} participante(s).`)
  } catch (err) {
    console.error('Erro ao criar grupo:', err)
    mostrarToast('error', 'Erro ao criar', 'Não foi possível salvar o novo grupo.')
  } finally {
    criandoGrupo.value = false
  }
}

watch([buscaTexto, filtroFacilitadorId], () => {
  paginaAtual.value = 1
})

watch(totalPaginas, (novoTotal) => {
  if (paginaAtual.value > novoTotal) paginaAtual.value = novoTotal
})

onMounted(async () => {
  try {
    const profile = await authStore.getUserProfile()
    if (profile && profile.tipo !== 'indefinido') {
      userData.value = profile
      await Promise.all([instStore.carregarDados(profile), carregarGrupos()])
    } else {
      router.push('/')
    }
  } catch (error) {
    console.error('Erro ao inicializar gestão de grupos:', error)
  } finally {
    isLoading.value = false
  }
})

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer)
})
</script>

<style scoped>
.grupos-inst-page {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 18px;
  animation: bentoFadeIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes bentoFadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Toast Flutuante */
.floating-toast-glass {
  position: fixed;
  top: 22px;
  right: 24px;
  z-index: 12000;
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 380px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(226, 232, 240, 0.95);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.14);
}
.floating-toast-glass.success { border-left: 4px solid #10b981; }
.floating-toast-glass.error { border-left: 4px solid #ef4444; }
.floating-toast-glass.info { border-left: 4px solid #0071e3; }

.toast-icon-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.85rem;
  flex-shrink: 0;
  background: #f1f5f9;
  color: #0f172a;
}
.floating-toast-glass.success .toast-icon-circle { background: #dcfce7; color: #15803d; }
.floating-toast-glass.error .toast-icon-circle { background: #fee2e2; color: #b91c1c; }
.floating-toast-glass.info .toast-icon-circle { background: #eff6ff; color: #0071e3; }

.toast-text-group { display: flex; flex-direction: column; gap: 1px; }
.toast-title { font-size: 0.84rem; font-weight: 700; color: #0f172a; }
.toast-message { font-size: 0.77rem; color: #475569; line-height: 1.3; }
.toast-close-btn { border: none; background: transparent; color: #94a3b8; font-size: 1.15rem; cursor: pointer; padding: 0 4px; }

.toast-slide-enter-active, .toast-slide-leave-active { transition: all 0.25s ease; }
.toast-slide-enter-from, .toast-slide-leave-to { opacity: 0; transform: translateX(24px); }

/* Header Bento */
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

.bento-header-left { display: flex; align-items: center; gap: 18px; min-width: 0; flex: 1 1 320px; }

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
  box-shadow: 0 8px 20px rgba(0, 113, 227, 0.28);
  flex-shrink: 0;
}

.header-titles { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.header-badge-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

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

.pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: #0071e3; box-shadow: 0 0 8px #0071e3; }

.integrity-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 700;
  color: #047857;
  background: rgba(236, 253, 245, 0.95);
  border: 1px solid rgba(167, 243, 208, 0.95);
}

.inst-welcome-title { margin: 0; font-size: 1.5rem; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
.inst-welcome-sub { margin: 0; font-size: 0.88rem; color: #64748b; }

.bento-header-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.icon-svg { width: 16px; height: 16px; flex-shrink: 0; }

.btn-refresh-glass, .btn-primary-gradient {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  border-radius: 12px;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-refresh-glass {
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(203, 213, 225, 0.85);
  color: #334155;
}
.btn-refresh-glass:hover:not(:disabled) { background: #ffffff; border-color: #94a3b8; transform: translateY(-1px); }
.btn-refresh-glass.is-spinning .icon-svg { animation: spinSmooth 0.85s linear infinite; }
@keyframes spinSmooth { to { transform: rotate(360deg); } }

.btn-primary-gradient {
  background: linear-gradient(135deg, #0071e3 0%, #2563eb 100%);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(0, 113, 227, 0.25);
}
.btn-primary-gradient:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 12px 26px rgba(0, 113, 227, 0.34); }
.btn-primary-gradient:disabled { opacity: 0.55; cursor: not-allowed; }

/* 3 KPIs */
.kpi-bento-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.kpi-bento-card {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.76);
  backdrop-filter: blur(20px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  animation: kpiSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--stagger-idx, 0) * 60ms);
}
.kpi-bento-card.static-kpi { cursor: default; }
.kpi-bento-card:not(.static-kpi):hover { transform: translateY(-3px); background: rgba(255, 255, 255, 0.92); box-shadow: 0 14px 28px rgba(0, 113, 227, 0.1); }
.kpi-bento-card.is-focused { border-color: rgba(0, 113, 227, 0.45); box-shadow: 0 10px 26px rgba(0, 113, 227, 0.12), inset 0 0 0 1px rgba(0, 113, 227, 0.14); }

@keyframes kpiSlideUp {
  from { opacity: 0; transform: translateY(14px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.kpi-card-top { display: flex; align-items: center; justify-content: space-between; }
.kpi-label { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.45px; color: #64748b; }

.kpi-icon-box { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
.kpi-icon-box svg { width: 17px; height: 17px; }
.kpi-icon-box.blue { background: #eff6ff; color: #0071e3; border: 1px solid #bfdbfe; }
.kpi-icon-box.emerald { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
.kpi-icon-box.slate { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; }

.kpi-number { font-size: 1.75rem; font-weight: 800; color: #0f172a; line-height: 1; letter-spacing: -0.6px; }
.kpi-sub { margin: 0; font-size: 0.79rem; color: #64748b; }

/* Workspace */
.workspace-glass-panel {
  background: rgba(255, 255, 255, 0.76);
  backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 22px;
  padding: 20px 22px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.workspace-topbar { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }

.segmented-tabs {
  position: relative;
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  border-radius: 14px;
  background: rgba(241, 245, 249, 0.92);
  border: 1px solid rgba(226, 232, 240, 0.9);
  min-width: 260px;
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
.segmented-slider.is-right { transform: translateX(100%); }
.segmented-tab-btn {
  position: relative;
  z-index: 1;
  border: none;
  background: transparent;
  padding: 8px 16px;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
}
.segmented-tab-btn.active { color: #0071e3; }
.tab-count-pill { font-size: 0.72rem; font-weight: 700; padding: 1px 7px; border-radius: 9999px; background: rgba(148, 163, 184, 0.18); color: #475569; }
.segmented-tab-btn.active .tab-count-pill { background: rgba(0, 113, 227, 0.12); color: #0071e3; }

.workspace-filters-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: 1 1 320px; justify-content: flex-end; }

.filter-select-glass {
  padding: 9px 12px;
  border-radius: 12px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.88);
  font-size: 0.83rem;
  font-weight: 600;
  color: #334155;
  outline: none;
}

.workspace-search-box { position: relative; display: flex; align-items: center; flex: 1 1 220px; max-width: 320px; }
.search-svg { position: absolute; left: 12px; width: 16px; height: 16px; color: #94a3b8; pointer-events: none; }
.workspace-search-input {
  width: 100%;
  padding: 9px 32px 9px 36px;
  border-radius: 12px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.88);
  font-size: 0.84rem;
  color: #0f172a;
  outline: none;
}
.workspace-search-input:focus { background: #ffffff; border-color: #0071e3; box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.14); }
.btn-clear-search {
  position: absolute;
  right: 8px;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: rgba(226, 232, 240, 0.85);
  color: #475569;
  cursor: pointer;
}

/* Grid de Grupos */
.compact-groups-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }

.compact-group-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(226, 232, 240, 0.9);
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.03);
  cursor: pointer;
  transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
  min-width: 0;
}
.compact-group-card:hover, .compact-group-card:focus-visible {
  transform: translateY(-3px);
  background: #ffffff;
  border-color: rgba(147, 197, 253, 0.95);
  box-shadow: 0 12px 24px rgba(0, 113, 227, 0.1);
  outline: none;
}
.compact-group-card.is-archived-card { background: rgba(248, 250, 252, 0.85); border-style: dashed; }

.group-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.head-right-badges { display: flex; align-items: center; gap: 6px; }

.status-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 9999px; font-size: 0.71rem; font-weight: 700; }
.status-pill.is-active { background: #dcfce7; color: #15803d; border: 1px solid #86efac; }
.status-pill.is-archived { background: #f1f5f9; color: #64748b; border: 1px solid #cbd5e1; }
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: #94a3b8; }
.status-pill.is-active .status-dot { background: #16a34a; }

.mini-rooms-pill { font-size: 0.71rem; font-weight: 700; color: #0071e3; background: #eff6ff; border: 1px solid #bfdbfe; padding: 2px 7px; border-radius: 9999px; }
.members-count-pill { font-size: 0.72rem; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 9999px; }

.compact-group-title { margin: 0; font-size: 1.02rem; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.group-fac-line { display: flex; align-items: center; gap: 6px; font-size: 0.79rem; min-width: 0; }
.fac-caption { color: #64748b; flex-shrink: 0; }
.fac-name { font-weight: 600; color: #334155; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.group-card-foot { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 10px; border-top: 1px solid rgba(226, 232, 240, 0.7); }

.avatars-stack { display: flex; align-items: center; }
.mini-avatar-dot {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0071e3, #10b981);
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  margin-left: -6px;
}
.mini-avatar-dot:first-child { margin-left: 0; }
.more-avatars-tag { font-size: 0.72rem; font-weight: 700; color: #64748b; margin-left: 6px; }
.no-members-hint { font-size: 0.75rem; color: #94a3b8; }

.manage-link-arrow { display: inline-flex; align-items: center; gap: 5px; font-size: 0.8rem; font-weight: 700; color: #0071e3; }
.arrow-slide { transition: transform 0.2s ease; }
.compact-group-card:hover .arrow-slide { transform: translateX(4px); }

/* Skeleton & Empty */
.skeleton-card { height: 152px; border-radius: 16px; }
.shimmer { background: linear-gradient(90deg, rgba(241, 245, 249, 0.9) 25%, rgba(226, 232, 240, 0.7) 50%, rgba(241, 245, 249, 0.9) 75%); background-size: 200% 100%; animation: shimmerAnim 1.4s infinite linear; }
@keyframes shimmerAnim { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

.empty-workspace-glass { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 36px 20px; gap: 8px; color: #64748b; }
.empty-icon-circle { width: 52px; height: 52px; border-radius: 16px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
.empty-workspace-glass h4 { margin: 0; font-size: 1rem; color: #0f172a; }
.empty-workspace-glass p { margin: 0; font-size: 0.84rem; }

/* Paginação */
.workspace-pagination-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 12px; border-top: 1px solid rgba(226, 232, 240, 0.75); }
.pagination-summary { font-size: 0.79rem; color: #64748b; }
.pagination-controls { display: flex; align-items: center; gap: 5px; }
.page-nav-btn, .page-num-btn { height: 30px; padding: 0 10px; border-radius: 9px; border: 1px solid #e2e8f0; background: #ffffff; color: #334155; font-size: 0.78rem; font-weight: 600; cursor: pointer; }
.page-num-btn { min-width: 30px; padding: 0 6px; }
.page-num-btn.active { background: #0071e3; border-color: #0071e3; color: #ffffff; }
.page-nav-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.page-ellipsis { padding: 0 4px; color: #94a3b8; }

.workspace-tab-enter-active, .workspace-tab-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.workspace-tab-enter-from { opacity: 0; transform: translateY(8px); }
.workspace-tab-leave-to { opacity: 0; transform: translateY(-6px); }

/* Drawer Lateral */
.side-panel-overlay {
  position: fixed;
  inset: 0;
  z-index: 10500;
  background: rgba(15, 23, 42, 0.35);
  backdrop-filter: blur(6px);
  display: flex;
  justify-content: flex-end;
}

.side-panel-glass {
  width: min(500px, 100vw);
  height: 100vh;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(28px);
  border-left: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: -20px 0 50px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
}

.glass-slide-enter-active, .glass-slide-leave-active { transition: opacity 0.26s ease; }
.glass-slide-enter-active .side-panel-glass, .glass-slide-leave-active .side-panel-glass { transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1); }
.glass-slide-enter-from, .glass-slide-leave-to { opacity: 0; }
.glass-slide-enter-from .side-panel-glass, .glass-slide-leave-to .side-panel-glass { transform: translateX(100%); }

.panel-header-glass { padding: 20px 22px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.header-left-drawer { min-width: 0; flex: 1; }
.drawer-kicker-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.panel-kicker { font-size: 0.7rem; font-weight: 800; letter-spacing: 0.6px; color: #0071e3; background: #eff6ff; padding: 3px 8px; border-radius: 6px; }
.drawer-rooms-pill { font-size: 0.72rem; font-weight: 700; color: #475569; background: #f1f5f9; padding: 3px 8px; border-radius: 6px; }

.title-with-edit { display: flex; align-items: center; gap: 8px; }
.panel-title-text { margin: 0; font-size: 1.25rem; font-weight: 800; color: #0f172a; word-break: break-word; }
.btn-icon-rename { width: 28px; height: 28px; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc; color: #475569; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.btn-icon-rename svg { width: 14px; height: 14px; }
.btn-icon-rename:hover { color: #0071e3; border-color: #93c5fd; }

.edit-name-group { display: flex; align-items: center; gap: 6px; }
.input-edit-name { flex: 1; padding: 7px 10px; border-radius: 10px; border: 1.5px solid #0071e3; font-size: 0.95rem; font-weight: 700; outline: none; }
.name-actions { display: flex; gap: 4px; }
.btn-name-save, .btn-name-cancel { width: 30px; height: 30px; border-radius: 8px; border: none; font-weight: 800; cursor: pointer; }
.btn-name-save { background: #10b981; color: #ffffff; }
.btn-name-cancel { background: #e2e8f0; color: #334155; }

.data-badge { margin: 5px 0 0 0; font-size: 0.76rem; color: #64748b; }
.btn-close-drawer { width: 32px; height: 32px; border-radius: 10px; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 1.25rem; color: #475569; cursor: pointer; }

.panel-body-glass { flex: 1; overflow-y: auto; padding: 18px 22px; display: flex; flex-direction: column; gap: 16px; }

.data-shield-banner { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 12px; background: #ecfdf5; border: 1px solid #a7f3d0; font-size: 0.78rem; color: #065f46; line-height: 1.35; }
.data-shield-banner p { margin: 0; }

.drawer-section-box { padding: 12px 14px; border-radius: 14px; background: #f8fafc; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 8px; }
.drawer-section-row { display: flex; align-items: center; justify-content: space-between; }
.drawer-sub-label { font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: #64748b; }
.btn-inline-link { border: none; background: transparent; color: #0071e3; font-size: 0.78rem; font-weight: 700; cursor: pointer; }
.fac-display-pill { display: flex; align-items: center; gap: 8px; font-size: 0.88rem; font-weight: 700; color: #0f172a; }
.edit-fac-row { display: flex; align-items: center; gap: 6px; }
.glass-select-compact { flex: 1; padding: 7px 10px; border-radius: 9px; border: 1px solid #cbd5e1; font-size: 0.83rem; }

.members-header-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.members-title-group { display: flex; align-items: center; gap: 8px; }
.members-title { margin: 0; font-size: 0.95rem; font-weight: 700; color: #0f172a; }
.count-badge { font-size: 0.75rem; font-weight: 700; background: #eff6ff; color: #0071e3; padding: 2px 8px; border-radius: 9999px; }
.btn-toggle-add { padding: 6px 12px; border-radius: 9px; border: 1px solid #bfdbfe; background: #eff6ff; color: #0071e3; font-size: 0.78rem; font-weight: 700; cursor: pointer; }

.add-members-glass-box { padding: 12px; border-radius: 14px; background: #f8fafc; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 10px; }
.add-search-row { display: flex; gap: 8px; }
.glass-search-input-sm { flex: 1; padding: 7px 10px; border-radius: 9px; border: 1px solid #cbd5e1; font-size: 0.8rem; outline: none; }
.glass-select-mini { padding: 7px 8px; border-radius: 9px; border: 1px solid #cbd5e1; font-size: 0.78rem; }

.available-members-scroll { max-height: 185px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; }
.available-member-chip { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border-radius: 10px; background: #ffffff; border: 1px solid #e2e8f0; }
.user-avatar-sm { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg, #0071e3, #10b981); color: #ffffff; font-size: 0.74rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.user-meta-info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.u-name { font-size: 0.82rem; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.u-mail { font-size: 0.72rem; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btn-add-chip { padding: 5px 10px; border-radius: 8px; border: none; background: #0071e3; color: #ffffff; font-size: 0.74rem; font-weight: 700; cursor: pointer; }
.empty-hint-box { margin: 8px 0; text-align: center; font-size: 0.78rem; color: #64748b; }

.current-members-list { display: flex; flex-direction: column; gap: 8px; }
.member-row-glass { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0; }
.member-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #0071e3, #10b981); color: #ffffff; font-size: 0.82rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.member-info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.member-name { font-size: 0.85rem; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.member-email { font-size: 0.74rem; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.btn-remove-member { padding: 5px 10px; border-radius: 8px; border: 1px solid #fecaca; background: #fef2f2; color: #dc2626; font-size: 0.74rem; font-weight: 700; cursor: pointer; }
.inline-remove-confirm { display: flex; align-items: center; gap: 5px; }
.btn-confirm-mini { padding: 4px 8px; border-radius: 7px; border: none; background: #dc2626; color: #ffffff; font-size: 0.72rem; font-weight: 700; cursor: pointer; }
.btn-cancel-mini { padding: 4px 8px; border-radius: 7px; border: 1px solid #cbd5e1; background: #ffffff; color: #475569; font-size: 0.72rem; font-weight: 600; cursor: pointer; }
.empty-members-box { padding: 14px; text-align: center; border-radius: 12px; background: #f8fafc; font-size: 0.8rem; color: #64748b; }

.ex-members-section { padding: 12px; border-radius: 14px; background: #f8fafc; border: 1px dashed #cbd5e1; display: flex; flex-direction: column; gap: 8px; }
.ex-members-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ex-title { font-size: 0.78rem; font-weight: 700; color: #475569; }
.ex-badge { font-size: 0.69rem; font-weight: 700; color: #059669; background: #ecfdf5; padding: 2px 7px; border-radius: 9999px; }
.ex-members-list { display: flex; flex-direction: column; gap: 6px; }
.ex-member-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; border-radius: 9px; background: #ffffff; }
.ex-member-meta { display: flex; flex-direction: column; min-width: 0; }
.ex-name { font-size: 0.8rem; font-weight: 600; color: #334155; }
.ex-date { font-size: 0.7rem; color: #94a3b8; }
.btn-readd-ex { padding: 4px 9px; border-radius: 7px; border: 1px solid #bfdbfe; background: #eff6ff; color: #0071e3; font-size: 0.72rem; font-weight: 700; cursor: pointer; }

.panel-footer-glass { padding: 16px 22px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.btn-archive-group { padding: 9px 14px; border-radius: 11px; border: 1px solid #fecaca; background: #fef2f2; color: #dc2626; font-size: 0.82rem; font-weight: 700; cursor: pointer; }
.btn-reactivate-group { padding: 9px 14px; border-radius: 11px; border: 1px solid #86efac; background: #dcfce7; color: #15803d; font-size: 0.82rem; font-weight: 700; cursor: pointer; }
.btn-close-drawer-bottom { padding: 9px 18px; border-radius: 11px; border: none; background: #0f172a; color: #ffffff; font-size: 0.82rem; font-weight: 700; cursor: pointer; }

/* Modais */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 11000;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-glass-box {
  width: min(580px, 100%);
  max-height: 88vh;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 22px;
  border: 1px solid #ffffff;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.modal-archive-confirm { width: min(440px, 100%); padding: 26px 24px; text-align: center; gap: 14px; }

.glass-modal-enter-active, .glass-modal-leave-active { transition: opacity 0.22s ease; }
.glass-modal-enter-active .modal-glass-box, .glass-modal-leave-active .modal-glass-box { transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1); }
.glass-modal-enter-from, .glass-modal-leave-to { opacity: 0; }
.glass-modal-enter-from .modal-glass-box, .glass-modal-leave-to .modal-glass-box { transform: scale(0.95) translateY(10px); }

.modal-head { padding: 18px 22px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
.modal-kicker { font-size: 0.7rem; font-weight: 800; color: #0071e3; letter-spacing: 0.5px; }
.modal-title-lg { margin: 2px 0 0 0; font-size: 1.2rem; font-weight: 800; color: #0f172a; }
.close-btn-round { width: 32px; height: 32px; border-radius: 10px; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 1.2rem; cursor: pointer; }

.modal-body-scroll { padding: 18px 22px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; }
.form-field-glass { display: flex; flex-direction: column; gap: 6px; }
.field-lbl { font-size: 0.8rem; font-weight: 700; color: #334155; }
.glass-input-lg { padding: 10px 12px; border-radius: 11px; border: 1px solid #cbd5e1; font-size: 0.88rem; outline: none; }
.glass-input-lg:focus { border-color: #0071e3; box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.14); }

.select-members-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.create-members-checklist { max-height: 230px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; }
.check-member-item { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 11px; border: 1px solid #e2e8f0; background: #ffffff; text-align: left; cursor: pointer; transition: all 0.16s ease; }
.check-member-item.is-checked { background: #eff6ff; border-color: #93c5fd; }
.check-box-square { width: 18px; height: 18px; border-radius: 5px; border: 1.5px solid #cbd5e1; display: flex; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: 800; color: #ffffff; flex-shrink: 0; }
.check-member-item.is-checked .check-box-square { background: #0071e3; border-color: #0071e3; }
.check-member-info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.check-name { font-size: 0.84rem; font-weight: 700; color: #0f172a; }
.check-email { font-size: 0.73rem; color: #64748b; }
.check-role-tag { font-size: 0.7rem; font-weight: 700; color: #475569; background: #f1f5f9; padding: 2px 8px; border-radius: 9999px; }

.modal-foot-actions { padding: 14px 22px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; gap: 10px; }
.modal-archive-confirm .modal-foot-actions { padding: 6px 0 0 0; border-top: none; justify-content: center; }
.modal-foot-center { display: flex; justify-content: center; }
.btn-modal-cancel { padding: 9px 16px; border-radius: 11px; border: 1px solid #cbd5e1; background: #ffffff; color: #334155; font-size: 0.84rem; font-weight: 700; cursor: pointer; }
.btn-confirm-archive { padding: 9px 16px; border-radius: 11px; border: none; background: #dc2626; color: #ffffff; font-size: 0.84rem; font-weight: 700; cursor: pointer; }

.archive-icon-circle { width: 52px; height: 52px; margin: 0 auto; border-radius: 16px; background: #fef2f2; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
.modal-title-center { margin: 0; font-size: 1.15rem; font-weight: 800; color: #0f172a; }
.modal-desc-center { margin: 0; font-size: 0.86rem; color: #475569; line-height: 1.45; }
.archive-guarantee-box { text-align: left; padding: 11px 13px; border-radius: 12px; background: #ecfdf5; border: 1px solid #a7f3d0; font-size: 0.78rem; color: #065f46; display: flex; flex-direction: column; gap: 4px; }

@media (max-width: 1024px) {
  .kpi-bento-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .compact-groups-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 640px) {
  .floating-toast-glass {
    left: 12px;
    right: 12px;
    top: 64px;
    max-width: none;
  }
  .bento-header { padding: 16px; }
  .bento-header-left { flex-basis: 100%; gap: 12px; }
  .bento-header-actions { width: 100%; }
  .btn-refresh-glass, .btn-primary-gradient { flex: 1; justify-content: center; }
  .inst-welcome-title { font-size: 1.25rem; }
  .kpi-bento-grid-3, .compact-groups-grid { grid-template-columns: 1fr; }
  .workspace-glass-panel { padding: 14px; border-radius: 18px; }
  .segmented-tabs { width: 100%; min-width: 0; }
  .workspace-filters-right, .workspace-search-box, .filter-select-glass { width: 100%; max-width: 100%; }
  .side-panel-glass { width: 100vw; height: 100dvh; }
  .panel-header-glass, .panel-body-glass, .panel-footer-glass { padding: 14px 16px; }
  .panel-footer-glass { flex-wrap: wrap; }
  .panel-footer-glass button { flex: 1; justify-content: center; }
  .add-search-row { flex-direction: column; }
  .member-row-glass, .available-member-chip, .ex-member-row { flex-wrap: wrap; }
  .modal-overlay { padding: 12px; }
  .modal-head, .modal-body-scroll, .modal-foot-actions { padding: 14px 16px; }
  .workspace-pagination-bar { flex-direction: column; align-items: center; text-align: center; }
}
</style>
