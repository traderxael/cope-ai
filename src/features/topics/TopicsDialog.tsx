import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog } from '../../components/Dialog';
import { Icon, type IconName } from '../../components/Icon';
import { requestQuiz } from '../../lib/api';
import { curriculumCountryForRequest } from '../../lib/curriculum';
import { loadPersonality } from '../../lib/personality';
import {
  getGamificationState,
  saveGamificationState,
} from '../../lib/storage';
import {
  AREAS,
  TOPICS,
  topicsByArea,
  type Topic,
  type TopicChallenge,
  type TopicHotspot,
} from '../../lib/topics';
import { ModelViewer } from './ModelViewer';

type LessonStep = 'explore' | 'check' | 'apply';

interface TopicsDialogProps {
  open: boolean;
  onClose: () => void;
  onAskTutor?: (prompt: string) => void;
}

const HYBRID_AI_TIMEOUT_MS = 6000;

function subjectForTopic(topic: Topic): 'physics' | 'history' | 'economics' | 'computerScience' | 'general' {
  switch (topic.id) {
    case 'motores-reaccion':
    case 'fisica':
      return 'physics';
    case 'computacion':
    case 'inteligencia-artificial':
      return 'computerScience';
    case 'historia':
      return 'history';
    case 'economia':
      return 'economics';
    default:
      return 'general';
  }
}

/** Catálogo de temas con micro-lecciones interactivas (explorar → comprobar → aplicar). */
export function TopicsDialog({ open, onClose, onAskTutor }: TopicsDialogProps) {
  const [selected, setSelected] = useState<Topic | null>(null);
  const [step, setStep] = useState<LessonStep>('explore');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  const [challenge, setChallenge] = useState<TopicChallenge | null>(null);
  const [challengeSource, setChallengeSource] = useState<'ai' | 'local' | null>(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [fallbackIndex, setFallbackIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [usedFallbackNotice, setUsedFallbackNotice] = useState(false);
  const [savedCompletion, setSavedCompletion] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const cancelPendingRequest = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  useEffect(() => () => cancelPendingRequest(), [cancelPendingRequest]);

  const close = () => {
    cancelPendingRequest();
    setSelected(null);
    setStep('explore');
    setActiveHotspotId(null);
    setChallenge(null);
    setSelectedOption(null);
    setShowHint(false);
    setSavedCompletion(false);
    onClose();
  };

  const selectTopic = (topic: Topic) => {
    cancelPendingRequest();
    setSelected(topic);
    setStep('explore');
    setActiveHotspotId(topic.hotspots[0]?.id ?? null);
    setChallenge(null);
    setChallengeSource(null);
    setFallbackIndex(0);
    setSelectedOption(null);
    setShowHint(false);
    setUsedFallbackNotice(false);
    setSavedCompletion(false);
  };

  const loadLocalChallenge = useCallback((topic: Topic, index: number, isFallback = false) => {
    cancelPendingRequest();
    const list = topic.fallbackChallenges;
    const item = list[index % list.length];
    if (!item) return;
    setChallenge(item);
    setChallengeSource('local');
    setLoadingChallenge(false);
    setSelectedOption(null);
    setShowHint(false);
    setUsedFallbackNotice(isFallback);
    setFallbackIndex((prev) => (prev + 1) % list.length);
  }, [cancelPendingRequest]);

  const loadHybridChallenge = useCallback((topic: Topic) => {
    cancelPendingRequest();
    setLoadingChallenge(true);
    setSelectedOption(null);
    setShowHint(false);
    setUsedFallbackNotice(false);

    const controller = new AbortController();
    abortRef.current = controller;
    let settled = false;

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      controller.abort();
      loadLocalChallenge(topic, fallbackIndex, true);
    }, HYBRID_AI_TIMEOUT_MS);

    void requestQuiz(
      {
        subject: subjectForTopic(topic),
        level: 'secundaria',
        count: 5,
        difficulty: 'medium',
        examFormat: 'general',
        topic: topic.label,
        country: curriculumCountryForRequest(),
        language: loadPersonality().language,
      },
      controller.signal,
    )
      .then((response) => {
        if (settled) return;
        const first = response.questions[0];
        if (!first) {
          settled = true;
          loadLocalChallenge(topic, fallbackIndex, true);
          return;
        }
        settled = true;
        setChallenge({
          id: first.id,
          prompt: first.prompt,
          options: first.options,
          correctIndex: first.correctIndex,
          hint: 'Revisá los puntos clave del modelo antes de responder.',
          explanation: first.explanation,
        });
        setChallengeSource('ai');
        setLoadingChallenge(false);
      })
      .catch(() => {
        if (settled) return;
        settled = true;
        loadLocalChallenge(topic, fallbackIndex, true);
      })
      .finally(() => {
        window.clearTimeout(timer);
      });
  }, [cancelPendingRequest, fallbackIndex, loadLocalChallenge]);

  const goToCheck = () => {
    if (!selected) return;
    setStep('check');
    if (!challenge) {
      loadHybridChallenge(selected);
    }
  };

  const goToApply = async () => {
    if (!selected) return;
    setStep('apply');
    if (savedCompletion) return;
    const isCorrect =
      challenge !== null && selectedOption === challenge.correctIndex;
    try {
      const state = await getGamificationState();
      const prev = state.completedMicroLessons[selected.id];
      const nextScore = isCorrect ? 1 : 0;
      await saveGamificationState({
        ...state,
        completedMicroLessons: {
          ...state.completedMicroLessons,
          [selected.id]: {
            completedAt: Date.now(),
            bestScore: Math.max(prev?.bestScore ?? 0, nextScore),
            attempts: (prev?.attempts ?? 0) + 1,
          },
        },
        updatedAt: Date.now(),
      });
      setSavedCompletion(true);
    } catch {
      // No bloquear la navegación si IndexedDB falla en algún entorno.
    }
  };

  const handleSelectHotspot = (hotspot: TopicHotspot) => {
    setActiveHotspotId(hotspot.id);
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title={selected ? selected.label : 'Temas'}
      description={
        selected
          ? selected.source.label
          : 'Explorá conceptos de distintas áreas. Elegí uno para iniciar su micro-lección.'
      }
      className="progressDialog topicsDialog"
    >
      {selected ? (
        <div className="topicDetail">
          <div className="topicDetailTopBar">
            <button
              type="button"
              className="textButton"
              onClick={() => {
                cancelPendingRequest();
                setSelected(null);
              }}
            >
              <Icon name="chevronDown" size={15} />
              Volver
            </button>
            <nav className="topicStepper" aria-label="Pasos de la micro-lección">
              <button
                type="button"
                className={step === 'explore' ? 'topicStepBtn isActive' : 'topicStepBtn'}
                aria-current={step === 'explore' ? 'step' : undefined}
                onClick={() => setStep('explore')}
              >
                1. Explorar
              </button>
              <button
                type="button"
                className={step === 'check' ? 'topicStepBtn isActive' : 'topicStepBtn'}
                aria-current={step === 'check' ? 'step' : undefined}
                onClick={goToCheck}
              >
                2. Comprobar
              </button>
              <button
                type="button"
                className={step === 'apply' ? 'topicStepBtn isActive' : 'topicStepBtn'}
                aria-current={step === 'apply' ? 'step' : undefined}
                onClick={() => void goToApply()}
              >
                3. Aplicar
              </button>
            </nav>
          </div>

          {step === 'explore' ? (
            <>
              <ModelViewer
                src={selected.model}
                preview={selected.preview}
                label={`Modelo 3D interactivo de ${selected.label}`}
                hotspots={selected.hotspots}
                activeHotspotId={activeHotspotId}
                onSelectHotspot={handleSelectHotspot}
              />

              <div className="topicDetailHead">
                <span className="topicDetailIcon" aria-hidden="true">
                  <Icon name={selected.icon as IconName} size={26} />
                </span>
                <div>
                  <h3>{selected.label}</h3>
                  <p className="topicAreaLabel">{selected.area}</p>
                </div>
              </div>
              <section className="progressSection" aria-labelledby="topic-what">
                <h3 id="topic-what">Qué es</h3>
                <p className="topicText">{selected.what}</p>
              </section>
              <section className="progressSection" aria-labelledby="topic-how">
                <h3 id="topic-how">Cómo funciona</h3>
                <p className="topicText">{selected.how}</p>
              </section>
              <section className="progressSection" aria-labelledby="topic-example">
                <h3 id="topic-example">Un ejemplo</h3>
                <p className="topicText">{selected.example}</p>
              </section>
              <div className="topicStepActions">
                <a
                  className="topicSource"
                  href={selected.source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon name="info" size={15} />
                  Fuente: {selected.source.label}
                </a>
                <button
                  type="button"
                  className="button primary"
                  onClick={goToCheck}
                >
                  Ir a comprobar
                </button>
              </div>
            </>
          ) : null}

          {step === 'check' ? (
            <section className="topicChallengeCard" aria-labelledby="topic-check-heading">
              <div className="topicChallengeHead">
                <h3 id="topic-check-heading">Mini-reto</h3>
                {challengeSource ? (
                  <span className="topicChallengeTag">
                    {challengeSource === 'ai' ? 'Generado con IA' : 'Reto rápido local'}
                  </span>
                ) : null}
              </div>

              {loadingChallenge ? (
                <div className="topicChallengeLoading" role="status">
                  <span className="spinner" aria-hidden="true" />
                  <span>Preparando un reto con IA…</span>
                  <button
                    type="button"
                    className="textButton"
                    onClick={() => loadLocalChallenge(selected, fallbackIndex, false)}
                  >
                    Usar reto rápido
                  </button>
                </div>
              ) : challenge ? (
                <>
                  {usedFallbackNotice ? (
                    <p className="fieldHint">
                      La IA no respondió a tiempo; cargamos un reto rápido local.
                    </p>
                  ) : null}
                  <p className="topicChallengePrompt">{challenge.prompt}</p>
                  <div className="topicChallengeOptions">
                    {challenge.options.map((option, index) => {
                      const answered = selectedOption !== null;
                      const isPicked = selectedOption === index;
                      const isCorrect = index === challenge.correctIndex;
                      let stateClass = '';
                      if (answered) {
                        if (isCorrect) stateClass = ' isCorrect';
                        else if (isPicked) stateClass = ' isWrong';
                      }
                      return (
                        <button
                          key={`${challenge.id}-${index}`}
                          type="button"
                          className={`topicChallengeOption${stateClass}`}
                          disabled={answered}
                          onClick={() => setSelectedOption(index)}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption === null ? (
                    <div className="topicChallengeHintRow">
                      <button
                        type="button"
                        className="textButton"
                        onClick={() => setShowHint((prev) => !prev)}
                      >
                        {showHint ? 'Ocultar pista' : 'Ver pista'}
                      </button>
                      {showHint ? <p className="fieldHint">{challenge.hint}</p> : null}
                    </div>
                  ) : (
                    <p className="topicChallengeFeedback" role="status">
                      <strong>
                        {selectedOption === challenge.correctIndex
                          ? '¡Correcto!'
                          : 'No exactamente.'}
                      </strong>{' '}
                      {challenge.explanation}
                    </p>
                  )}

                  <div className="topicStepActions">
                    <button
                      type="button"
                      className="textButton"
                      onClick={() => loadLocalChallenge(selected, fallbackIndex, false)}
                    >
                      Otro reto rápido
                    </button>
                    <button
                      type="button"
                      className="button primary"
                      onClick={() => void goToApply()}
                    >
                      Continuar a aplicar
                    </button>
                  </div>
                </>
              ) : null}
            </section>
          ) : null}

          {step === 'apply' ? (
            <section className="topicApplyCard" aria-labelledby="topic-apply-heading">
              <h3 id="topic-apply-heading">¡Micro-lección completada!</h3>
              <p className="topicText">
                {savedCompletion
                  ? 'Guardamos tu progreso en este dispositivo (+40 XP).'
                  : 'Ya podés llevar este tema al tutor para resolver dudas o practicar más.'}
              </p>
              <p className="topicApplyPrompt">
                <strong>Pregunta sugerida:</strong> “{selected.suggestedPrompt}”
              </p>
              <div className="topicStepActions">
                <button
                  type="button"
                  className="textButton"
                  onClick={() => setStep('explore')}
                >
                  Repasar tema
                </button>
                {onAskTutor ? (
                  <button
                    type="button"
                    className="button primary"
                    onClick={() => {
                      const prompt = selected.suggestedPrompt;
                      close();
                      onAskTutor(prompt);
                    }}
                  >
                    Profundizar con Cope
                  </button>
                ) : null}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <div className="topicCatalog">
          {AREAS.map((area) => (
            <section key={area.id} className="progressSection" aria-labelledby={`topic-area-${area.id}`}>
              <h3 id={`topic-area-${area.id}`}>{area.label}</h3>
              <p className="topicAreaDesc">{area.description}</p>
              <ul className="topicList">
                {topicsByArea(area.id).map((topic) => (
                  <li key={topic.id}>
                    <button
                      type="button"
                      className="topicButton"
                      onClick={() => selectTopic(topic)}
                    >
                      <span className="topicButtonIcon" aria-hidden="true">
                        <Icon name={topic.icon as IconName} size={18} />
                      </span>
                      <span>{topic.label}</span>
                      <Icon name="chevronDown" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="topicNote">
            {TOPICS.length} temas con fuentes verificables y micro-lecciones interactivas.
          </p>
        </div>
      )}
    </Dialog>
  );
}
