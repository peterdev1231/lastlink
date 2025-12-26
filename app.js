const screens = {
  landing: document.getElementById("screen-landing"),
  quiz: document.getElementById("screen-quiz"),
  result: document.getElementById("screen-result"),
  vsl: document.getElementById("screen-vsl"),
};

const startButton = document.getElementById("start-btn");
const questionCard = document.getElementById("question-card");
const questionKicker = document.getElementById("question-kicker");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options");
const progressBar = document.getElementById("progress-bar");
const progressCurrent = document.getElementById("progress-current");
const progressTotal = document.getElementById("progress-total");

const loadingOverlay = document.getElementById("loading-overlay");
const loadingTitle = document.getElementById("loading-title");
const loadingSpinner = document.getElementById("loading-spinner");
const loadingIcon = document.getElementById("loading-icon");
const loadingChecks = document.getElementById("loading-checks");
const loadingBar = document.getElementById("loading-bar");
const loadingBarFill = document.getElementById("loading-bar-fill");
const loadingMeta = document.getElementById("loading-meta");

const scoreValue = document.getElementById("score-value");
const vslButton = document.getElementById("vsl-btn");
const vslPlayer = document.getElementById("vsl-player");

const VSL_PLAYER_ID = "vid-694e1202f757812677c59848";
const VSL_SCRIPT_SRC =
  "https://scripts.converteai.net/9da6502c-2ff7-43c7-a09a-c40c67b8d9b9/players/694e1202f757812677c59848/v4/player.js";
let vslLoaded = false;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const EXIT_MS = prefersReducedMotion ? 0 : 220;
const ENTER_MS = prefersReducedMotion ? 0 : 260;
const SELECT_DELAY = 300;

const questions = [
  {
    text: "Para iniciarmos a verificação de elegibilidade legal, selecione a sua faixa etária:",
    options: [
      { label: "Entre 18 e 24 anos" },
      { label: "Entre 25 e 30 anos" },
      { label: "Acima de 30 anos" },
      { label: "Prefiro não informar" },
    ],
  },
  {
    text: "Qual destes cenários melhor descreve a sua rotina diária ou local de residência?",
    options: [
      { label: "Moro/Trabalho em área com altos índices de criminalidade." },
      { label: "Transporto valores ou documentos sensíveis com frequência." },
      { label: "Vivo em área rural ou afastada de postos policiais." },
      { label: "Sou atirador desportivo (CAC) ou colecionador." },
      { label: "Cidadão comum preocupado com a segurança da família." },
    ],
  },
  {
    text: "O Artigo 4º da Lei 10.826 exige idoneidade moral. Como está a sua situação hoje?",
    options: [
      { label: "Nome limpo. Nunca respondi a inquérito policial ou processo criminal." },
      { label: "Tenho apenas restrições financeiras (SPC/Serasa)." },
      { label: "Já respondi a inquérito, mas fui absolvido ou arquivado." },
      { label: "Atualmente respondo a processo ou já fui condenado." },
    ],
  },
  {
    text:
      "Se o seu perfil for aprovado nesta pré-análise, você estaria disposto a passar por um teste de capacidade técnica (tiro) e aptidão psicológica?",
    options: [
      { label: "Sim, farei o que for necessário." },
      { label: "Talvez, se não for muito caro." },
      {
        label: "Não, procuro uma maneira de comprar sem testes.",
        note: "Flag de lead ruim",
        flag: "lead-ruim",
      },
    ],
  },
  {
    text: "Além da sua própria vida, quem mais estaria sob a proteção desta arma na sua residência?",
    options: [
      { label: "Apenas eu." },
      { label: "Eu e meu cônjuge." },
      { label: "Cônjuge e filhos (menores de idade)." },
      { label: "Pais idosos ou outros familiares." },
    ],
  },
  {
    text:
      "Você sabia que, hoje no Brasil, mesmo cumprindo todos os requisitos da lei, um Delegado pode negar seu pedido apenas alegando que 'não concordou' com seus motivos?",
    options: [
      { label: "Sim, é isso que eu mais temo." },
      { label: "Não sabia disso. Achei que bastava ter nome limpo." },
      { label: "Já tive um pedido negado por isso." },
    ],
  },
  {
    text:
      "Se o sistema oficial negar o seu direito legítimo de defesa por uma questão burocrática, qual seria sua reação?",
    options: [
      { label: "Aceitaria a decisão e continuaria desarmado." },
      { label: "Ficaria frustrado, mas não saberia o que fazer." },
      { label:
          "Buscaria qualquer meio legal e inteligente para reverter a decisão e proteger minha família.",
      },
    ],
  },
  {
    text:
      "O algoritmo detectou um padrão de Alta Compatibilidade nas suas respostas. Estamos gerando seu relatório. Você está pronto para ver a verdade sobre suas chances, mesmo que ela contrarie o que dizem na TV?",
    options: [
      { label: "SIM, mostre meu resultado e o status do meu perfil." },
    ],
  },
];

const loadingSteps = [
  {
    time: 0,
    text: "Conectando ao Banco de Dados...",
    spinner: true,
    icon: false,
    checks: false,
    bar: false,
    meta: "Conectando à base estatística...",
  },
  {
    time: 6000,
    text: "Verificando Requisitos da Lei 10.826...",
    spinner: false,
    icon: true,
    checks: true,
    bar: false,
    meta: "Analisando 43 variáveis...",
  },
  {
    time: 12000,
    text: "Calculando Pontuação de Perfil...",
    spinner: false,
    icon: false,
    checks: false,
    bar: true,
    meta: "Gerando Código de Perfil...",
  },
  {
    time: 16500,
    text: "ALERTA: Padrão Identificado.",
    spinner: false,
    icon: false,
    checks: false,
    bar: false,
    alert: true,
    meta: "Código de Perfil gerado.",
  },
];

const LOADING_TOTAL = 18000;
const RESULT_SCORE = 78;

const state = {
  currentIndex: 0,
  answers: [],
  isTransitioning: false,
};

function showScreen(name) {
  Object.entries(screens).forEach(([key, section]) => {
    if (key === name) {
      section.classList.add("is-active");
      section.setAttribute("aria-hidden", "false");
    } else {
      section.classList.remove("is-active");
      section.setAttribute("aria-hidden", "true");
    }
  });
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
}

function updateProgress(forcePercent) {
  const percent =
    typeof forcePercent === "number"
      ? forcePercent
      : Math.min((state.currentIndex / questions.length) * 100, 100);
  progressBar.style.width = `${percent}%`;
  progressBar.setAttribute("aria-valuenow", `${Math.round(percent)}`);
  const currentDisplay = Math.min(state.currentIndex + 1, questions.length);
  progressCurrent.textContent = `${currentDisplay}`;
  progressTotal.textContent = `${questions.length}`;
}

function renderQuestion(index) {
  const question = questions[index];
  questionKicker.textContent = `PERGUNTA ${index + 1}`;
  questionText.textContent = question.text;

  optionsContainer.innerHTML = "";

  question.options.forEach((option, optionIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-card";
    button.dataset.index = `${optionIndex}`;

    const letter = document.createElement("span");
    letter.className = "option-letter";
    letter.textContent = String.fromCharCode(65 + optionIndex);

    const textWrap = document.createElement("span");
    textWrap.className = "option-text";

    const label = document.createElement("span");
    label.textContent = option.label;

    textWrap.appendChild(label);

    if (option.note) {
      const note = document.createElement("span");
      note.className = "option-note";
      note.textContent = option.note;
      textWrap.appendChild(note);
    }

    button.appendChild(letter);
    button.appendChild(textWrap);
    optionsContainer.appendChild(button);
  });
}

function handleOptionSelect(optionIndex) {
  if (state.isTransitioning) {
    return;
  }

  state.isTransitioning = true;
  const buttons = optionsContainer.querySelectorAll(".option-card");
  buttons.forEach((button) => {
    button.disabled = true;
  });

  const selectedButton = optionsContainer.querySelector(
    `button[data-index="${optionIndex}"]`
  );

  if (selectedButton) {
    selectedButton.classList.add("is-selected");
  }

  state.answers[state.currentIndex] = questions[state.currentIndex].options[optionIndex];

  if (navigator.vibrate) {
    navigator.vibrate(50);
  }

  setTimeout(() => {
    questionCard.classList.add("is-exiting");

    setTimeout(() => {
      questionCard.classList.remove("is-exiting");
      state.currentIndex += 1;

      if (state.currentIndex >= questions.length) {
        completeQuiz();
        return;
      }

      renderQuestion(state.currentIndex);
      updateProgress();
      questionCard.classList.add("is-entering");

      setTimeout(() => {
        questionCard.classList.remove("is-entering");
        state.isTransitioning = false;
      }, ENTER_MS);
    }, EXIT_MS);
  }, SELECT_DELAY);
}

function startQuiz() {
  state.currentIndex = 0;
  state.answers = [];
  state.isTransitioning = false;
  showScreen("quiz");
  renderQuestion(0);
  updateProgress(0);
}

function completeQuiz() {
  updateProgress(100);
  startLoadingSequence();
}

function showLoading(visible) {
  if (visible) {
    loadingOverlay.classList.add("is-active");
    loadingOverlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
  } else {
    loadingOverlay.classList.remove("is-active");
    loadingOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
  }
}

function setLoadingStep(step) {
  loadingTitle.textContent = step.text;
  loadingTitle.classList.toggle("is-alert", Boolean(step.alert));

  loadingSpinner.classList.toggle("is-active", Boolean(step.spinner));
  loadingIcon.classList.toggle("is-active", Boolean(step.icon));
  loadingChecks.classList.toggle("is-active", Boolean(step.checks));
  loadingBar.classList.toggle("is-active", Boolean(step.bar));

  if (step.bar) {
    loadingBarFill.classList.remove("is-animating");
    requestAnimationFrame(() => {
      loadingBarFill.classList.add("is-animating");
    });
  }

  loadingMeta.textContent = step.meta || "";
}

function startLoadingSequence() {
  showLoading(true);

  setLoadingStep(loadingSteps[0]);
  loadingSteps.slice(1).forEach((step) => {
    setTimeout(() => setLoadingStep(step), step.time);
  });

  setTimeout(() => {
    showLoading(false);
    showScreen("result");
    setGauge(RESULT_SCORE);
    state.isTransitioning = false;
  }, LOADING_TOTAL);
}

function setGauge(value) {
  const meter = document.querySelector(".gauge__meter");
  const clamped = Math.max(0, Math.min(100, value));
  meter.style.strokeDashoffset = `${100 - clamped}`;
  scoreValue.textContent = `${clamped}%`;
}

function revealVsl() {
  showScreen("vsl");
  vslButton.disabled = true;

  if (!vslLoaded && vslPlayer) {
    vslPlayer.innerHTML = `<vturb-smartplayer id="${VSL_PLAYER_ID}" style="display:block;margin:0 auto;width:100%;"></vturb-smartplayer>`;
    const script = document.createElement("script");
    script.src = VSL_SCRIPT_SRC;
    script.async = true;
    document.head.appendChild(script);
    vslLoaded = true;
  }
}

startButton.addEventListener("click", startQuiz);

optionsContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button) {
    return;
  }
  const optionIndex = Number(button.dataset.index);
  handleOptionSelect(optionIndex);
});

vslButton.addEventListener("click", revealVsl);

renderQuestion(0);
updateProgress(0);
