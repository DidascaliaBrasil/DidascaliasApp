<style scoped src="../css/HomeView.css"></style>

<template>
  <div class="home-layout">
    <div class="animated-background"></div>

    <!-- Toast Flutuante Global de Alta Visibilidade -->
    <transition name="toast-slide">
      <div v-if="toastNotificacao.visivel" :class="['floating-toast', toastNotificacao.tipo]">
        <div class="toast-icon-circle">
          <span v-if="toastNotificacao.tipo === 'success'">✓</span>
          <span v-else-if="toastNotificacao.tipo === 'error'">✕</span>
          <span v-else>ℹ</span>
        </div>
        <div class="toast-text-group">
          <span class="toast-title">{{ toastNotificacao.titulo }}</span>
          <span class="toast-message">{{ toastNotificacao.mensagem }}</span>
        </div>
        <button type="button" class="toast-close-btn" @click="fecharToast" title="Fechar notificação">&times;</button>
      </div>
    </transition>

    <TopNavbar :user-data="userData" />

    <main class="main-content">
      <div v-if="isLoading" class="loading-state stagger-in">
        <div class="spinner"></div>
        <p>A carregar o configurador de salas...</p>
      </div>

      <div v-else class="form-container-cinema stagger-in-2">
        <!-- Hero Header Glass Moderno -->
        <div class="profile-hero-glass cinema-hero">
          <div class="profile-header-content">
            <div class="user-avatar-glass notranslate" translate="no">{{ initials }}</div>
            <div class="welcome-texts">
              <div class="badge-role-tag">
                <span class="pulse-dot"></span>
                <span>Configurador Visual de Salas VR</span>
              </div>
              <h1 class="welcome-title">Criar Nova Sala de Aula VR</h1>
              <p class="welcome-subtitle">
                Organize a geometria, configure a turma de forma cumulativa e fixe as posições de alunos TEA e TDAH no mapa interativo.
              </p>
            </div>
          </div>

          <!-- Ações Rápidas de Modelo no Header -->
          <div class="model-quick-actions">
            <button 
              type="button" 
              class="btn-quick-model btn-load-model"
              @click="abrirModalCarregarModelo"
              title="Carregar um modelo pré-configurado"
            >
              <span class="btn-icon">📂</span>
              <span>Carregar Modelo</span>
              <span v-if="modelosDisponiveis.length > 0" class="model-count-pill">{{ modelosDisponiveis.length }}</span>
            </button>

            <button 
              type="button" 
              class="btn-quick-model btn-save-model"
              @click="abrirModalSalvarModelo"
              title="Salvar esta configuração como modelo para a instituição"
            >
              <span class="btn-icon">💾</span>
              <span>Salvar como Modelo</span>
            </button>
          </div>
        </div>

        <!-- FORMULÁRIO PRINCIPAL SPLIT (ESQUERDA: PARÂMETROS / DIREITA: MAPA DE CINEMA) -->
        <form @submit.prevent="salvarConfiguracao" class="cinema-split-workspace">
          
          <!-- ============================================== -->
          <!-- COLUNA DA ESQUERDA: CONFIGURAÇÕES E PARÂMETROS -->
          <!-- ============================================== -->
          <div class="cinema-left-panel">
            
            <!-- PASSO 1: IDENTIFICAÇÃO E PÚBLICO -->
            <div class="panel-section-card">
              <div class="panel-section-header">
                <span class="section-step-num">1</span>
                <div>
                  <h3 class="panel-section-title">Identificação & Público-Alvo</h3>
                  <p class="panel-section-desc">Defina o nome da sala, código VR e vincule a turma ou aluno.</p>
                </div>
              </div>

              <!-- Nome da Sala -->
              <div class="input-group-glass">
                <label class="input-label-glass">
                  <span class="label-icon">🏷️</span>
                  Nome da Sala de Aula
                </label>
                <input 
                  type="text" 
                  v-model="form.roomName" 
                  class="glass-input-field" 
                  placeholder="Ex: Sala de Inclusão - Grupo Alfa" 
                  required 
                />
              </div>

              <!-- PIN Streaming Fixo (Estratégia B) -->
              <div class="pin-mini-card">
                <div class="pin-mini-left">
                  <span class="pin-tag-badge">PIN VR FIXO</span>
                  <span class="pin-mini-num">{{ form.pinStreaming }}</span>
                </div>
                <span class="pin-mini-desc">Código permanente para pareamento do óculos VR.</span>
              </div>

              <!-- Seletor de Público: Grupo vs Aluno -->
              <div class="target-type-selector mini">
                <label :class="['target-card-option', { active: form.targetType === 'grupo' }]">
                  <input type="radio" v-model="form.targetType" value="grupo" class="hidden-radio" />
                  <div class="target-card-icon">👥</div>
                  <div class="target-card-info">
                    <span class="target-card-title">Turma / Grupo</span>
                    <span class="target-card-desc">Múltiplos estudantes</span>
                  </div>
                </label>

                <label :class="['target-card-option', { active: form.targetType === 'aluno' }]">
                  <input type="radio" v-model="form.targetType" value="aluno" class="hidden-radio" />
                  <div class="target-card-icon">👤</div>
                  <div class="target-card-info">
                    <span class="target-card-title">Aluno Individual</span>
                    <span class="target-card-desc">Sessão dedicada</span>
                  </div>
                </label>
              </div>

              <!-- Select Grupo -->
              <div v-if="form.targetType === 'grupo'" class="target-select-glass">
                <label class="input-label-glass">
                  <span class="label-icon">📂</span>
                  Selecione o Grupo
                </label>
                <select v-model="form.targetId" class="glass-input-field" required>
                  <option value="" disabled>Escolha um grupo disponível...</option>
                  <option v-for="grupo in gruposDisponiveis" :key="grupo.id" :value="grupo.id" class="notranslate" translate="no">
                    {{ grupo.nome }} ({{ grupo.participantes ? grupo.participantes.length : 0 }} participantes)
                  </option>
                </select>
                <p v-if="gruposDisponiveis.length === 0" class="empty-error-hint">Nenhum grupo cadastrado por você.</p>
              </div>

              <!-- Select Aluno -->
              <div v-if="form.targetType === 'aluno'" class="target-select-glass">
                <label class="input-label-glass">
                  <span class="label-icon">🎓</span>
                  Selecione o Aluno
                </label>
                <select v-model="form.targetId" class="glass-input-field" required>
                  <option value="" disabled>Escolha um aluno cadastrado...</option>
                  <option v-for="aluno in alunosDisponiveis" :key="aluno.id" :value="aluno.id" class="notranslate" translate="no">
                    {{ aluno.nome }} ({{ aluno.email }})
                  </option>
                </select>
                <p v-if="alunosDisponiveis.length === 0" class="empty-error-hint">Nenhum aluno cadastrado na instituição.</p>
              </div>
            </div>

            <!-- PASSO 2: FORMATO DA SALA (GEOMETRIA 3D) -->
            <div class="panel-section-card">
              <div class="panel-section-header">
                <span class="section-step-num">2</span>
                <div>
                  <h3 class="panel-section-title">Formato da Sala (Geometria 3D)</h3>
                  <p class="panel-section-desc">Escolha a disposição das carteiras na simulação.</p>
                </div>
              </div>

              <!-- Cards de Seleção de Formato -->
              <div class="shape-selector-grid">
                <!-- Retangular -->
                <button
                  type="button"
                  :class="['shape-select-card', { active: Number(form.shape) === 0 }]"
                  @click="mudarFormatoSala(0)"
                >
                  <div class="shape-card-top">
                    <span class="shape-icon">📐</span>
                    <span class="shape-limit-badge">Máx. 25</span>
                  </div>
                  <strong class="shape-name">Retangular</strong>
                  <span class="shape-sub">Fileiras convencionais em grade</span>
                </button>

                <!-- Semicírculo -->
                <button
                  type="button"
                  :class="['shape-select-card', { active: Number(form.shape) === 1 }]"
                  @click="mudarFormatoSala(1)"
                >
                  <div class="shape-card-top">
                    <span class="shape-icon">🏛️</span>
                    <span class="shape-limit-badge arc">Máx. 16</span>
                  </div>
                  <strong class="shape-name">Semicírculo</strong>
                  <span class="shape-sub">Auditório com foco no quadro</span>
                </button>

                <!-- Circular -->
                <button
                  type="button"
                  :class="['shape-select-card', { active: Number(form.shape) === 2 }]"
                  @click="mudarFormatoSala(2)"
                >
                  <div class="shape-card-top">
                    <span class="shape-icon">⭕</span>
                    <span class="shape-limit-badge circle">Máx. 16</span>
                  </div>
                  <strong class="shape-name">Circular</strong>
                  <span class="shape-sub">Roda de integração 360°</span>
                </button>
              </div>
            </div>

            <!-- PASSO 3: COMPOSIÇÃO DA TURMA E MESAS (ADICIONAL) -->
            <div class="panel-section-card">
              <div class="panel-section-header">
                <span class="section-step-num">3</span>
                <div style="flex: 1;">
                  <div class="capacity-header-row">
                    <h3 class="panel-section-title">Composição da Turma</h3>
                    <span :class="['capacity-status-chip', { 'is-full': capacidadeRestante === 0 }]">
                      {{ totalMesas }} / {{ limiteMaximo }} mesas
                    </span>
                  </div>
                  <p class="panel-section-desc">Todos os contadores são adicionais e somam o total de carteiras.</p>
                </div>
              </div>

              <!-- PARTE DE CIMA: BARRA DE CAPACIDADE -->
              <div class="capacity-bar-container">
                <div class="capacity-bar-track">
                  <div 
                    class="capacity-bar-fill" 
                    :style="{ width: `${Math.min(100, (totalMesas / limiteMaximo) * 100)}%` }"
                    :class="{ 'bar-full': totalMesas >= limiteMaximo }"
                  ></div>
                </div>
                <div class="capacity-legend-row">
                  <span>{{ totalAlunos }} alunos na turma</span>
                  <span>{{ form.extraDesks }} mesas vazias</span>
                </div>
              </div>

              <!-- PARTE DO MEIO: STEPPERS (SEMPRE NORMAL E TOTALMENTE ACESSÍVEL) -->
              <div class="steppers-grid">
                
                <!-- Meninos -->
                <div class="stepper-card boys-theme">
                  <div class="stepper-info">
                    <span class="stepper-icon">👦</span>
                    <div>
                      <strong class="stepper-title">Meninos</strong>
                      <span class="stepper-subtitle">Alunos</span>
                    </div>
                  </div>
                  <div class="stepper-controls">
                    <button 
                      type="button" 
                      class="btn-stepper minus" 
                      @click="decrementarContador('numBoys')"
                      :disabled="form.numBoys <= 0"
                    >-</button>
                    <span class="stepper-value">{{ form.numBoys }}</span>
                    <button 
                      type="button" 
                      class="btn-stepper plus" 
                      @click="incrementarContador('numBoys')"
                      :disabled="totalMesas >= limiteMaximo"
                    >+</button>
                  </div>
                </div>

                <!-- Meninas -->
                <div class="stepper-card girls-theme">
                  <div class="stepper-info">
                    <span class="stepper-icon">👧</span>
                    <div>
                      <strong class="stepper-title">Meninas</strong>
                      <span class="stepper-subtitle">Alunas</span>
                    </div>
                  </div>
                  <div class="stepper-controls">
                    <button 
                      type="button" 
                      class="btn-stepper minus" 
                      @click="decrementarContador('numGirls')"
                      :disabled="form.numGirls <= 0"
                    >-</button>
                    <span class="stepper-value">{{ form.numGirls }}</span>
                    <button 
                      type="button" 
                      class="btn-stepper plus" 
                      @click="incrementarContador('numGirls')"
                      :disabled="totalMesas >= limiteMaximo"
                    >+</button>
                  </div>
                </div>

                <!-- Alunos TDAH (Modificação de alunos da turma) -->
                <div class="stepper-card tdah-theme">
                  <div class="stepper-info">
                    <span class="stepper-icon">⚡</span>
                    <div>
                      <strong class="stepper-title">Alunos TDAH</strong>
                      <span class="stepper-subtitle">Modificação de alunos</span>
                    </div>
                  </div>
                  <div class="stepper-controls">
                    <button 
                      type="button" 
                      class="btn-stepper minus" 
                      @click="decrementarContador('numADHD')"
                      :disabled="form.numADHD <= 0"
                    >-</button>
                    <span class="stepper-value">{{ form.numADHD }}</span>
                    <button 
                      type="button" 
                      class="btn-stepper plus" 
                      @click="incrementarContador('numADHD')"
                      :disabled="form.numADHD + form.numTEA >= totalAlunos || totalAlunos === 0"
                      :title="form.numADHD + form.numTEA >= totalAlunos ? 'Todos os alunos já foram alocados para condições especiais' : 'Modificar um aluno para TDAH'"
                    >+</button>
                  </div>
                </div>

                <!-- Alunos TEA (Modificação de alunos da turma) -->
                <div class="stepper-card tea-theme">
                  <div class="stepper-info">
                    <span class="stepper-icon">🧩</span>
                    <div>
                      <strong class="stepper-title">Alunos TEA</strong>
                      <span class="stepper-subtitle">Modificação de alunos</span>
                    </div>
                  </div>
                  <div class="stepper-controls">
                    <button 
                      type="button" 
                      class="btn-stepper minus" 
                      @click="decrementarContador('numTEA')"
                      :disabled="form.numTEA <= 0"
                    >-</button>
                    <span class="stepper-value">{{ form.numTEA }}</span>
                    <button 
                      type="button" 
                      class="btn-stepper plus" 
                      @click="incrementarContador('numTEA')"
                      :disabled="form.numADHD + form.numTEA >= totalAlunos || totalAlunos === 0"
                      :title="form.numADHD + form.numTEA >= totalAlunos ? 'Todos os alunos já foram alocados para condições especiais' : 'Modificar um aluno para TEA'"
                    >+</button>
                  </div>
                </div>

                <!-- Mesas Vazias -->
                <div class="stepper-card desk-theme">
                  <div class="stepper-info">
                    <span class="stepper-icon">🪑</span>
                    <div>
                      <strong class="stepper-title">Mesas Vazias</strong>
                      <span class="stepper-subtitle">Carteiras desocupadas</span>
                    </div>
                  </div>
                  <div class="stepper-controls">
                    <button 
                      type="button" 
                      class="btn-stepper minus" 
                      @click="decrementarContador('extraDesks')"
                      :disabled="form.extraDesks <= 0"
                    >-</button>
                    <span class="stepper-value">{{ form.extraDesks }}</span>
                    <button 
                      type="button" 
                      class="btn-stepper plus" 
                      @click="incrementarContador('extraDesks')"
                      :disabled="totalMesas >= limiteMaximo"
                    >+</button>
                  </div>
                </div>

                <!-- Total de Alunos(as) -->
                <div class="stepper-card total-students-card">
                  <div class="stepper-info">
                    <span class="stepper-icon">👥</span>
                    <div>
                      <strong class="stepper-title">Total de Alunos(as)</strong>
                      <span class="stepper-subtitle">Meninos + Meninas</span>
                    </div>
                  </div>
                  <div class="total-students-display">
                    <span class="total-students-number">{{ totalAlunos }}</span>
                    <span class="total-students-unit">alunos(as)</span>
                  </div>
                </div>

              </div>

              <!-- PARTE DE BAIXO: RESUMO DA COMPOSIÇÃO -->
              <div class="composition-summary-pill">
                <span>💡 Configuração Atual: <strong>{{ totalAlunos }} Estudantes</strong> ({{ totalAlunosNormais }} típicos(as), {{ form.numADHD }} TDAH, {{ form.numTEA }} TEA) + <strong>{{ form.extraDesks }} Mesas Vazias</strong> = <strong>{{ totalMesas }} carteiras</strong> no ambiente virtual.</span>
              </div>
            </div>

          </div>

          <!-- ============================================== -->
          <!-- COLUNA DA DIREITA: MAPA DE CINEMA INTERATIVO   -->
          <!-- ============================================== -->
          <div class="cinema-right-panel">
            
            <div class="cinema-stage-card relative-overflow">

              <!-- 1. BARRA DE CONTROLE E LEGENDA INTERATIVA DO MAPA (EM CIMA DO QUADRO) -->
              <div class="cinema-map-toolbar">
                <div class="map-legend-items">
                  <div class="legend-badge leg-normal">
                    <span class="leg-dot blue"></span>
                    <span>Tipico(a) ({{ totalAlunosNormais }})</span>
                  </div>
                  <div class="legend-badge leg-tdah">
                    <span class="leg-dot orange"></span>
                    <span>TDAH ({{ form.numADHD }})</span>
                  </div>
                  <div class="legend-badge leg-tea">
                    <span class="legend-dot purple"></span>
                    <span>TEA ({{ form.numTEA }})</span>
                  </div>
                  <div class="legend-badge leg-vazia">
                    <span class="leg-dot gray"></span>
                    <span>Vazia ({{ form.extraDesks }})</span>
                  </div>
                </div>

                <!-- Ações Rápidas de Posicionamento -->
                <div class="map-quick-buttons">
                  <button 
                    type="button" 
                    class="btn-map-action" 
                    @click="posicionarEspeciaisNaFrente"
                    title="Mover alunos TEA e TDAH para as carteiras mais próximas do quadro"
                  >
                    🎯 TEA/TDAH na Frente
                  </button>
                  <button 
                    type="button" 
                    class="btn-map-action" 
                    @click="embaralharAssentos"
                    title="Distribuir alunos aleatoriamente nas mesas"
                  >
                    🎲 Aleatório
                  </button>
                  <button 
                    type="button" 
                    class="btn-map-action" 
                    @click="resetarOrdemPadrao"
                    title="Reordenar assentos agrupados por tipo"
                  >
                    🔄 Padrão
                  </button>
                </div>
              </div>

              <!-- 2. Dica de Interação de Troca de Assento (Em cima do quadro) -->
              <div class="map-instruction-banner">
                <span class="info-icon">💡</span>
                <span v-if="assentoOrigemSwap === null">
                  <strong>Segure e arraste</strong> para trocar alunos de lugar, ou clique em duas carteiras.
                </span>
                <span v-else class="swap-active-text">
                  Cadeira <strong>#{{ assentoOrigemSwap + 1 }}</strong> selecionada! Clique no assento de destino para realizar a troca.
                  <button type="button" class="btn-cancel-swap" @click="assentoOrigemSwap = null">Cancelar</button>
                </span>
              </div>

              <!-- 3. CAMPO DA SALA DE AULA: QUADRO + ALUNOS NO MESMO CAMPO -->
              <div class="cinema-viewport">
                
                <!-- QUADRO / LOUSA DA SALA (NO MESMO CAMPO QUE OS ALUNOS) -->
                <div class="chalkboard-reference">
                  <div class="chalkboard-frame">
                    <div class="chalkboard-inner">
                      <span class="chalk-icon">🎓</span>
                      <span class="chalk-title">QUADRO / LOUSA (FRENTE DA SALA)</span>
                      <span class="chalk-badge">REFERENCIAL</span>
                    </div>
                  </div>
                  <div class="chalkboard-direction-indicator">
                    <span class="arrow-down">▼</span>
                    <span>Os alunos estão virados para a frente em direção ao quadro</span>
                    <span class="arrow-down">▼</span>
                  </div>
                </div>
                
                <!-- Caso sem carteiras configuradas -->
                <div v-if="totalMesas === 0" class="empty-cinema-state">
                  <span class="empty-cinema-icon">🪑</span>
                  <h4>Nenhuma carteira adicionada</h4>
                  <p>Adicione estudantes ou mesas vazias no painel ao lado para gerar o mapa de assentos.</p>
                </div>

                <!-- 1. MODO RETANGULAR (SHAPE = 0) -->
                <div 
                  v-else-if="Number(form.shape) === 0" 
                  class="cinema-grid-rectangular"
                  :style="{ gridTemplateColumns: `repeat(${geometriaCalculada.cols}, 1fr)` }"
                >
                  <div 
                    v-for="(tipo, index) in posicaoAlunos" 
                    :key="`seat-rect-${index}`"
                    :class="[
                      'cinema-seat-card',
                      getClasseTipoAssento(tipo),
                      { 
                        'is-selected-swap': assentoOrigemSwap === index,
                        'is-dragging': draggedIndex === index,
                        'is-drag-over': dragOverIndex === index
                      }
                    ]"
                    draggable="true"
                    @dragstart="onDragStart(index, $event)"
                    @dragover.prevent="onDragOver(index, $event)"
                    @dragenter.prevent="onDragEnter(index, $event)"
                    @dragleave="onDragLeave(index, $event)"
                    @drop.prevent="onDrop(index, $event)"
                    @dragend="onDragEnd"
                    @click="selecionarAssentoParaTroca(index)"
                    :title="`Assento #${index + 1}: ${getLabelTipoAssento(tipo)} (Segure e arraste ou clique para trocar de lugar)`"
                  >
                    <div class="seat-top-badge">#{{ index + 1 }}</div>
                    <div class="seat-chair-graphic">
                      <span class="seat-type-icon">{{ getIconeTipoAssento(tipo) }}</span>
                    </div>
                    <span class="seat-type-label">{{ getLabelTipoAssento(tipo) }}</span>
                  </div>
                </div>

                <!-- 2. MODO SEMICÍRCULO (SHAPE = 1) -->
                <div 
                  v-else-if="Number(form.shape) === 1" 
                  class="cinema-semicircle-stage"
                >
                  <div class="semicircle-focal-point">
                    <span class="focal-dot"></span>
                    <span class="focal-label">Foco Frontal</span>
                  </div>

                  <div 
                    v-for="(seat, index) in assentosSemicirculo" 
                    :key="`seat-semi-${index}`"
                    :class="[
                      'cinema-seat-card circular-positioned',
                      getClasseTipoAssento(seat.tipo),
                      { 
                        'is-selected-swap': assentoOrigemSwap === index,
                        'is-dragging': draggedIndex === index,
                        'is-drag-over': dragOverIndex === index
                      }
                    ]"
                    :style="{
                      left: `${seat.x}%`,
                      top: `${seat.y}%`,
                      transform: 'translate(-50%, -50%)'
                    }"
                    draggable="true"
                    @dragstart="onDragStart(index, $event)"
                    @dragover.prevent="onDragOver(index, $event)"
                    @dragenter.prevent="onDragEnter(index, $event)"
                    @dragleave="onDragLeave(index, $event)"
                    @drop.prevent="onDrop(index, $event)"
                    @dragend="onDragEnd"
                    @click="selecionarAssentoParaTroca(index)"
                    :title="`Assento #${index + 1}: ${getLabelTipoAssento(seat.tipo)} (Segure e arraste ou clique para trocar de lugar)`"
                  >
                    <div class="seat-top-badge">#{{ index + 1 }}</div>
                    <div class="seat-chair-graphic">
                      <span class="seat-type-icon">{{ getIconeTipoAssento(seat.tipo) }}</span>
                    </div>
                    <span class="seat-type-label">{{ getLabelTipoAssento(seat.tipo) }}</span>
                  </div>
                </div>

                <!-- 3. MODO CIRCULAR (SHAPE = 2) -->
                <div 
                  v-else-if="Number(form.shape) === 2" 
                  class="cinema-circular-stage"
                >
                  <div class="circular-center-hub">
                    <span class="hub-icon">⭕</span>
                    <span class="hub-label">Centro da Sala 360°</span>
                  </div>

                  <div 
                    v-for="(seat, index) in assentosCirculo" 
                    :key="`seat-circ-${index}`"
                    :class="[
                      'cinema-seat-card circular-positioned',
                      getClasseTipoAssento(seat.tipo),
                      { 
                        'is-selected-swap': assentoOrigemSwap === index,
                        'is-dragging': draggedIndex === index,
                        'is-drag-over': dragOverIndex === index
                      }
                    ]"
                    :style="{
                      left: `${seat.x}%`,
                      top: `${seat.y}%`,
                      transform: 'translate(-50%, -50%)'
                    }"
                    draggable="true"
                    @dragstart="onDragStart(index, $event)"
                    @dragover.prevent="onDragOver(index, $event)"
                    @dragenter.prevent="onDragEnter(index, $event)"
                    @dragleave="onDragLeave(index, $event)"
                    @drop.prevent="onDrop(index, $event)"
                    @dragend="onDragEnd"
                    @click="selecionarAssentoParaTroca(index)"
                    :title="`Assento #${index + 1}: ${getLabelTipoAssento(seat.tipo)} (Segure e arraste ou clique para trocar de lugar)`"
                  >
                    <div class="seat-top-badge">#{{ index + 1 }}</div>
                    <div class="seat-chair-graphic">
                      <span class="seat-type-icon">{{ getIconeTipoAssento(seat.tipo) }}</span>
                    </div>
                    <span class="seat-type-label">{{ getLabelTipoAssento(seat.tipo) }}</span>
                  </div>
                </div>

              </div>

              <!-- 4. PAINEL DE TELEMETRIA CALCULADA AUTOMATICAMENTE (TRANSPARÊNCIA TOTAL) -->
              <div class="cinema-telemetry-box">
                <div class="telemetry-header">
                  <span class="telemetry-badge">CÁLCULO AUTOMÁTICO</span>
                  <span class="telemetry-title">Parâmetros Enviados à Unity</span>
                </div>
                
                <div class="telemetry-grid">
                  <div class="telemetry-item">
                    <span class="tel-label">Formato:</span>
                    <strong class="tel-val">{{ getShapeLabel(form.shape) }}</strong>
                  </div>
                  <div class="telemetry-item">
                    <span class="tel-label">Total Mesas (numDesks):</span>
                    <strong class="tel-val">{{ totalMesas }}</strong>
                  </div>
                  <div class="telemetry-item" v-if="Number(form.shape) === 0">
                    <span class="tel-label">Fileiras x Colunas:</span>
                    <strong class="tel-val">{{ geometriaCalculada.rows }} x {{ geometriaCalculada.cols }}</strong>
                  </div>
                  <div class="telemetry-item" v-if="Number(form.shape) === 1">
                    <span class="tel-label">Max. Semicírculo:</span>
                    <strong class="tel-val">{{ geometriaCalculada.maxDesksInSemiCircle }}</strong>
                  </div>
                  <div class="telemetry-item" v-if="Number(form.shape) >= 1">
                    <span class="tel-label">Raio (radius):</span>
                    <strong class="tel-val">{{ geometriaCalculada.radius }}m</strong>
                  </div>
                  <div class="telemetry-item full-span">
                    <span class="tel-label">Vetor posicao_alunos ({{ posicaoAlunos.length }} posições):</span>
                    <code class="tel-code notranslate" translate="no">[{{ posicaoAlunos.join(', ') }}]</code>
                  </div>
                </div>
              </div>

            </div>

          </div>

          <!-- ============================================== -->
          <!-- BARRA INFERIOR DE FINALIZAÇÃO                  -->
          <!-- ============================================== -->
          <div class="cinema-bottom-bar">
            <router-link to="/home" class="btn-cancel-glass">Cancelar</router-link>
            
            <button 
              type="button" 
              class="btn-save-template-glass" 
              @click="abrirModalSalvarModelo"
              :disabled="isSaving || isSavingModel"
              title="Salvar esta sala como modelo compartilhado para a instituição"
            >
              <span class="btn-icon">💾</span>
              <span>Salvar Modelo</span>
            </button>

            <button 
              type="submit" 
              class="btn-submit-glass" 
              :disabled="isSaving || !isFormValid"
            >
              <span v-if="isSaving" class="spinner-btn"></span>
              <span>{{ isSaving ? 'Criando Sala VR...' : 'Criar e Salvar Sala VR' }}</span>
            </button>
          </div>

        </form>

        <!-- MODAL: Carregar Modelo Pronto -->
        <div v-if="modalCarregarAberto" class="modal-overlay" @click.self="fecharModalCarregar">
          <div class="modal-glass-container modal-large">
            <div class="modal-header">
              <div class="modal-title-wrapper">
                <span class="modal-tag">SALAS MODELO</span>
                <h2 class="modal-title">Carregar Configuração Pronta</h2>
                <p class="modal-subtitle">Selecione um modelo para preencher instantaneamente os parâmetros do cenário virtual.</p>
              </div>
              <button type="button" class="close-btn" @click="fecharModalCarregar">&times;</button>
            </div>

            <!-- Abas de Navegação de Modelos -->
            <div class="modal-tabs-bar">
              <button 
                type="button" 
                :class="['tab-pill', { active: tabModeloAtiva === 'instituicao' }]"
                @click="tabModeloAtiva = 'instituicao'"
              >
                <span>🏫 Modelos da Instituição</span>
                <span class="tab-badge">{{ modelosDisponiveis.length }}</span>
              </button>
              <button 
                type="button" 
                :class="['tab-pill', { active: tabModeloAtiva === 'padrao' }]"
                @click="tabModeloAtiva = 'padrao'"
              >
                <span>✨ Modelos Padrão do Sistema</span>
                <span class="tab-badge">{{ modelosPadrao.length }}</span>
              </button>
            </div>

            <div class="modal-body-scrollable">
              <!-- Aba 1: Modelos Customizados da Instituição -->
              <div v-if="tabModeloAtiva === 'instituicao'">
                <div v-if="modelosDisponiveis.length === 0" class="empty-model-state">
                  <div class="empty-icon">📂</div>
                  <h4>Nenhum modelo personalizado salvo</h4>
                  <p>Sua instituição ainda não possui salas modelo salvas pelos facilitadores.</p>
                  <p class="empty-sub">Configure os parâmetros da sala e clique em <strong>"Salvar como Modelo"</strong> para disponibilizar para toda a equipe!</p>
                </div>

                <div v-else class="models-grid">
                  <div 
                    v-for="modelo in modelosDisponiveis" 
                    :key="modelo.id" 
                    class="model-card-item"
                  >
                    <div class="model-card-top">
                      <span class="model-shape-badge" :class="'shape-' + modelo.shape">
                        {{ getShapeLabel(modelo.shape) }}
                      </span>
                      <button 
                        v-if="podeExcluirModelo(modelo)"
                        type="button" 
                        class="btn-delete-model"
                        title="Excluir este modelo"
                        @click="confirmarExclusaoModelo(modelo)"
                      >
                        🗑️
                      </button>
                    </div>

                    <h4 class="model-name">{{ modelo.nomeModelo || modelo.roomName || 'Modelo sem Nome' }}</h4>
                    <p v-if="modelo.roomName && modelo.roomName !== modelo.nomeModelo" class="model-subname">
                      Nome da sala: <em>{{ modelo.roomName }}</em>
                    </p>

                    <div class="model-params-tags">
                      <span class="param-tag">🪑 <strong>{{ modelo.numDesks || 0 }}</strong> mesas</span>
                      <span class="param-tag">👦 <strong>{{ modelo.numBoys || 0 }}</strong> meninos</span>
                      <span class="param-tag">👧 <strong>{{ modelo.numGirls || 0 }}</strong> meninas</span>
                      <span v-if="modelo.numTEA" class="param-tag param-tea">🧩 <strong>{{ modelo.numTEA }}</strong> TEA</span>
                      <span v-if="modelo.numADHD" class="param-tag param-adhd">⚡ <strong>{{ modelo.numADHD }}</strong> TDAH</span>
                      <span v-if="modelo.extraDesks" class="param-tag">🪑 <strong>{{ modelo.extraDesks }}</strong> vazias</span>
                    </div>

                    <div class="model-card-footer">
                      <div class="model-author-meta">
                        <span class="author-label">Criado por:</span>
                        <span class="author-name notranslate" translate="no">{{ modelo.criadoPor || 'Facilitador' }}</span>
                      </div>
                      <button 
                        type="button" 
                        class="btn-apply-model"
                        @click="aplicarModelo(modelo)"
                      >
                        Carregar Modelo ➔
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Aba 2: Modelos Padrão do Sistema -->
              <div v-if="tabModeloAtiva === 'padrao'">
                <div class="models-grid">
                  <div 
                    v-for="modelo in modelosPadrao" 
                    :key="modelo.id" 
                    class="model-card-item preset"
                  >
                    <div class="model-card-top">
                      <span class="model-shape-badge" :class="'shape-' + modelo.shape">
                        {{ getShapeLabel(modelo.shape) }}
                      </span>
                      <span class="preset-tag">Padrão Didascalias</span>
                    </div>

                    <h4 class="model-name">{{ modelo.nomeModelo }}</h4>
                    <p class="model-desc-preset">{{ modelo.descricao }}</p>

                    <div class="model-params-tags">
                      <span class="param-tag">🪑 <strong>{{ modelo.numDesks }}</strong> mesas</span>
                      <span class="param-tag">👦 <strong>{{ modelo.numBoys }}</strong> meninos</span>
                      <span class="param-tag">👧 <strong>{{ modelo.numGirls }}</strong> meninas</span>
                      <span v-if="modelo.numTEA" class="param-tag param-tea">🧩 <strong>{{ modelo.numTEA }}</strong> TEA</span>
                      <span v-if="modelo.numADHD" class="param-tag param-adhd">⚡ <strong>{{ modelo.numADHD }}</strong> TDAH</span>
                      <span v-if="modelo.extraDesks" class="param-tag">🪑 <strong>{{ modelo.extraDesks }}</strong> vazias</span>
                    </div>

                    <div class="model-card-footer">
                      <button 
                        type="button" 
                        class="btn-apply-model preset-btn"
                        @click="aplicarModelo(modelo)"
                      >
                        Carregar Modelo ➔
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn-cancel-glass" @click="fecharModalCarregar">Fechar</button>
            </div>
          </div>
        </div>

        <!-- MODAL: Salvar como Sala Modelo -->
        <div v-if="modalSalvarAberto" class="modal-overlay" @click.self="fecharModalSalvar">
          <div class="modal-glass-container">
            <div class="modal-header">
              <div class="modal-title-wrapper">
                <span class="modal-tag">COMPARTILHAR COM A INSTITUIÇÃO</span>
                <h2 class="modal-title">Salvar Sala Modelo</h2>
                <p class="modal-subtitle">Qualquer outro facilitador da instituição poderá usar este modelo pronto com as posições fixadas.</p>
              </div>
              <button type="button" class="close-btn" @click="fecharModalSalvar">&times;</button>
            </div>

            <div class="modal-body">
              <div v-if="modalSalvarErro" class="modal-alert-box error">
                <div class="modal-alert-icon-wrap">⚠️</div>
                <div class="modal-alert-content">
                  <strong class="modal-alert-title">Não foi possível salvar o modelo</strong>
                  <p class="modal-alert-desc">{{ modalSalvarErro }}</p>
                </div>
                <button type="button" class="modal-alert-close" @click="modalSalvarErro = ''">&times;</button>
              </div>

              <div class="input-group-glass full-width">
                <label class="input-label-glass">
                  <span class="label-icon">🏷️</span>
                  Nome do Modelo de Sala
                </label>
                <input 
                  type="text" 
                  v-model="nomeNovoModelo" 
                  class="glass-input-field" 
                  placeholder="Ex: Laboratório Inclusivo - 16 Lugares"
                  required
                  @input="modalSalvarErro = ''"
                  @keydown.enter.prevent="salvarModeloConfirmado"
                />
                <span class="hint-text">Dê um nome intuitivo para facilitar a busca pelos outros facilitadores.</span>
              </div>

              <!-- Resumo da Configuração que será salva -->
              <div class="model-preview-box">
                <h5 class="preview-title">Resumo dos Parâmetros a Salvar:</h5>
                <div class="preview-grid">
                  <div class="preview-item">
                    <span class="item-label">Formato:</span>
                    <span class="item-value">{{ getShapeLabel(form.shape) }}</span>
                  </div>
                  <div class="preview-item">
                    <span class="item-label">Total de Mesas:</span>
                    <span class="item-value">{{ totalMesas }} carteiras</span>
                  </div>
                  <div class="preview-item">
                    <span class="item-label">Meninos / Meninas:</span>
                    <span class="item-value">{{ form.numBoys }} / {{ form.numGirls }}</span>
                  </div>
                  <div class="preview-item">
                    <span class="item-label">TEA / TDAH / Vazias:</span>
                    <span class="item-value">{{ form.numTEA }} TEA / {{ form.numADHD }} TDAH / {{ form.extraDesks }} Vazias</span>
                  </div>
                  <div class="preview-item" v-if="Number(form.shape) === 0">
                    <span class="item-label">Fileiras x Colunas:</span>
                    <span class="item-value">{{ geometriaCalculada.rows }} x {{ geometriaCalculada.cols }}</span>
                  </div>
                  <div class="preview-item" v-if="Number(form.shape) === 1">
                    <span class="item-label">Max. Semicírculo:</span>
                    <span class="item-value">{{ geometriaCalculada.maxDesksInSemiCircle }}</span>
                  </div>
                  <div class="preview-item" v-if="Number(form.shape) >= 1">
                    <span class="item-label">Raio:</span>
                    <span class="item-value">{{ geometriaCalculada.radius }}m</span>
                  </div>
                  <div class="preview-item full-span">
                    <span class="item-label">Mapa de Assentos (posicao_alunos):</span>
                    <span class="item-value font-mono">[{{ posicaoAlunos.join(', ') }}]</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn-cancel-glass" @click="fecharModalSalvar" :disabled="isSavingModel">
                Cancelar
              </button>
              <button 
                type="button" 
                class="btn-save-confirm" 
                @click="salvarModeloConfirmado"
                :disabled="isSavingModel || !nomeNovoModelo.trim()"
              >
                <span v-if="isSavingModel" class="spinner-btn"></span>
                <span>{{ isSavingModel ? 'Salvando...' : 'Confirmar e Salvar Modelo' }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- MODAL: Confirmar Exclusão de Modelo -->
        <div v-if="modeloParaExcluir" class="modal-overlay delete-overlay" @click.self="modeloParaExcluir = null">
          <div class="modal-glass-container modal-small">
            <div class="modal-header delete-header">
              <div class="modal-title-wrapper">
                <span class="modal-tag delete-tag">ATENÇÃO</span>
                <h2 class="modal-title">Excluir Sala Modelo?</h2>
              </div>
              <button type="button" class="close-btn" @click="modeloParaExcluir = null">&times;</button>
            </div>
            <div class="modal-body">
              <p>Tem certeza de que deseja excluir o modelo <strong>"{{ modeloParaExcluir.nomeModelo || modeloParaExcluir.roomName }}"</strong>?</p>
              <p class="delete-warning-text">Ele será removido do catálogo de todos os facilitadores da instituição.</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-cancel-glass" @click="modeloParaExcluir = null">Cancelar</button>
              <button type="button" class="btn-confirm-delete" @click="executarExclusaoModelo">Excluir Modelo</button>
            </div>
          </div>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { database } from '../firebase'
import { ref as dbRef, get, push, set, query, orderByChild, equalTo, remove } from 'firebase/database'
import { useAuthStore } from '../stores/auth'
import { calcularGeometriaSala } from '../utils/salaUtils'

import TopNavbar from '../components/generic/TopNavbar.vue'

const router = useRouter()
const authStore = useAuthStore()
const isLoading = ref(true)
const isSaving = ref(false)
const userData = ref({})

const gruposDisponiveis = ref([])
const alunosDisponiveis = ref([])
const modelosDisponiveis = ref([])

// Estados dos Modais de Sala Modelo
const modalCarregarAberto = ref(false)
const modalSalvarAberto = ref(false)
const nomeNovoModelo = ref('')
const isSavingModel = ref(false)
const modalSalvarErro = ref('')
const modeloParaExcluir = ref(null)
const tabModeloAtiva = ref('instituicao')

// Sistema de Notificações Toast Flutuantes de Alta Visibilidade
const toastNotificacao = reactive({
  visivel: false,
  tipo: 'success', // 'success' | 'error' | 'info'
  titulo: '',
  mensagem: ''
})
let toastTimeout = null

const exibirAlerta = (tipo, mensagem, titulo = '') => {
  if (toastTimeout) clearTimeout(toastTimeout)
  
  toastNotificacao.tipo = tipo
  toastNotificacao.mensagem = mensagem
  toastNotificacao.titulo = titulo || (tipo === 'success' ? 'Sucesso!' : tipo === 'error' ? 'Atenção' : 'Informação')
  toastNotificacao.visivel = true

  toastTimeout = setTimeout(() => {
    toastNotificacao.visivel = false
  }, 4500)
}

const fecharToast = () => {
  toastNotificacao.visivel = false
  if (toastTimeout) clearTimeout(toastTimeout)
}

const gerarPinStreaming = () => {
  return Math.floor(1000 + Math.random() * 9000).toString()
}

// ==========================================
// FORMULÁRIO COM LÓGICA CUMULATIVA
// ==========================================
const form = reactive({
  targetType: 'grupo',
  targetId: '',
  roomName: '',
  pinStreaming: '',
  shape: 0, // 0: Retangular, 1: Semicírculo, 2: Circular
  numBoys: 5,
  numGirls: 5,
  numTEA: 1,
  numADHD: 1,
  extraDesks: 1 // Mesas vazias adicionais
})

// Constantes de codificação do array posicao_alunos
// 0 = Vazia, 1 = Aluno Normal (Menino/Menina), 2 = TDAH, 3 = TEA
const COD_VAZIA = 0
const COD_NORMAL = 1
const COD_TDAH = 2
const COD_TEA = 3

// Array de posições de alunos (tamanho = totalMesas)
const posicaoAlunos = ref([])

// Estado para interação de troca de assentos (Swap e Drag-and-Drop)
const assentoOrigemSwap = ref(null)
const draggedIndex = ref(null)
const dragOverIndex = ref(null)

// ==========================================
// COMPUTADOS DE CAPACIDADE E GEOMETRIA
// ==========================================
// O total de alunos é a soma de Meninos + Meninas.
// Alunos com TEA e TDAH são modificações (subconjuntos) desse total de alunos.
const totalAlunos = computed(() => {
  return Number(form.numBoys || 0) + Number(form.numGirls || 0)
})

const totalAlunosEspeciais = computed(() => {
  return Number(form.numTEA || 0) + Number(form.numADHD || 0)
})

const totalAlunosNormais = computed(() => {
  return Math.max(0, totalAlunos.value - totalAlunosEspeciais.value)
})

const totalMesas = computed(() => {
  return totalAlunos.value + Number(form.extraDesks || 0)
})

const limiteMaximo = computed(() => {
  // 25 para retangular, 16 para semicírculo e circular
  return Number(form.shape) === 0 ? 25 : 16
})

const capacidadeRestante = computed(() => {
  return Math.max(0, limiteMaximo.value - totalMesas.value)
})

const geometriaCalculada = computed(() => {
  return calcularGeometriaSala(form.shape, totalMesas.value)
})

const initials = computed(() => {
  const nome = (userData.value.nome || '?').trim()
  const nomes = nome.split(/\s+/)
  if (nomes.length === 1) {
    return nomes[0].length <= 4 ? nomes[0].toUpperCase() : nomes[0].substring(0, 2).toUpperCase()
  }
  return (nomes[0][0] + nomes[nomes.length - 1][0]).toUpperCase()
})

const isFormValid = computed(() => {
  if (!form.targetId) return false
  if (!form.roomName.trim()) return false
  if (totalMesas.value <= 0) return false
  if (totalMesas.value > limiteMaximo.value) return false
  return true
})

const getShapeLabel = (s) => {
  const val = Number(s)
  if (val === 1) return 'Semicírculo'
  if (val === 2) return 'Circular'
  return 'Retangular'
}

// Helpers visuais de tipo de assento
const getLabelTipoAssento = (tipo) => {
  if (tipo === COD_TEA) return 'TEA'
  if (tipo === COD_TDAH) return 'TDAH'
  if (tipo === COD_NORMAL) return 'Tipico(a)'
  return 'Vazia'
}

const getIconeTipoAssento = (tipo) => {
  if (tipo === COD_TEA) return '🧩'
  if (tipo === COD_TDAH) return '⚡'
  if (tipo === COD_NORMAL) return '👤'
  return '🪑'
}

const getClasseTipoAssento = (tipo) => {
  if (tipo === COD_TEA) return 'seat-tea'
  if (tipo === COD_TDAH) return 'seat-tdah'
  if (tipo === COD_NORMAL) return 'seat-normal'
  return 'seat-vazia'
}

// ==========================================
// COORDENADAS MATEMÁTICAS PARA SEMICÍRCULO E CÍRCULO
// ==========================================
const assentosSemicirculo = computed(() => {
  const total = posicaoAlunos.value.length
  if (total === 0) return []

  const resultado = []
  
  if (total <= 8) {
    // 1 Arco único suave de auditório virado para o quadro
    const cx = 50
    const cy = 14
    const rx = 36 // Raio horizontal suave
    const ry = 48 // Raio vertical proporcional

    for (let i = 0; i < total; i++) {
      const t = total === 1 ? 0.5 : i / (total - 1)
      const angleDeg = 150 - t * 120 // de 150° (esquerda) a 30° (direita)
      const rad = (angleDeg * Math.PI) / 180
      const x = cx + rx * Math.cos(rad)
      const y = cy + ry * Math.sin(rad)

      resultado.push({
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2)),
        rotacao: 0, // Mantém na horizontal para leitura impecável e sem colisões
        tipo: posicaoAlunos.value[i]
      })
    }
  } else {
    // 2 Arcos concêntricos bem espaçados
    const metadeFrente = Math.ceil(total / 2)
    const metadeFundo = total - metadeFrente

    const cx = 50
    const cy = 12

    // Arco 1 (Fileira da frente)
    const rx1 = 28
    const ry1 = 34
    for (let i = 0; i < metadeFrente; i++) {
      const t = metadeFrente === 1 ? 0.5 : i / (metadeFrente - 1)
      const angleDeg = 145 - t * 110 // de 145° a 35°
      const rad = (angleDeg * Math.PI) / 180
      const x = cx + rx1 * Math.cos(rad)
      const y = cy + ry1 * Math.sin(rad)

      resultado.push({
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2)),
        rotacao: 0,
        tipo: posicaoAlunos.value[i]
      })
    }

    // Arco 2 (Fileira do fundo - raio maior e abertura mais ampla)
    const rx2 = 42
    const ry2 = 62
    for (let i = 0; i < metadeFundo; i++) {
      const t = metadeFundo === 1 ? 0.5 : i / (metadeFundo - 1)
      const angleDeg = 152 - t * 124 // de 152° a 28°
      const rad = (angleDeg * Math.PI) / 180
      const x = cx + rx2 * Math.cos(rad)
      const y = cy + ry2 * Math.sin(rad)

      resultado.push({
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2)),
        rotacao: 0,
        tipo: posicaoAlunos.value[metadeFrente + i]
      })
    }
  }

  return resultado
})

const assentosCirculo = computed(() => {
  const total = posicaoAlunos.value.length
  if (total === 0) return []

  const resultado = []
  const cx = 50
  const cy = 54
  const rx = 34
  const ry = 34

  for (let i = 0; i < total; i++) {
    // Começa no topo (-90 graus) e gira em sentido horário
    const angleDeg = -90 + (i / total) * 360
    const rad = (angleDeg * Math.PI) / 180
    const x = cx + rx * Math.cos(rad)
    const y = cy + ry * Math.sin(rad)

    resultado.push({
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      rotacao: 0, // Mantém na horizontal para leitura impecável de todas as cadeiras
      tipo: posicaoAlunos.value[i]
    })
  }

  return resultado
})

// ==========================================
// RECONCILIAÇÃO INTELIGENTE DO VETOR posicao_alunos
// ==========================================
// Garante que o total de alunos com TEA + TDAH nunca exceda o total de estudantes da turma (Meninos + Meninas)
const ajustarEspeciaisAoTotalAlunos = () => {
  const maxPermitido = totalAlunos.value
  let somaEspeciais = Number(form.numTEA || 0) + Number(form.numADHD || 0)
  
  if (somaEspeciais > maxPermitido) {
    let excesso = somaEspeciais - maxPermitido
    // Reduz primeiro de TDAH se houver, depois TEA
    if (form.numADHD > 0) {
      const cortar = Math.min(form.numADHD, excesso)
      form.numADHD -= cortar
      excesso -= cortar
    }
    if (excesso > 0 && form.numTEA > 0) {
      const cortar = Math.min(form.numTEA, excesso)
      form.numTEA -= cortar
      excesso -= cortar
    }
  }
}

const sincronizarPosicoesAlunos = () => {
  ajustarEspeciaisAoTotalAlunos()

  const targetTEA = Number(form.numTEA || 0)
  const targetTDAH = Number(form.numADHD || 0)
  const totAlunos = Number(form.numBoys || 0) + Number(form.numGirls || 0)
  const targetNormais = Math.max(0, totAlunos - targetTEA - targetTDAH)
  const targetVazias = Number(form.extraDesks || 0)
  const totalNecessario = totAlunos + targetVazias

  let listaAtual = [...posicaoAlunos.value]

  // Ajusta o tamanho da lista caso tenha mudado
  if (listaAtual.length > totalNecessario) {
    listaAtual = listaAtual.slice(0, totalNecessario)
  } else {
    while (listaAtual.length < totalNecessario) {
      listaAtual.push(COD_VAZIA)
    }
  }

  // Contagem atual
  let countTEA = listaAtual.filter(t => t === COD_TEA).length
  let countTDAH = listaAtual.filter(t => t === COD_TDAH).length
  let countNormais = listaAtual.filter(t => t === COD_NORMAL).length
  let countVazias = listaAtual.filter(t => t === COD_VAZIA).length

  // Ajusta TEA
  while (countTEA < targetTEA) {
    // Procura vaga livre (primeiro em vazias, depois normais, depois tdah)
    const idx = listaAtual.findIndex(t => t === COD_VAZIA || t === COD_NORMAL)
    if (idx !== -1) {
      if (listaAtual[idx] === COD_VAZIA) countVazias--
      else countNormais--
      listaAtual[idx] = COD_TEA
      countTEA++
    } else {
      break
    }
  }
  while (countTEA > targetTEA) {
    const idx = listaAtual.lastIndexOf(COD_TEA)
    if (idx !== -1) {
      listaAtual[idx] = COD_NORMAL
      countTEA--
      countNormais++
    } else {
      break
    }
  }

  // Ajusta TDAH
  while (countTDAH < targetTDAH) {
    const idx = listaAtual.findIndex(t => t === COD_VAZIA || t === COD_NORMAL)
    if (idx !== -1) {
      if (listaAtual[idx] === COD_VAZIA) countVazias--
      else countNormais--
      listaAtual[idx] = COD_TDAH
      countTDAH++
    } else {
      break
    }
  }
  while (countTDAH > targetTDAH) {
    const idx = listaAtual.lastIndexOf(COD_TDAH)
    if (idx !== -1) {
      listaAtual[idx] = COD_NORMAL
      countTDAH--
      countNormais++
    } else {
      break
    }
  }

  // Ajusta Normais e Vazias
  while (countNormais < targetNormais) {
    const idx = listaAtual.findIndex(t => t === COD_VAZIA)
    if (idx !== -1) {
      listaAtual[idx] = COD_NORMAL
      countVazias--
      countNormais++
    } else {
      break
    }
  }
  while (countNormais > targetNormais) {
    const idx = listaAtual.lastIndexOf(COD_NORMAL)
    if (idx !== -1) {
      listaAtual[idx] = COD_VAZIA
      countNormais--
      countVazias++
    } else {
      break
    }
  }

  posicaoAlunos.value = listaAtual
}

// Watchers nos contadores para sincronizar o vetor automaticamente
watch(
  [() => form.numBoys, () => form.numGirls, () => form.numTEA, () => form.numADHD, () => form.extraDesks],
  () => {
    sincronizarPosicoesAlunos()
  },
  { immediate: true }
)

// ==========================================
// INTERAÇÃO DO MAPA DE CINEMA (SWAP, DRAG & DROP E AÇÕES)
// ==========================================
const realizarTrocaAssentos = (origem, destino) => {
  if (origem === null || destino === null || origem === destino) return
  if (origem < 0 || destino < 0 || origem >= posicaoAlunos.value.length || destino >= posicaoAlunos.value.length) return

  const novaLista = [...posicaoAlunos.value]
  const temp = novaLista[origem]
  novaLista[origem] = novaLista[destino]
  novaLista[destino] = temp

  posicaoAlunos.value = novaLista
  assentoOrigemSwap.value = null

  exibirAlerta('info', `Cadeira #${origem + 1} trocada com a Cadeira #${destino + 1}!`, 'Posição Atualizada')
}

const selecionarAssentoParaTroca = (index) => {
  if (draggedIndex.value !== null) return

  if (assentoOrigemSwap.value === null) {
    // Primeiro clique: seleciona assento origem
    assentoOrigemSwap.value = index
  } else if (assentoOrigemSwap.value === index) {
    // Clicou no mesmo assento: desseleciona
    assentoOrigemSwap.value = null
  } else {
    // Segundo clique: realiza o SWAP (troca de lugares)
    realizarTrocaAssentos(assentoOrigemSwap.value, index)
  }
}

// Handlers de Drag & Drop (HTML5)
const onDragStart = (index, event) => {
  draggedIndex.value = index
  if (event && event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

const onDragOver = (index, event) => {
  if (draggedIndex.value === null) return
  if (event && event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
}

const onDragEnter = (index, event) => {
  if (draggedIndex.value !== null && draggedIndex.value !== index) {
    dragOverIndex.value = index
  }
}

const onDragLeave = (index, event) => {
  if (dragOverIndex.value === index) {
    dragOverIndex.value = null
  }
}

const onDrop = (targetIndex, event) => {
  let sourceIndex = draggedIndex.value
  if (sourceIndex === null && event && event.dataTransfer) {
    const data = event.dataTransfer.getData('text/plain')
    if (data !== '') {
      sourceIndex = parseInt(data, 10)
    }
  }

  if (sourceIndex !== null && !isNaN(sourceIndex) && sourceIndex !== targetIndex) {
    realizarTrocaAssentos(sourceIndex, targetIndex)
  }

  draggedIndex.value = null
  dragOverIndex.value = null
}

const onDragEnd = () => {
  draggedIndex.value = null
  dragOverIndex.value = null
}

// Ações rápidas de posicionamento
const posicionarEspeciaisNaFrente = () => {
  // Coleta todos os assentos
  const total = posicaoAlunos.value.length
  if (total === 0) return

  const teas = posicaoAlunos.value.filter(t => t === COD_TEA)
  const tdahs = posicaoAlunos.value.filter(t => t === COD_TDAH)
  const normais = posicaoAlunos.value.filter(t => t === COD_NORMAL)
  const vazias = posicaoAlunos.value.filter(t => t === COD_VAZIA)

  // Coloca primeiro TEA, depois TDAH, depois Normais e depois Vazias
  posicaoAlunos.value = [...teas, ...tdahs, ...normais, ...vazias]
  assentoOrigemSwap.value = null
  exibirAlerta('success', 'Estudantes com TEA e TDAH posicionados nas primeiras carteiras próximas ao quadro!', 'Alunos na Frente')
}

const embaralharAssentos = () => {
  const lista = [...posicaoAlunos.value]
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[lista[i], lista[j]] = [lista[j], lista[i]]
  }
  posicaoAlunos.value = lista
  assentoOrigemSwap.value = null
  exibirAlerta('info', 'Assentos distribuídos aleatoriamente pela sala.', 'Mapa Embaralhado')
}

const resetarOrdemPadrao = () => {
  const teas = posicaoAlunos.value.filter(t => t === COD_TEA)
  const tdahs = posicaoAlunos.value.filter(t => t === COD_TDAH)
  const normais = posicaoAlunos.value.filter(t => t === COD_NORMAL)
  const vazias = posicaoAlunos.value.filter(t => t === COD_VAZIA)

  // Ordem padrão: Normais, depois TDAH, TEA e Vazias no fundo
  posicaoAlunos.value = [...normais, ...tdahs, ...teas, ...vazias]
  assentoOrigemSwap.value = null
  exibirAlerta('info', 'Assentos reordenados por ordem padrão.', 'Ordem Restaurada')
}

// ==========================================
// CONTROLES DE STEPPERS (+ / -)
// ==========================================
const incrementarContador = (campo) => {
  // Alunos TEA e TDAH são modificações de alunos normais existentes
  if (campo === 'numADHD' || campo === 'numTEA') {
    if (totalAlunos.value === 0) {
      exibirAlerta('error', 'Adicione primeiro meninos ou meninas para poder modificar alunos para TEA/TDAH.', 'Nenhum Aluno')
      return
    }
    if (Number(form.numADHD || 0) + Number(form.numTEA || 0) >= totalAlunos.value) {
      exibirAlerta('error', `O número de alunos TEA + TDAH não pode ultrapassar o total de estudantes (${totalAlunos.value}).`, 'Limite de Alunos')
      return
    }
    form[campo] = Number(form[campo] || 0) + 1
    return
  }

  // Para Meninos, Meninas e Mesas Vazias: adiciona carteiras
  if (totalMesas.value >= limiteMaximo.value) {
    exibirAlerta('error', `Limite máximo de ${limiteMaximo.value} mesas atingido para este formato.`, 'Limite Atingido')
    return
  }
  form[campo] = Number(form[campo] || 0) + 1
}

const decrementarContador = (campo) => {
  if (Number(form[campo] || 0) <= 0) return
  form[campo] = Number(form[campo] || 0) - 1

  // Se reduziu meninos ou meninas, garante que TEA + TDAH não ultrapassem o novo total de alunos
  if (campo === 'numBoys' || campo === 'numGirls') {
    ajustarEspeciaisAoTotalAlunos()
  }
}

// Ao trocar formato, ajusta se exceder o limite de 16
const mudarFormatoSala = (novoShape) => {
  const s = Number(novoShape)
  form.shape = s
  assentoOrigemSwap.value = null

  const limite = s === 0 ? 25 : 16
  if (totalMesas.value > limite) {
    let excesso = totalMesas.value - limite
    
    // Reduz primeiro de mesas vazias
    if (form.extraDesks > 0) {
      const cortar = Math.min(form.extraDesks, excesso)
      form.extraDesks -= cortar
      excesso -= cortar
    }

    // Se ainda houver excesso, reduz proporcionalmente
    while (excesso > 0 && form.numBoys > 0) {
      form.numBoys--
      excesso--
      if (excesso <= 0) break
      if (form.numGirls > 0) {
        form.numGirls--
        excesso--
      }
    }
    while (excesso > 0 && form.numGirls > 0) {
      form.numGirls--
      excesso--
    }

    ajustarEspeciaisAoTotalAlunos()

    exibirAlerta('info', `O formato ${getShapeLabel(s)} suporta no máximo 16 mesas. Os contadores foram reajustados para a capacidade máxima.`, 'Capacidade Ajustada')
  }
}

// ==========================================
// MODELOS PADRÃO DO SISTEMA (ATUALIZADOS)
// ==========================================
const modelosPadrao = [
  {
    id: 'padrao_retangular',
    nomeModelo: 'Sala Tradicional (Fileiras)',
    descricao: 'Disposição convencional retangular em grade ordenada, ideal para aulas expositivas.',
    roomName: 'Sala Tradicional Inclusiva',
    shape: 0,
    numBoys: 7,
    numGirls: 7,
    numTEA: 2,
    numADHD: 1,
    extraDesks: 3,
    numDesks: 17
  },
  {
    id: 'padrao_semicirculo',
    nomeModelo: 'Auditório / Anfiteatro',
    descricao: 'Disposição em semicírculo com foco frontal no quadro, ideal para debates dinâmicos.',
    roomName: 'Auditório em Semicírculo',
    shape: 1,
    numBoys: 6,
    numGirls: 6,
    numTEA: 2,
    numADHD: 1,
    extraDesks: 2,
    numDesks: 14
  },
  {
    id: 'padrao_circular',
    nomeModelo: 'Roda de Conversa (Circular)',
    descricao: 'Disposição em círculo 360°, promovendo integração horizontal de todos os participantes.',
    roomName: 'Círculo de Discussão',
    shape: 2,
    numBoys: 5,
    numGirls: 5,
    numTEA: 1,
    numADHD: 2,
    extraDesks: 2,
    numDesks: 12
  }
]

onMounted(async () => {
  form.pinStreaming = gerarPinStreaming()
  try {
    const profile = await authStore.getUserProfile()
    if (profile && profile.tipo !== 'indefinido') {
      userData.value = profile
      const t = String(profile.tipo || '').toLowerCase()
      const tc = String(profile.tipoCadastro || '').toLowerCase()
      const isInst = t.includes('institui') || tc.includes('institui')
      const isPlus = profile.FacilitadorPlus === true || profile.FacilitadorPlus === 'true'

      if (isInst && !isPlus) {
        router.push('/home')
        return
      }

      await fetchDependencias(profile.instituicaoId || profile.id, profile.id)
    } else {
      router.push('/')
    }
  } catch (error) {
    console.error("Erro ao buscar dados:", error)
  } finally {
    isLoading.value = false
  }
})

const carregarModelosInstituicao = async (instId) => {
  const targetInstId = String(instId || userData.value?.instituicaoId || userData.value?.id || '').trim()
  if (!targetInstId) return

  try {
    const lista = []

    try {
      const modelosRef = dbRef(database, `instituicoes/${targetInstId}/salas_modelo`)
      const modelosSnap = await get(modelosRef)
      if (modelosSnap.exists()) {
        const data = modelosSnap.val()
        Object.keys(data).forEach(key => {
          lista.push({ id: key, ...data[key] })
        })
      }
    } catch (e) {
      console.warn("Aviso ao buscar em instituicoes/.../salas_modelo:", e)
    }

    try {
      const qRoot = query(dbRef(database, 'salas_modelo'), orderByChild('instituicaoId'), equalTo(targetInstId))
      const rootSnap = await get(qRoot)
      if (rootSnap.exists()) {
        const dataRoot = rootSnap.val()
        Object.keys(dataRoot).forEach(key => {
          if (!lista.some(item => item.id === key)) {
            lista.push({ id: key, ...dataRoot[key] })
          }
        })
      }
    } catch (e) {
      console.warn("Aviso ao buscar em salas_modelo raiz:", e)
    }

    modelosDisponiveis.value = lista.reverse()
  } catch (error) {
    console.error("Erro ao carregar salas modelo:", error)
  }
}

const fetchDependencias = async (instituicaoId, facilitadorId) => {
  if (!instituicaoId) return

  try {
    const gruposRef = dbRef(database, `instituicoes/${instituicaoId}/grupos`)
    const gruposSnap = await get(gruposRef)
    if (gruposSnap.exists()) {
      const gruposData = gruposSnap.val()
      gruposDisponiveis.value = Object.keys(gruposData)
        .map(key => ({ id: key, ...gruposData[key] }))
        .filter(g => g.facilitadorId === facilitadorId && g.status !== 'encerrado')
    }

    const qUsers = query(dbRef(database, 'usuarios'), orderByChild('instituicaoId'), equalTo(instituicaoId))
    const usersSnap = await get(qUsers)
    if (usersSnap.exists()) {
      const todosUsuarios = usersSnap.val()
      alunosDisponiveis.value = Object.keys(todosUsuarios)
        .map(key => ({ id: key, ...todosUsuarios[key] }))
        .filter(u => u.tipoCadastro === 'Usuario' || u.tipo === 'Usuario')
        .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''))
    } else {
      alunosDisponiveis.value = []
    }

    await carregarModelosInstituicao(instituicaoId)
  } catch (error) {
    console.error("Erro ao buscar dependências:", error)
  }
}

// Controladores dos Modais de Sala Modelo
const abrirModalSalvarModelo = () => {
  nomeNovoModelo.value = form.roomName.trim() || ''
  modalSalvarErro.value = ''
  modalSalvarAberto.value = true
}

const fecharModalSalvar = () => {
  modalSalvarAberto.value = false
  modalSalvarErro.value = ''
  nomeNovoModelo.value = ''
}

const salvarModeloConfirmado = async () => {
  const nome = nomeNovoModelo.value.trim()
  if (!nome) {
    modalSalvarErro.value = 'Por favor, informe um nome para a Sala Modelo.'
    return
  }

  const instId = String(userData.value?.instituicaoId || userData.value?.id || userData.value?.uid || authStore.user?.uid || '').trim()
  if (!instId) {
    modalSalvarErro.value = 'Instituição não identificada no seu perfil de usuário.'
    return
  }

  isSavingModel.value = true
  modalSalvarErro.value = ''

  try {
    const criadorId = String(userData.value?.id || userData.value?.uid || authStore.user?.uid || 'facilitador')
    const criadoPor = String(userData.value?.nome || userData.value?.email || 'Facilitador')

    const payload = {
      nomeModelo: nome,
      roomName: String(form.roomName || nome).trim(),
      shape: Number(form.shape || 0),
      numBoys: Number(form.numBoys || 0),
      numGirls: Number(form.numGirls || 0),
      numTEA: Number(form.numTEA || 0),
      numADHD: Number(form.numADHD || 0),
      extraDesks: Number(form.extraDesks || 0),
      numDesks: Number(totalMesas.value),
      rows: Number(geometriaCalculada.value.rows),
      cols: Number(geometriaCalculada.value.cols),
      radius: Number(geometriaCalculada.value.radius),
      maxDesksInSemiCircle: Number(geometriaCalculada.value.maxDesksInSemiCircle),
      posicao_alunos: [...posicaoAlunos.value],
      criadoPor: criadoPor,
      criadorId: criadorId,
      instituicaoId: instId,
      criadoEm: new Date().toISOString()
    }

    let savedKey = null

    try {
      const modelosRef = dbRef(database, `instituicoes/${instId}/salas_modelo`)
      const novoModeloRef = push(modelosRef)
      await set(novoModeloRef, payload)
      savedKey = novoModeloRef.key
    } catch (errInst) {
      console.warn("Falha ao salvar em instituicoes/.../salas_modelo, tentando na raiz:", errInst)
      const rootRef = dbRef(database, 'salas_modelo')
      const novoRootRef = push(rootRef)
      await set(novoRootRef, payload)
      savedKey = novoRootRef.key
    }

    modelosDisponiveis.value.unshift({
      id: savedKey || Date.now().toString(),
      ...payload
    })

    modalSalvarAberto.value = false
    nomeNovoModelo.value = ''
    modalSalvarErro.value = ''

    exibirAlerta('success', `Sala Modelo "${nome}" salva com sucesso para a instituição!`, 'Modelo Salvo!')

  } catch (error) {
    console.error("Erro ao salvar sala modelo:", error)
    modalSalvarErro.value = error?.message || 'Erro ao salvar sala modelo.'
  } finally {
    isSavingModel.value = false
  }
}

const abrirModalCarregarModelo = () => {
  if (modelosDisponiveis.value.length === 0 && modelosPadrao.length > 0) {
    tabModeloAtiva.value = 'padrao'
  } else {
    tabModeloAtiva.value = 'instituicao'
  }
  modalCarregarAberto.value = true
}

const fecharModalCarregar = () => {
  modalCarregarAberto.value = false
}

const aplicarModelo = (modelo) => {
  if (!modelo) return

  form.roomName = modelo.roomName || modelo.nomeModelo || form.roomName
  form.shape = Number(modelo.shape ?? 0)
  form.numBoys = Number(modelo.numBoys ?? 0)
  form.numGirls = Number(modelo.numGirls ?? 0)
  form.numTEA = Number(modelo.numTEA ?? 0)
  form.numADHD = Number(modelo.numADHD ?? 0)
  form.extraDesks = Number(modelo.extraDesks ?? 0)

  // Se o modelo tiver posicao_alunos salva, utiliza diretamente
  if (Array.isArray(modelo.posicao_alunos) && modelo.posicao_alunos.length > 0) {
    posicaoAlunos.value = [...modelo.posicao_alunos]
  } else {
    sincronizarPosicoesAlunos()
  }

  assentoOrigemSwap.value = null
  modalCarregarAberto.value = false
  exibirAlerta('success', `Modelo "${modelo.nomeModelo || modelo.roomName}" carregado com sucesso!`, 'Modelo Carregado!')
}

const podeExcluirModelo = (modelo) => {
  if (!modelo || !userData.value) return false
  const t = String(userData.value.tipo || '').toLowerCase()
  const tc = String(userData.value.tipoCadastro || '').toLowerCase()
  const isInst = t.includes('institui') || tc.includes('institui')
  return isInst || modelo.criadorId === userData.value.id || modelo.criadorId === userData.value.uid
}

const confirmarExclusaoModelo = (modelo) => {
  modeloParaExcluir.value = modelo
}

const executarExclusaoModelo = async () => {
  if (!modeloParaExcluir.value) return
  const instId = String(userData.value?.instituicaoId || userData.value?.id || userData.value?.uid || '')
  const modeloId = modeloParaExcluir.value.id
  const nome = modeloParaExcluir.value.nomeModelo || 'Modelo'

  try {
    try {
      await remove(dbRef(database, `instituicoes/${instId}/salas_modelo/${modeloId}`))
    } catch (e) {}
    try {
      await remove(dbRef(database, `salas_modelo/${modeloId}`))
    } catch (e) {}

    modelosDisponiveis.value = modelosDisponiveis.value.filter(m => m.id !== modeloId)
    modeloParaExcluir.value = null

    exibirAlerta('success', `Modelo "${nome}" removido do catálogo.`, 'Modelo Excluído')
  } catch (error) {
    console.error("Erro ao excluir modelo:", error)
    exibirAlerta('error', 'Erro ao excluir modelo.', 'Falha na Exclusão')
  }
}

// ==========================================
// SALVAMENTO DA SALA VR NO FIREBASE
// ==========================================
const salvarConfiguracao = async () => {
  if (!isFormValid.value) return

  const t = String(userData.value.tipo || '').toLowerCase()
  const tc = String(userData.value.tipoCadastro || '').toLowerCase()
  const isInst = t.includes('institui') || tc.includes('institui')
  const isPlus = userData.value.FacilitadorPlus === true || userData.value.FacilitadorPlus === 'true'

  if (isInst && !isPlus) {
    exibirAlerta('error', 'Sua instituição não possui permissão FacilitadorPlus para criar salas VR.', 'Acesso Negado')
    return
  }
  
  isSaving.value = true
  
  try {
    const configsRef = dbRef(database, 'classroom_configs')
    const novaConfigRef = push(configsRef)

    let pinFinal = String(form.pinStreaming || '').trim()
    if (!/^\d{4}$/.test(pinFinal)) {
      pinFinal = gerarPinStreaming()
      form.pinStreaming = pinFinal
    }

    const payload = {
      roomName: form.roomName,
      targetType: form.targetType,
      targetId: form.targetId,
      instituicaoId: userData.value.instituicaoId || userData.value.id,
      facilitadorId: userData.value.id || userData.value.uid || 'facilitador',
      criadoEm: new Date().toISOString(),
      situacao_atual: {
        ativo: "nao"
      },
      pinStreaming: pinFinal,
      
      // Contadores adicionais
      numBoys: Number(form.numBoys || 0),
      numGirls: Number(form.numGirls || 0),
      numTEA: Number(form.numTEA || 0),
      numADHD: Number(form.numADHD || 0),
      extraDesks: Number(form.extraDesks || 0),

      // Total de mesas na sala
      numDesks: Number(totalMesas.value),

      // Geometria calculada automaticamente
      shape: Number(form.shape),
      rows: Number(geometriaCalculada.value.rows),
      cols: Number(geometriaCalculada.value.cols),
      radius: Number(geometriaCalculada.value.radius),
      maxDesksInSemiCircle: Number(geometriaCalculada.value.maxDesksInSemiCircle),

      // Array de posicionamento de alunos estilo cinema (0=Vazia, 1=Normal, 2=TDAH, 3=TEA)
      posicao_alunos: [...posicaoAlunos.value]
    }

    await set(novaConfigRef, payload)
    
    exibirAlerta('success', `Sala VR criada com sucesso! Redirecionando...`, 'Sala Criada!')
    
    setTimeout(() => { 
      router.push('/home')
    }, 1600)

  } catch (error) {
    console.error("Erro ao salvar sala:", error)
    exibirAlerta('error', 'Ocorreu um erro ao salvar a sala. Tente novamente.', 'Erro ao Salvar')
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
/* ====================================================== */
/* LAYOUT GERAL & ESPAÇO DE TRABALHO                      */
/* ====================================================== */
.form-container-cinema {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 16px 40px;
  animation: glassFadeUp 0.4s ease both;
}

.profile-hero-glass {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 24px;
  padding: 24px 32px;
  box-shadow: 0 12px 36px rgba(15, 23, 42, 0.05);
  margin-bottom: 24px;
}

.cinema-hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.profile-header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-avatar-glass {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  background: linear-gradient(135deg, #0071e3 0%, #3b82f6 50%, #10b981 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  font-weight: 800;
  box-shadow: 0 8px 24px rgba(0, 113, 227, 0.3);
  flex-shrink: 0;
  overflow: hidden;
  padding: 4px;
  text-align: center;
  letter-spacing: -0.5px;
}

.welcome-texts {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.badge-role-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 0.74rem;
  font-weight: 700;
  background: rgba(239, 246, 255, 0.9);
  border: 1px solid rgba(191, 219, 254, 0.9);
  color: #0071e3;
  align-self: flex-start;
  margin-bottom: 2px;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0071e3;
  box-shadow: 0 0 8px #0071e3;
}

.welcome-title {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.5px;
}

.welcome-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 0.92rem;
}

/* Ações Rápidas de Modelo */
.model-quick-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-quick-model {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-load-model {
  background: rgba(239, 246, 255, 0.95);
  border: 1.5px solid rgba(191, 219, 254, 0.9);
  color: #0071e3;
}

.btn-load-model:hover {
  background: #0071e3;
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 113, 227, 0.25);
}

.btn-load-model:hover .model-count-pill {
  background: #ffffff;
  color: #0071e3;
}

.model-count-pill {
  background: #0071e3;
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 9999px;
  transition: all 0.2s ease;
}

.btn-save-model {
  background: rgba(240, 253, 244, 0.95);
  border: 1.5px solid rgba(187, 247, 208, 0.9);
  color: #059669;
}

.btn-save-model:hover {
  background: #059669;
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.25);
}

.cinema-split-workspace {
  display: grid;
  grid-template-columns: 460px 1fr;
  gap: 24px;
  align-items: start;
}

/* ====================================================== */
/* PAINEL DA ESQUERDA: PARÂMETROS E CONTROLES            */
/* ====================================================== */
.cinema-left-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.panel-section-card {
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(28px) saturate(190%);
  -webkit-backdrop-filter: blur(28px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-section-header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.section-step-num {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0071e3 0%, #0056b3 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.9rem;
  box-shadow: 0 4px 12px rgba(0, 113, 227, 0.3);
  flex-shrink: 0;
}

.panel-section-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.3px;
}

.panel-section-desc {
  margin: 3px 0 0 0;
  font-size: 0.82rem;
  color: #64748b;
  line-height: 1.4;
}

/* Campos de Formulário Glass (Nome da Sala e Dropdowns) */
.input-group-glass {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.input-label-glass {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.88rem;
  font-weight: 700;
  color: #334155;
}

.label-icon {
  font-size: 1.05rem;
}

.hint-text {
  font-size: 0.76rem;
  font-weight: 400;
  color: #94a3b8;
}

.glass-input-field {
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1.5px solid rgba(203, 213, 225, 0.95);
  background: #ffffff;
  font-size: 0.95rem;
  font-weight: 600;
  color: #0f172a;
  outline: none;
  box-sizing: border-box;
  transition: all 0.2s ease;
}

.glass-input-field:focus {
  border-color: #0071e3;
  box-shadow: 0 0 0 4px rgba(0, 113, 227, 0.12);
  background: #ffffff;
}

.glass-input-field option {
  padding: 8px;
  color: #0f172a;
  background: #ffffff;
}

.target-select-glass {
  background: rgba(248, 250, 252, 0.85);
  border: 1.5px solid rgba(226, 232, 240, 0.9);
  padding: 16px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty-error-hint {
  font-size: 0.8rem;
  color: #ef4444;
  margin: 4px 0 0 0;
  font-style: italic;
}

/* Mini Card do PIN */
.pin-mini-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
  padding: 10px 16px;
  border-radius: 12px;
}

.pin-mini-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pin-tag-badge {
  font-size: 0.68rem;
  font-weight: 800;
  background: #10b981;
  color: white;
  padding: 3px 8px;
  border-radius: 6px;
  letter-spacing: 0.05em;
}

.pin-mini-num {
  font-size: 1.25rem;
  font-weight: 800;
  font-family: monospace;
  color: #0f172a;
  letter-spacing: 0.15em;
}

.pin-mini-desc {
  font-size: 0.76rem;
  color: #059669;
  font-weight: 500;
}

/* Seletor de Público */
.target-type-selector.mini {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.target-card-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.target-card-option:hover {
  background: #ffffff;
  border-color: #cbd5e1;
}

.target-card-option.active {
  background: #eff6ff;
  border-color: #0071e3;
  box-shadow: 0 4px 16px rgba(0, 113, 227, 0.12);
}

.hidden-radio {
  display: none;
}

.target-card-icon {
  font-size: 1.4rem;
}

.target-card-title {
  display: block;
  font-size: 0.88rem;
  font-weight: 700;
  color: #0f172a;
}

.target-card-desc {
  display: block;
  font-size: 0.72rem;
  color: #64748b;
}

/* Seletor de Formato (Cards de Geometria) */
.shape-selector-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.shape-select-card {
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  cursor: pointer;
  text-align: left;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.shape-select-card:hover {
  background: #ffffff;
  border-color: #cbd5e1;
  transform: translateY(-2px);
}

.shape-select-card.active {
  background: #eff6ff;
  border-color: #0071e3;
  box-shadow: 0 6px 18px rgba(0, 113, 227, 0.16);
}

.shape-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.shape-icon {
  font-size: 1.3rem;
}

.shape-limit-badge {
  font-size: 0.68rem;
  font-weight: 800;
  background: #dbeafe;
  color: #1d4ed8;
  padding: 2px 6px;
  border-radius: 6px;
}

.shape-limit-badge.arc {
  background: #ede9fe;
  color: #6d28d9;
}

.shape-limit-badge.circle {
  background: #d1fae5;
  color: #047857;
}

.shape-name {
  font-size: 0.88rem;
  font-weight: 800;
  color: #0f172a;
}

.shape-sub {
  font-size: 0.7rem;
  color: #64748b;
  line-height: 1.3;
}

/* Barra de Capacidade */
.capacity-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.capacity-status-chip {
  font-size: 0.78rem;
  font-weight: 800;
  background: #eff6ff;
  color: #0071e3;
  border: 1px solid #bfdbfe;
  padding: 3px 10px;
  border-radius: 9999px;
}

.capacity-status-chip.is-full {
  background: #fffbeb;
  color: #d97706;
  border-color: #fde68a;
}

.capacity-status-chip.shadow-curtain-pill {
  background: #f5f3ff;
  border-color: #ddd6fe;
  color: #6d28d9;
  font-weight: 700;
}

.capacity-bar-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 4px;
}

.capacity-bar-track {
  width: 100%;
  height: 8px;
  background: #e2e8f0;
  border-radius: 9999px;
  overflow: hidden;
}

.capacity-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #0071e3 0%, #10b981 100%);
  border-radius: 9999px;
  transition: width 0.3s ease;
}

.capacity-bar-fill.bar-full {
  background: linear-gradient(90deg, #d97706 0%, #ea580c 100%);
}

.capacity-legend-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.74rem;
  font-weight: 600;
  color: #64748b;
}

/* Grade de Steppers */
.steppers-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stepper-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  transition: all 0.2s ease;
}

.stepper-card:hover {
  background: #ffffff;
  border-color: #cbd5e1;
}

.stepper-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stepper-icon {
  font-size: 1.35rem;
}

.stepper-title {
  display: block;
  font-size: 0.88rem;
  font-weight: 800;
  color: #0f172a;
}

.stepper-subtitle {
  display: block;
  font-size: 0.72rem;
  color: #64748b;
}

.stepper-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-stepper {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  font-size: 1.1rem;
  font-weight: 800;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.18s ease;
}

.btn-stepper:hover:not(:disabled) {
  background: #0071e3;
  color: white;
  border-color: #0071e3;
  transform: scale(1.05);
}

.btn-stepper:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.stepper-value {
  min-width: 26px;
  text-align: center;
  font-size: 1.1rem;
  font-weight: 800;
  color: #0f172a;
}

.stepper-card.tea-theme {
  border-color: rgba(196, 181, 253, 0.7);
  background: rgba(245, 243, 255, 0.7);
}

.stepper-card.tdah-theme {
  border-color: rgba(254, 215, 170, 0.7);
  background: rgba(255, 251, 235, 0.7);
}

.stepper-card.total-students-card {
  border-color: rgba(252, 165, 165, 0.85);
  background: linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%);
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.08);
}

.stepper-card.total-students-card:hover {
  background: linear-gradient(135deg, #fee2e2 0%, #ffe4e6 100%);
  border-color: #f87171;
}

.total-students-display {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 4px 12px;
  background: #ffffff;
  border: 1.5px solid #fca5a5;
  border-radius: 10px;
  box-shadow: 0 1px 4px rgba(239, 68, 68, 0.1);
}

.total-students-number {
  font-size: 1.25rem;
  font-weight: 800;
  color: #dc2626;
}

.total-students-unit {
  font-size: 0.72rem;
  font-weight: 700;
  color: #ef4444;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.composition-summary-pill {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 0.78rem;
  color: #475569;
  line-height: 1.45;
}

/* ====================================================== */
/* SEÇÃO 3: COBERTURAS PARTE DE CIMA E DE BAIXO           */
/* ====================================================== */
.capacity-bar-shadow-cover {
  background: linear-gradient(135deg, rgba(30, 27, 75, 0.85) 0%, rgba(15, 23, 42, 0.9) 100%);
  border: 1px solid rgba(139, 92, 246, 0.35);
  border-radius: 12px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.25);
  animation: glassFadeUp 0.3s ease both;
  margin-top: 4px;
}

.shadow-cover-icon {
  font-size: 1.25rem;
  line-height: 1;
}

.shadow-cover-text {
  font-size: 0.82rem;
  font-weight: 700;
  color: #c7d2fe;
}

.composition-summary-shadow-cover {
  background: linear-gradient(135deg, rgba(30, 27, 75, 0.85) 0%, rgba(15, 23, 42, 0.9) 100%);
  border: 1px solid rgba(139, 92, 246, 0.35);
  border-radius: 12px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.25);
  animation: glassFadeUp 0.3s ease both;
}

.composition-summary-shadow-cover .shadow-cover-text {
  font-size: 0.82rem;
  font-weight: 700;
  color: #c7d2fe;
}

/* ====================================================== */
/* PAINEL DA DIREITA: MAPA DE ASSENTOS ESTILO CINEMA      */
/* ====================================================== */
.cinema-right-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.relative-overflow {
  position: relative;
  overflow: hidden;
}

.cinema-stage-card {
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(32px) saturate(190%);
  -webkit-backdrop-filter: blur(32px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-height: 580px;
  position: relative;
}

/* ====================================================== */
/* OVERLAY DAS CORTINAS TEATRAIS DE CINEMA (ANIMAÇÃO)    */
/* ====================================================== */
.theatre-curtains-overlay {
  position: absolute;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 24px;
}

.theatre-curtains-overlay.curtains-closed {
  pointer-events: auto;
  visibility: visible;
  transition: visibility 0s 0s;
}

.theatre-curtains-overlay.curtains-opened {
  pointer-events: none;
  visibility: hidden;
  transition: visibility 0s 0.95s;
}

/* Asas das Cortinas (Esquerda e Direita) */
.curtain-wing {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 52%;
  z-index: 2;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 30%, #3b0764 0%, #1e1b4b 55%, #0f172a 100%);
  box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.8);
  will-change: transform;
}

.curtain-wing.curtain-left {
  left: 0;
  border-right: 3px solid rgba(251, 191, 36, 0.45);
  box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.8), 8px 0 25px rgba(0, 0, 0, 0.7);
  transform: translateX(0);
  transition: transform 0.9s cubic-bezier(0.25, 1, 0.5, 1);
}

.theatre-curtains-overlay.curtains-opened .curtain-wing.curtain-left {
  transform: translateX(-102%) skewX(-1.5deg);
}

.curtain-wing.curtain-right {
  right: 0;
  border-left: 3px solid rgba(251, 191, 36, 0.45);
  box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.8), -8px 0 25px rgba(0, 0, 0, 0.7);
  transform: translateX(0);
  transition: transform 0.9s cubic-bezier(0.25, 1, 0.5, 1);
}

.theatre-curtains-overlay.curtains-opened .curtain-wing.curtain-right {
  transform: translateX(102%) skewX(1.5deg);
}

/* Pregas Verticais do Tecido Aveludado */
.wing-pleats {
  position: absolute;
  inset: 0;
  display: flex;
  pointer-events: none;
}

.theatre-pleat {
  flex: 1;
  height: 100%;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.08) 0%,
    rgba(0, 0, 0, 0.55) 45%,
    rgba(0, 0, 0, 0.75) 55%,
    rgba(255, 255, 255, 0.06) 100%
  );
  box-shadow: inset 0 -40px 60px rgba(0, 0, 0, 0.7);
}

/* Dobra na Borda de Encontro */
.wing-edge-fold {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 18px;
  background: linear-gradient(90deg, rgba(251, 191, 36, 0.15), rgba(0, 0, 0, 0.6));
}

.curtain-left .wing-edge-fold {
  right: 0;
}

.curtain-right .wing-edge-fold {
  left: 0;
}

/* Lambrequim / Bandô Superior do Palco */
.curtain-pelmet-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 48px;
  z-index: 4;
  display: flex;
  align-items: flex-start;
  pointer-events: none;
  background: linear-gradient(180deg, #1e1b4b 0%, rgba(15, 23, 42, 0.95) 100%);
  border-bottom: 2px solid rgba(251, 191, 36, 0.5);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  transform: translateY(0);
  transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1);
  will-change: transform;
}

.theatre-curtains-overlay.curtains-opened .curtain-pelmet-top {
  transform: translateY(-100%);
}

.pelmet-swag {
  flex: 1;
  height: 38px;
  background: radial-gradient(ellipse at 50% 0%, #3b0764 0%, #1e1b4b 70%, #0f172a 100%);
  border-bottom-left-radius: 50% 20px;
  border-bottom-right-radius: 50% 20px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.1);
  border-bottom: 2px solid rgba(251, 191, 36, 0.35);
}

.pelmet-gold-trim {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
  box-shadow: 0 0 10px rgba(251, 191, 36, 0.6);
}

/* Caixa Central Flutuante com Botão Gigante de Revelação */
.curtain-center-box {
  position: relative;
  z-index: 10;
  background: rgba(15, 23, 42, 0.88);
  backdrop-filter: blur(28px) saturate(190%);
  -webkit-backdrop-filter: blur(28px) saturate(190%);
  border: 1.5px solid rgba(167, 139, 250, 0.4);
  border-radius: 28px;
  padding: 38px 44px;
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.65), 0 0 50px rgba(99, 102, 241, 0.3);
  max-width: 540px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  opacity: 1;
  transform: scale(1);
  transition: opacity 0.4s ease 0.2s, transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s;
  will-change: opacity, transform;
}

.theatre-curtains-overlay.curtains-opened .curtain-center-box {
  opacity: 0;
  transform: scale(0.85);
  pointer-events: none;
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.curtain-badge-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(99, 102, 241, 0.25);
  border: 1px solid rgba(165, 180, 252, 0.45);
  color: #c7d2fe;
  padding: 5px 14px;
  border-radius: 9999px;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.pulse-spotlight-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #a5b4fc;
  box-shadow: 0 0 10px #818cf8;
}

.curtain-theatre-mask {
  font-size: 3.5rem;
  line-height: 1;
  filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.6));
  animation: floatCurtainMask 3s ease-in-out infinite;
}

.curtain-hero-title {
  color: #ffffff;
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0;
}

.curtain-hero-desc {
  color: #94a3b8;
  font-size: 0.92rem;
  line-height: 1.55;
  margin: 0;
}

/* BOTÃO SUPER DESTACADO "MOSTRAR TUDO" */
.btn-curtain-reveal-big {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 16px 36px;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #2563eb 100%);
  color: #ffffff;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-radius: 18px;
  font-size: 1.1rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 12px 36px rgba(99, 102, 241, 0.55), 0 0 30px rgba(124, 58, 237, 0.45);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  margin-top: 6px;
}

.btn-reveal-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 60%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transform: skewX(-25deg);
  animation: curtainButtonShine 3.5s infinite;
}

@keyframes curtainButtonShine {
  0% {
    left: -100%;
  }
  30%, 100% {
    left: 200%;
  }
}

.btn-curtain-reveal-big:hover {
  transform: translateY(-3px) scale(1.03);
  box-shadow: 0 16px 44px rgba(99, 102, 241, 0.75), 0 0 45px rgba(124, 58, 237, 0.65);
  border-color: rgba(255, 255, 255, 0.8);
}

.btn-reveal-icon {
  font-size: 1.3rem;
  line-height: 1;
}

.btn-reveal-label {
  font-weight: 800;
  letter-spacing: -0.01em;
}

.curtain-footer-hint {
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 600;
}

/* Botão Rápido de Fechar Cortinas no Toolbar do Mapa */
.btn-close-curtains-quick {
  background: #f5f3ff !important;
  color: #6d28d9 !important;
  border: 1.5px solid #ddd6fe !important;
  font-weight: 800 !important;
}

.btn-close-curtains-quick:hover {
  background: #6d28d9 !important;
  color: #ffffff !important;
  border-color: #6d28d9 !important;
  transform: translateY(-1px);
}

/* BARRA DE STATUS ABERTA (REVELADA) */
.cinema-shadow-open-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(248, 250, 252, 0.95);
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 12px;
  padding: 10px 18px;
  margin-bottom: 4px;
}

.shadow-open-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #059669;
}

.status-dot-active {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 8px #10b981;
}

.btn-rehide-curtains {
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(203, 213, 225, 0.9);
  border-radius: 8px;
  padding: 6px 14px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-rehide-curtains:hover {
  background: #e2e8f0;
  color: #0f172a;
}

/* Quadro / Lousa Frontal (No mesmo campo dos alunos) */
.chalkboard-reference {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  max-width: 680px;
  margin-bottom: 6px;
  z-index: 5;
}

.chalkboard-frame {
  width: 100%;
  max-width: 680px;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border: 3px solid #475569;
  border-radius: 16px;
  padding: 8px 16px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.18), inset 0 2px 6px rgba(255, 255, 255, 0.1);
}

.chalkboard-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #ffffff;
}

.chalk-icon {
  font-size: 1.2rem;
}

.chalk-title {
  font-size: 0.9rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #f8fafc;
}

.chalk-badge {
  font-size: 0.65rem;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.15);
  padding: 2px 6px;
  border-radius: 4px;
  color: #94a3b8;
  letter-spacing: 0.05em;
}

.chalkboard-direction-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.74rem;
  font-weight: 700;
  color: #64748b;
}

.arrow-down {
  color: #0071e3;
  font-size: 0.7rem;
}

/* Toolbar e Legenda do Mapa */
.cinema-map-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 14px;
}

.map-legend-items {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.legend-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  font-weight: 700;
  color: #334155;
}

.leg-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.leg-dot.blue { background: #2563eb; box-shadow: 0 0 6px rgba(37, 99, 235, 0.4); }
.leg-dot.orange { background: #ea580c; box-shadow: 0 0 6px rgba(234, 88, 12, 0.4); }
.leg-dot.purple { background: #8b5cf6; box-shadow: 0 0 6px rgba(139, 92, 246, 0.4); }
.leg-dot.gray { background: #94a3b8; }

.map-quick-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-map-action {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 0.74rem;
  font-weight: 700;
  color: #334155;
  cursor: pointer;
  transition: all 0.18s ease;
}

.btn-map-action:hover {
  background: #0071e3;
  color: white;
  border-color: #0071e3;
}

.map-instruction-banner {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 0.78rem;
  color: #1e40af;
  display: flex;
  align-items: center;
  gap: 8px;
}

.swap-active-text {
  font-weight: 600;
  color: #0071e3;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-cancel-swap {
  background: #fee2e2;
  border: 1px solid #fca5a5;
  color: #dc2626;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  cursor: pointer;
}

/* ====================================================== */
/* VIEWPORT DO CINEMA E DISPOSIÇÕES GEOMÉTRICAS           */
/* ====================================================== */
.cinema-viewport {
  min-height: 480px;
  background: radial-gradient(circle at center, #ffffff 0%, #f8fafc 100%);
  border: 1.5px dashed #cbd5e1;
  border-radius: 20px;
  padding: 24px 20px 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 20px;
  position: relative;
  overflow: hidden;
}

.empty-cinema-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  color: #64748b;
}

.empty-cinema-icon {
  font-size: 3rem;
}

/* Cartão da Cadeira Estilo Cinema */
.cinema-seat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 10px 8px;
  border-radius: 14px;
  border: 2px solid transparent;
  cursor: grab;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  user-select: none;
  min-width: 68px;
}

.cinema-seat-card:active {
  cursor: grabbing;
}

.cinema-seat-card.is-dragging {
  opacity: 0.45;
  cursor: grabbing;
  transform: scale(0.94);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.cinema-seat-card.circular-positioned.is-dragging {
  opacity: 0.45;
  transform: translate(-50%, -50%) scale(0.94) !important;
}

.cinema-seat-card.is-drag-over {
  border: 2px dashed #0071e3 !important;
  background: #dbeafe !important;
  box-shadow: 0 0 0 4px rgba(0, 113, 227, 0.3), 0 8px 24px rgba(0, 113, 227, 0.4) !important;
  transform: scale(1.1) !important;
  z-index: 80 !important;
}

.cinema-seat-card.circular-positioned.is-drag-over {
  transform: translate(-50%, -50%) scale(1.18) !important;
  z-index: 90 !important;
}

.cinema-seat-card:not(.circular-positioned):hover:not(.is-dragging):not(.is-drag-over) {
  transform: translateY(-3px) scale(1.04);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.cinema-seat-card.circular-positioned:hover:not(.is-dragging):not(.is-drag-over) {
  box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.4), 0 8px 20px rgba(0, 0, 0, 0.15);
  z-index: 50;
}

.cinema-seat-card.is-selected-swap {
  border-color: #0071e3 !important;
  box-shadow: 0 0 0 4px rgba(0, 113, 227, 0.4), 0 8px 24px rgba(0, 113, 227, 0.5) !important;
  animation: pulseGlow 1.2s infinite alternate !important;
  z-index: 100 !important;
}

@keyframes pulseGlow {
  from {
    box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.35), 0 4px 16px rgba(0, 113, 227, 0.3);
  }
  to {
    box-shadow: 0 0 0 6px rgba(0, 113, 227, 0.65), 0 8px 28px rgba(0, 113, 227, 0.55);
  }
}

.seat-top-badge {
  font-size: 0.64rem;
  font-weight: 800;
  opacity: 0.8;
  letter-spacing: 0.05em;
}

.seat-chair-graphic {
  font-size: 1.4rem;
  line-height: 1;
}

.seat-type-label {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

/* Cores dos Assentos */
.cinema-seat-card.seat-normal {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border-color: #93c5fd;
  color: #1e40af;
}

.cinema-seat-card.seat-tdah {
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  border-color: #fcd34d;
  color: #b45309;
}

.cinema-seat-card.seat-tea {
  background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
  border-color: #c4b5fd;
  color: #6d28d9;
}

.cinema-seat-card.seat-vazia {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #64748b;
  opacity: 0.75;
}

/* 1. Grid Retangular */
.cinema-grid-rectangular {
  display: grid;
  gap: 14px;
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
}

/* 2. Semicírculo */
.cinema-semicircle-stage {
  width: 100%;
  max-width: 680px;
  height: 380px;
  position: relative;
  margin: 0 auto;
}

.semicircle-focal-point {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.focal-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #0071e3;
  box-shadow: 0 0 10px #0071e3;
}

.focal-label {
  font-size: 0.68rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

/* 3. Círculo 360° */
.cinema-circular-stage {
  width: 100%;
  max-width: 580px;
  height: 400px;
  position: relative;
  margin: 0 auto;
}

.circular-center-hub {
  position: absolute;
  top: 54%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  pointer-events: none;
}

.hub-icon {
  font-size: 1.6rem;
}

.hub-label {
  font-size: 0.7rem;
  font-weight: 800;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.cinema-seat-card.circular-positioned {
  position: absolute;
  width: 58px;
  min-width: 58px;
  max-width: 58px;
  height: 62px;
  padding: 4px 2px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border-radius: 12px;
}

.cinema-seat-card.circular-positioned .seat-chair-graphic {
  font-size: 1.15rem;
  line-height: 1;
}

.cinema-seat-card.circular-positioned .seat-type-label {
  font-size: 0.6rem;
}

.cinema-seat-card.circular-positioned .seat-top-badge {
  font-size: 0.6rem;
}

/* Painel de Telemetria Calculada */
.cinema-telemetry-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.telemetry-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.telemetry-badge {
  font-size: 0.68rem;
  font-weight: 800;
  background: #0071e3;
  color: white;
  padding: 2px 8px;
  border-radius: 6px;
  letter-spacing: 0.06em;
}

.telemetry-title {
  font-size: 0.84rem;
  font-weight: 800;
  color: #0f172a;
}

.telemetry-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.telemetry-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.telemetry-item.full-span {
  grid-column: 1 / -1;
}

.tel-label {
  font-size: 0.72rem;
  color: #64748b;
  font-weight: 600;
}

.tel-val {
  font-size: 0.88rem;
  font-weight: 800;
  color: #0f172a;
}

.tel-code {
  font-size: 0.78rem;
  font-family: monospace;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  padding: 4px 8px;
  border-radius: 8px;
  color: #0071e3;
  display: inline-block;
  overflow-x: auto;
  max-width: 100%;
}

/* ====================================================== */
/* BARRA INFERIOR DE FINALIZAÇÃO                          */
/* ====================================================== */
.cinema-bottom-bar {
  grid-column: 1 / -1;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 18px 24px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 14px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.05);
}

.btn-cancel-glass {
  padding: 12px 20px;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 600;
  color: #64748b;
  text-decoration: none;
  background: rgba(241, 245, 249, 0.8);
  border: 1px solid rgba(226, 232, 240, 0.8);
  transition: all 0.2s ease;
}

.btn-cancel-glass:hover {
  background: #e2e8f0;
  color: #0f172a;
}

.btn-save-template-glass {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 13px 22px;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 700;
  color: #059669;
  background: rgba(236, 253, 245, 0.9);
  border: 1.5px solid rgba(167, 243, 208, 0.9);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-save-template-glass:hover:not(:disabled) {
  background: #059669;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.25);
}

.btn-submit-glass {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 32px;
  background: linear-gradient(135deg, #0071e3 0%, #0056b3 100%);
  color: white;
  border: none;
  border-radius: 14px;
  font-size: 0.98rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 113, 227, 0.3);
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-submit-glass:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(0, 113, 227, 0.4);
}

.btn-submit-glass:disabled {
  background: #94a3b8;
  box-shadow: none;
  cursor: not-allowed;
}

.spinner-btn {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* ====================================================== */
/* RESPONSIVIDADE                                         */
/* ====================================================== */
@media (max-width: 1100px) {
  .cinema-split-workspace {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .shape-selector-grid {
    grid-template-columns: 1fr;
  }
  .cinema-map-toolbar {
    flex-direction: column;
    align-items: flex-start;
  }
  .cinema-bottom-bar {
    flex-direction: column;
  }
  .btn-submit-glass, .btn-save-template-glass, .btn-cancel-glass {
    width: 100%;
    justify-content: center;
    text-align: center;
  }
  .telemetry-grid {
    grid-template-columns: 1fr;
  }
  .cinema-stage-card {
    padding: 14px;
    border-radius: 18px;
    min-height: 440px;
  }
  .cinema-viewport {
    padding: 14px 10px 20px;
    min-height: 360px;
    overflow-x: auto;
  }
  .cinema-grid-rectangular {
    gap: 8px;
  }
  .cinema-seat-card {
    min-width: 52px;
    padding: 7px 4px;
    border-radius: 10px;
  }
  .seat-chair-graphic {
    font-size: 1.15rem;
  }
  .cinema-semicircle-stage {
    min-width: 320px;
    height: 320px;
  }
  .cinema-circular-stage {
    min-width: 310px;
    height: 340px;
  }
  .cinema-seat-card.circular-positioned {
    width: 46px;
    min-width: 46px;
    max-width: 46px;
    height: 50px;
  }
  .curtain-center-box {
    padding: 24px 18px;
    margin: 12px;
    border-radius: 20px;
  }
  .curtain-hero-title {
    font-size: 1.25rem;
  }
  .btn-curtain-reveal-big {
    padding: 13px 22px;
    font-size: 0.96rem;
    width: 100%;
    justify-content: center;
  }
  .cinema-shadow-open-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 10px 12px;
  }
  .map-quick-buttons {
    flex-wrap: wrap;
    width: 100%;
  }
  .modal-overlay {
    padding: 10px;
  }
  .modal-glass-container {
    border-radius: 20px;
    max-height: 92dvh;
  }
  .modal-header,
  .modal-tabs-bar,
  .modal-body-scrollable,
  .modal-body,
  .modal-footer {
    padding: 14px 16px;
  }
  .modal-tabs-bar {
    flex-wrap: wrap;
    gap: 6px;
  }
  .preview-grid {
    grid-template-columns: 1fr;
  }
  .model-card-footer {
    flex-direction: column;
    align-items: stretch;
  }
  .btn-apply-model {
    width: 100%;
    justify-content: center;
  }
  .modal-footer {
    flex-direction: column-reverse;
  }
  .modal-footer button {
    width: 100%;
    justify-content: center;
  }
}
/* ====================================================== */
/* MODAIS APPLE GLASS                                     */
/* ====================================================== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-glass-container {
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(36px);
  -webkit-backdrop-filter: blur(36px);
  width: 100%;
  max-width: 560px;
  border-radius: 26px;
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 25px 60px rgba(15, 23, 42, 0.2);
  overflow: hidden;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  animation: glassFadeUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.modal-glass-container.modal-large {
  max-width: 780px;
}

.modal-glass-container.modal-small {
  max-width: 440px;
}

.modal-header {
  padding: 22px 28px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.modal-title-wrapper {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.modal-tag {
  font-size: 0.72rem;
  font-weight: 800;
  color: #0071e3;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

.modal-title {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.4px;
}

.modal-subtitle {
  font-size: 0.85rem;
  color: #64748b;
  margin: 2px 0 0 0;
}

.close-btn {
  background: rgba(241, 245, 249, 0.8);
  border: 1px solid rgba(226, 232, 240, 0.8);
  border-radius: 10px;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.close-btn:hover {
  background: #fee2e2;
  color: #ef4444;
  border-color: #fca5a5;
}

.modal-tabs-bar {
  display: flex;
  gap: 10px;
  padding: 12px 28px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.7);
  background: rgba(248, 250, 252, 0.65);
}

.tab-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 9999px;
  border: 1.5px solid transparent;
  background: transparent;
  font-size: 0.86rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-pill:hover {
  color: #0f172a;
  background: rgba(255, 255, 255, 0.7);
}

.tab-pill.active {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #0071e3;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.tab-badge {
  background: rgba(226, 232, 240, 0.9);
  color: #475569;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 9999px;
}

.tab-pill.active .tab-badge {
  background: #0071e3;
  color: #ffffff;
}

.modal-body-scrollable {
  padding: 24px 28px;
  overflow-y: auto;
  flex: 1;
  max-height: calc(85vh - 180px);
}

.modal-body {
  padding: 24px 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.models-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(290px, 100%), 1fr));
  gap: 16px;
}

.model-card-item {
  background: rgba(255, 255, 255, 0.88);
  border: 1.5px solid rgba(226, 232, 240, 0.95);
  border-radius: 18px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.03);
}

.model-card-item:hover {
  border-color: #0071e3;
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(0, 113, 227, 0.12);
}

.model-card-item.preset {
  background: rgba(248, 250, 252, 0.85);
  border-color: rgba(226, 232, 240, 0.9);
}

.model-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.model-shape-badge {
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 0.74rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.shape-0 {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.shape-1 {
  background: #f5f3ff;
  color: #6d28d9;
  border: 1px solid #ddd6fe;
}

.shape-2 {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

.preset-tag {
  font-size: 0.7rem;
  font-weight: 700;
  color: #8b5cf6;
  background: #f3e8ff;
  padding: 3px 8px;
  border-radius: 6px;
}

.btn-delete-model {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 1.05rem;
  padding: 4px 6px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.btn-delete-model:hover {
  background: #fee2e2;
  transform: scale(1.1);
}

.model-name {
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}

.model-subname {
  font-size: 0.8rem;
  color: #64748b;
  margin: 0;
}

.model-desc-preset {
  font-size: 0.82rem;
  color: #64748b;
  line-height: 1.45;
  margin: 0;
}

.model-params-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.param-tag {
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.8);
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 0.76rem;
  font-weight: 600;
  color: #334155;
}

.param-tag.param-tea {
  background: #f5f3ff;
  border-color: #ddd6fe;
  color: #7c3aed;
}

.param-tag.param-adhd {
  background: #fffbeb;
  border-color: #fde68a;
  color: #d97706;
}

.model-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid rgba(241, 245, 249, 0.9);
  gap: 10px;
}

.model-author-meta {
  display: flex;
  flex-direction: column;
}

.author-label {
  font-size: 0.68rem;
  color: #94a3b8;
  font-weight: 600;
}

.author-name {
  font-size: 0.8rem;
  font-weight: 700;
  color: #475569;
}

.btn-apply-model {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: linear-gradient(135deg, #0071e3 0%, #0056b3 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(0, 113, 227, 0.25);
}

.btn-apply-model:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 113, 227, 0.35);
}

.btn-apply-model.preset-btn {
  margin-left: auto;
}

.empty-model-state {
  text-align: center;
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.empty-icon {
  font-size: 2.8rem;
  margin-bottom: 4px;
}

.empty-model-state h4 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
}

.empty-model-state p {
  margin: 0;
  font-size: 0.88rem;
  color: #64748b;
  max-width: 440px;
}

.empty-model-state .empty-sub {
  font-size: 0.82rem;
  color: #94a3b8;
  margin-top: 8px;
}

.model-preview-box {
  background: rgba(248, 250, 252, 0.9);
  border: 1.5px solid rgba(226, 232, 240, 0.9);
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.preview-title {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 800;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.preview-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.item-label {
  font-size: 0.74rem;
  color: #64748b;
  font-weight: 600;
}

.item-value {
  font-size: 0.9rem;
  color: #0f172a;
  font-weight: 700;
}

.modal-footer {
  padding: 18px 28px;
  border-top: 1px solid rgba(226, 232, 240, 0.8);
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
}

.btn-save-confirm {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.3);
  transition: all 0.2s ease;
}

.btn-save-confirm:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4);
}

.btn-save-confirm:disabled {
  background: #94a3b8;
  box-shadow: none;
  cursor: not-allowed;
}

.delete-overlay {
  background: rgba(15, 23, 42, 0.6);
}

.delete-header {
  border-bottom-color: rgba(254, 202, 202, 0.8);
}

.delete-tag {
  color: #dc2626;
}

.delete-warning-text {
  font-size: 0.84rem;
  color: #dc2626;
  margin-top: 6px;
  font-weight: 600;
}

.btn-confirm-delete {
  padding: 10px 20px;
  background: #dc2626;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-confirm-delete:hover {
  background: #b91c1c;
  transform: translateY(-1px);
}

/* ====================================================== */
/* TOAST FLUTUANTE GLOBAL                                 */
/* ====================================================== */
.floating-toast {
  position: fixed;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 999999;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 22px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(28px) saturate(190%);
  -webkit-backdrop-filter: blur(28px) saturate(190%);
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.16), 0 4px 12px rgba(15, 23, 42, 0.05);
  max-width: 90vw;
  width: min(440px, calc(100vw - 24px));
  min-width: 0;
}

.floating-toast.success {
  border: 1.5px solid #10b981;
}

.floating-toast.error {
  border: 1.5px solid #ef4444;
}

.floating-toast.info {
  border: 1.5px solid #0071e3;
}

.toast-icon-circle {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  font-weight: 900;
  color: #ffffff;
  flex-shrink: 0;
}

.floating-toast.success .toast-icon-circle {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.35);
}

.floating-toast.error .toast-icon-circle {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.35);
}

.floating-toast.info .toast-icon-circle {
  background: linear-gradient(135deg, #0071e3 0%, #0056b3 100%);
  box-shadow: 0 4px 12px rgba(0, 113, 227, 0.35);
}

.toast-text-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.toast-title {
  font-size: 0.95rem;
  font-weight: 800;
  color: #0f172a;
}

.toast-message {
  font-size: 0.86rem;
  font-weight: 600;
  color: #475569;
}

.toast-close-btn {
  background: transparent;
  border: none;
  font-size: 1.4rem;
  color: #94a3b8;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
  transition: all 0.2s ease;
}

.toast-close-btn:hover {
  color: #0f172a;
  transform: scale(1.1);
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast-slide-enter-from {
  opacity: 0;
  transform: translate(-50%, -40px) scale(0.95);
}

.toast-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px) scale(0.95);
}

/* ALERTA INTERNO NO MODAL */
.modal-alert-box {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 14px;
  animation: glassFadeUp 0.25s ease both;
}

.modal-alert-box.error {
  background: #fef2f2;
  border: 1.5px solid #fecaca;
  color: #991b1b;
}

.modal-alert-icon-wrap {
  font-size: 1.25rem;
  flex-shrink: 0;
  line-height: 1.2;
}

.modal-alert-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.modal-alert-title {
  font-size: 0.88rem;
  font-weight: 800;
  color: #991b1b;
}

.modal-alert-desc {
  font-size: 0.8rem;
  color: #b91c1c;
  margin: 0;
  line-height: 1.35;
}

.modal-alert-close {
  background: transparent;
  border: none;
  font-size: 1.2rem;
  color: #f87171;
  cursor: pointer;
  padding: 0 2px;
  line-height: 1;
}

.modal-alert-close:hover {
  color: #991b1b;
}
</style>
