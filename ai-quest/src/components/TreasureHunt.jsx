
import { useMemo, useState } from 'react';
import ShapeGrid from './ShapeGrid';


const boardData = [
  [2, 4, 5, 3, 1, 0],
  [3, 8, 7, 4, 2, 1],
  [4, 6, 12, 9, 3, 2],
  [2, 5, 10, 15, 6, 4],
  [1, 3, 6, 8, 20, 7],
  [0, 2, 4, 6, 9, 25],
];

const INITIAL_POSITION = { row: 0, col: 0 };
const TREASURE_POSITION = { row: 5, col: 5 };
const TREASURE_VALUE = boardData[TREASURE_POSITION.row][TREASURE_POSITION.col];
const BEAM_WIDTH = 3;

function isSamePosition(a, b) {
  return a.row === b.row && a.col === b.col;
}

function getCellValue(position) {
  return boardData[position.row][position.col];
}

function getNeighbors(position) {
  const directions = [
    { row: -1, col: 0, label: 'Arriba' },
    { row: 1, col: 0, label: 'Abajo' },
    { row: 0, col: -1, label: 'Izquierda' },
    { row: 0, col: 1, label: 'Derecha' },
  ];

  const neighbors = [];

  for (const dir of directions) {
    const newRow = position.row + dir.row;
    const newCol = position.col + dir.col;

    const isInsideBoard =
      newRow >= 0 &&
      newRow < boardData.length &&
      newCol >= 0 &&
      newCol < boardData[0].length;

    if (isInsideBoard) {
      neighbors.push({
        row: newRow,
        col: newCol,
        value: boardData[newRow][newCol],
        direction: dir.label,
      });
    }
  }

  return neighbors;
}

function createSeededRandom(seed = 1) {
  let state = seed;

  return function nextRandom() {
    state = (1664525 * state + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function getRandomItem(list, randomFn) {
  const index = Math.floor(randomFn() * list.length);
  return list[index];
}

function getUniquePositions(list) {
  const unique = [];

  for (const item of list) {
    if (!unique.some((pos) => isSamePosition(pos, item))) {
      unique.push(item);
    }
  }

  return unique;
}

function buildHillClimbingExplanation(startPosition) {
  const steps = [];
  let current = { ...startPosition };
  let stepNumber = 1;

  while (true) {
    const currentValue = getCellValue(current);
    const neighbors = getNeighbors(current);

    const betterNeighbors = neighbors.filter(
      (neighbor) => neighbor.value > currentValue
    );

    if (betterNeighbors.length === 0) {
      steps.push({
        stepNumber,
        algorithm: 'hill',
        current: { ...current, value: currentValue },
        neighbors,
        chosenNeighbor: null,
        accepted: false,
        resultType: 'stop',
        statusText:
          'El algoritmo se detuvo porque no encontró ningún vecino mejor.',
        technicalExplanation: `La casilla actual tiene valor ${currentValue}. Ninguno de los vecinos supera ese valor, por lo tanto Hill-climbing no puede seguir avanzando.`,
        humanExplanation:
          'El agente llegó a una zona donde, mirando solo a su alrededor, ya no encuentra una mejora inmediata. Por eso se detiene en un óptimo local.',
      });
      break;
    }

    const chosenNeighbor = betterNeighbors.reduce((best, candidate) =>
      candidate.value > best.value ? candidate : best
    );

    steps.push({
      stepNumber,
      algorithm: 'hill',
      current: { ...current, value: currentValue },
      neighbors,
      chosenNeighbor,
      accepted: true,
      resultType: 'move',
      statusText: `Se encontró una mejor opción y el agente avanzó hacia ${chosenNeighbor.direction}.`,
      technicalExplanation: `Desde la casilla actual con valor ${currentValue}, el algoritmo comparó todos los vecinos disponibles y eligió la casilla (${chosenNeighbor.row}, ${chosenNeighbor.col}) con valor ${chosenNeighbor.value}, porque es la mejor mejora local.`,
      humanExplanation:
        'El agente revisó las casillas vecinas y eligió la de mayor valor. Como Hill-climbing siempre toma la mejor mejora inmediata, avanzó hacia la casilla más conveniente.',
    });

    current = { row: chosenNeighbor.row, col: chosenNeighbor.col };
    stepNumber += 1;
  }

  return { steps };
}

function buildSingleAnnealingRun(startPosition, seed) {
  const steps = [];
  let current = { ...startPosition };
  let previousPosition = null;
  let temperature = 16;
  const coolingRate = 0.88;
  const minTemperature = 0.35;
  const maxSteps = 18;
  const random = createSeededRandom(seed);

  for (let stepNumber = 1; stepNumber <= maxSteps; stepNumber += 1) {
    const currentValue = getCellValue(current);
    const neighbors = getNeighbors(current);

    let candidatePool = [...neighbors];

    if (previousPosition && candidatePool.length > 1) {
      const withoutImmediateBacktrack = candidatePool.filter(
        (neighbor) => !isSamePosition(neighbor, previousPosition)
      );

      if (withoutImmediateBacktrack.length > 0) {
        candidatePool = withoutImmediateBacktrack;
      }
    }

    const candidate = getRandomItem(candidatePool, random);
    const delta = candidate.value - currentValue;

    let acceptanceProbability = 1;
    let randomValue = null;
    let accepted = false;

    if (delta >= 0) {
      accepted = true;
      acceptanceProbability = 1;
    } else {
      acceptanceProbability = Math.exp(delta / temperature);
      randomValue = random();
      accepted = randomValue < acceptanceProbability;
    }

    let statusText = '';
    let technicalExplanation = '';
    let humanExplanation = '';

    if (delta >= 0) {
      statusText =
        'El vecino elegido mejora la posición actual, así que se acepta el movimiento.';
      technicalExplanation = `La temperatura actual es ${temperature.toFixed(
        2
      )}. Se seleccionó el vecino (${candidate.row}, ${candidate.col}) con valor ${
        candidate.value
      }. Como mejora el valor actual de ${currentValue} a ${candidate.value}, el movimiento se acepta automáticamente.`;
      humanExplanation =
        'En este paso, el algoritmo encontró una casilla mejor y avanzó sin necesidad de arriesgarse.';
    } else if (accepted) {
      statusText =
        'Aunque el vecino era peor, el algoritmo aceptó el movimiento por probabilidad.';
      technicalExplanation = `La temperatura actual es ${temperature.toFixed(
        2
      )}. Se seleccionó el vecino (${candidate.row}, ${candidate.col}) con valor ${
        candidate.value
      }. Como empeora el valor actual de ${currentValue} a ${candidate.value}, se calcula una probabilidad de aceptación de ${acceptanceProbability.toFixed(
        4
      )}. El valor aleatorio obtenido fue ${randomValue.toFixed(
        4
      )}, por lo que el movimiento sí se aceptó.`;
      humanExplanation =
        'Aquí se ve la diferencia clave con Hill-climbing: el algoritmo aceptó temporalmente una opción peor para poder escapar de una trampa local y seguir explorando.';
    } else {
      statusText =
        'El vecino era peor y no fue aceptado, así que el agente permanece en su posición.';
      technicalExplanation = `La temperatura actual es ${temperature.toFixed(
        2
      )}. Se seleccionó el vecino (${candidate.row}, ${candidate.col}) con valor ${
        candidate.value
      }. Como empeora el valor actual de ${currentValue} a ${candidate.value}, se calcula una probabilidad de aceptación de ${acceptanceProbability.toFixed(
        4
      )}. El valor aleatorio obtenido fue ${randomValue.toFixed(
        4
      )}, por lo que el movimiento fue rechazado.`;
      humanExplanation =
        'El algoritmo consideró una opción peor, pero esta vez no la aceptó. En simulated annealing no todos los movimientos peores se aprueban: depende de la probabilidad y de la temperatura.';
    }

    steps.push({
      stepNumber,
      algorithm: 'annealing',
      current: { ...current, value: currentValue },
      neighbors,
      chosenNeighbor: candidate,
      accepted,
      resultType: 'move',
      statusText,
      technicalExplanation,
      humanExplanation,
      temperature,
      delta,
      acceptanceProbability,
      randomValue,
    });

    if (accepted) {
      previousPosition = { ...current };
      current = { row: candidate.row, col: candidate.col };
    }

    if (isSamePosition(current, TREASURE_POSITION)) {
      steps.push({
        stepNumber: stepNumber + 1,
        algorithm: 'annealing',
        current: { ...current, value: getCellValue(current) },
        neighbors: getNeighbors(current),
        chosenNeighbor: null,
        accepted: false,
        resultType: 'stop',
        statusText: 'El agente encontró el tesoro real del mapa.',
        technicalExplanation:
          'La búsqueda alcanzó la casilla de mayor valor del tablero, por lo que la simulación se detiene.',
        humanExplanation:
          'Gracias a su capacidad de aceptar a veces movimientos peores, simulated annealing logró escapar de trampas locales y finalmente encontró el tesoro real.',
        temperature,
      });

      return { steps, reachedTreasure: true };
    }

    temperature *= coolingRate;

    if (temperature < minTemperature) {
      steps.push({
        stepNumber: stepNumber + 1,
        algorithm: 'annealing',
        current: { ...current, value: getCellValue(current) },
        neighbors: getNeighbors(current),
        chosenNeighbor: null,
        accepted: false,
        resultType: 'stop',
        statusText:
          'La temperatura bajó demasiado y la exploración se detuvo.',
        technicalExplanation:
          'La temperatura ya es muy baja, así que el algoritmo pierde capacidad para aceptar movimientos peores y la búsqueda termina.',
        humanExplanation:
          'Cuando la temperatura baja mucho, simulated annealing se vuelve más conservador y deja de explorar con tanta libertad.',
        temperature,
      });

      return { steps, reachedTreasure: false };
    }
  }

  return { steps, reachedTreasure: false };
}

function buildSimulatedAnnealingExplanation(startPosition) {
  let bestRun = null;

  for (let seed = 1; seed <= 120; seed += 1) {
    const run = buildSingleAnnealingRun(startPosition, seed);

    if (run.reachedTreasure) {
      return run;
    }

    if (!bestRun || run.steps.length < bestRun.steps.length) {
      bestRun = run;
    }
  }

  return bestRun;
}

function buildLocalBeamSearchExplanation(startPosition) {
  const steps = [];
  let states = [
    { row: startPosition.row, col: startPosition.col },
    { row: 0, col: 1 },
    { row: 1, col: 0 },
  ];
  let stepNumber = 1;
  const maxSteps = 8;

  for (let i = 0; i < maxSteps; i += 1) {
    const currentStates = getUniquePositions(states).map((state) => ({
      ...state,
      value: getCellValue(state),
    }));

    const allCandidates = [];

    for (const state of currentStates) {
      const neighbors = getNeighbors(state);

      for (const neighbor of neighbors) {
        allCandidates.push({
          row: neighbor.row,
          col: neighbor.col,
          value: neighbor.value,
          source: `(${state.row}, ${state.col})`,
        });
      }
    }

    const uniqueCandidates = getUniquePositions(allCandidates).map((pos) => ({
      ...pos,
      value: getCellValue(pos),
      source:
        allCandidates.find((c) => isSamePosition(c, pos))?.source || 'desconocido',
    }));

    const sortedCandidates = [...uniqueCandidates].sort((a, b) => b.value - a.value);
    const selectedStates = sortedCandidates.slice(0, BEAM_WIDTH);

    const reachedTreasure = selectedStates.some((state) =>
      isSamePosition(state, TREASURE_POSITION)
    );

    const sameAsCurrent =
      selectedStates.length === currentStates.length &&
      selectedStates.every((state) =>
        currentStates.some((current) => isSamePosition(current, state))
      );

    const selectionExplanation = selectedStates
      .map(
        (state, index) =>
          `Top ${index + 1}: (${state.row}, ${state.col}) = ${state.value}`
      )
      .join(' | ');

    steps.push({
      stepNumber,
      algorithm: 'beam',
      beamStates: currentStates,
      candidateStates: sortedCandidates,
      selectedStates,
      resultType: reachedTreasure
        ? 'stop'
        : sameAsCurrent
        ? 'stabilized'
        : 'move',
      statusText: reachedTreasure
        ? 'Uno de los exploradores alcanzó el tesoro real.'
        : sameAsCurrent
        ? 'Los mejores estados conservados son los mismos que en la iteración actual. La búsqueda se estabilizó.'
        : `Se generaron todos los sucesores posibles y se conservaron los ${BEAM_WIDTH} mejores.`,
      technicalExplanation: reachedTreasure
        ? `Después de generar y ordenar los sucesores, uno de los ${BEAM_WIDTH} mejores estados coincide con la casilla del tesoro. ${selectionExplanation}.`
        : sameAsCurrent
        ? `Se generaron todos los sucesores posibles, se eliminaron repetidos y se ordenaron por valor. Sin embargo, los ${BEAM_WIDTH} mejores estados siguen siendo los mismos que ya estaban activos. Por eso no hay avance real en la búsqueda. ${selectionExplanation}.`
        : `En este paso, Local Beam Search tomó los ${currentStates.length} estados actuales, generó todos sus vecinos, eliminó repetidos y luego ordenó los candidatos por valor. Después conservó los ${BEAM_WIDTH} mejores estados para la siguiente iteración. ${selectionExplanation}.`,
      humanExplanation: reachedTreasure
        ? 'A diferencia de Hill-climbing, aquí no dependemos de un solo explorador. Gracias a la exploración paralela, uno de los caminos encontró el tesoro.'
        : sameAsCurrent
        ? 'Aunque el algoritmo volvió a calcular sucesores, terminó quedándose con los mismos mejores estados de antes. Eso significa que la búsqueda ya se estabilizó y no está descubriendo alternativas mejores.'
        : 'Aquí no se elige un solo movimiento. El algoritmo reúne todas las opciones de varios exploradores y conserva únicamente las más prometedoras.',
    });

    if (reachedTreasure) {
      return { steps, reachedTreasure: true };
    }

    if (sameAsCurrent) {
      return { steps, reachedTreasure: false };
    }

    states = selectedStates.map((state) => ({
      row: state.row,
      col: state.col,
    }));

    stepNumber += 1;
  }

  steps.push({
    stepNumber,
    algorithm: 'beam',
    beamStates: states.map((state) => ({
      ...state,
      value: getCellValue(state),
    })),
    candidateStates: [],
    selectedStates: states.map((state) => ({
      ...state,
      value: getCellValue(state),
    })),
    resultType: 'stop',
    statusText: 'La demostración terminó sin alcanzar el tesoro.',
    technicalExplanation:
      'Se alcanzó el límite de iteraciones configurado para la demo.',
    humanExplanation:
      'La búsqueda se detuvo para mantener la demostración breve y comprensible.',
  });

  return { steps, reachedTreasure: false };
}

export default function TreasureHunt({ onBack }) {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('hill');
  const [playerPosition, setPlayerPosition] = useState(INITIAL_POSITION);
  const [beamPositions, setBeamPositions] = useState([]);
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [statusText, setStatusText] = useState(
    'Selecciona un algoritmo y presiona "Iniciar" para comenzar la demostración.'
  );

  const currentStep = currentStepIndex >= 0 ? steps[currentStepIndex] : null;

  const reachedTreasure =
    selectedAlgorithm === 'beam'
      ? beamPositions.some((pos) => isSamePosition(pos, TREASURE_POSITION))
      : isSamePosition(playerPosition, TREASURE_POSITION);

  const visitedPositions = useMemo(() => {
    const visited = [{ ...INITIAL_POSITION }];

    if (steps.length === 0 || currentStepIndex < 0) {
      return visited;
    }

    if (selectedAlgorithm === 'beam') {
      const all = [];

      for (let i = 0; i <= currentStepIndex; i += 1) {
        const step = steps[i];
        if (step?.beamStates) {
          all.push(...step.beamStates.map((s) => ({ row: s.row, col: s.col })));
        }
        if (step?.selectedStates) {
          all.push(...step.selectedStates.map((s) => ({ row: s.row, col: s.col })));
        }
      }

      return getUniquePositions(all);
    }

    let simulatedPosition = { ...INITIAL_POSITION };

    for (let i = 0; i <= currentStepIndex; i += 1) {
      const step = steps[i];

      if (step?.chosenNeighbor && step.accepted) {
        simulatedPosition = {
          row: step.chosenNeighbor.row,
          col: step.chosenNeighbor.col,
        };
        visited.push({ ...simulatedPosition });
      }
    }

    return visited;
  }, [steps, currentStepIndex, selectedAlgorithm]);

  const currentNeighbors = currentStep?.neighbors || [];
  const chosenNeighbor = currentStep?.chosenNeighbor || null;
  const beamStates = currentStep?.beamStates || [];
  const beamSelectedStates = currentStep?.selectedStates || [];
  const beamCandidates = currentStep?.candidateStates || [];

  const handleStart = () => {
    setPlayerPosition(INITIAL_POSITION);
    setBeamPositions([]);
    setSteps([]);
    setCurrentStepIndex(-1);

    if (selectedAlgorithm === 'hill') {
      const result = buildHillClimbingExplanation(INITIAL_POSITION);
      setSteps(result.steps);
      setCurrentStepIndex(0);
      setStatusText(
        'Demostración de Hill-climbing iniciada. Observa los vecinos y la decisión local.'
      );
      return;
    }

    if (selectedAlgorithm === 'annealing') {
      const result = buildSimulatedAnnealingExplanation(INITIAL_POSITION);
      setSteps(result.steps);
      setCurrentStepIndex(0);
      setStatusText(
        'Demostración de Simulated Annealing iniciada. Observa cuándo acepta o rechaza movimientos peores.'
      );
      return;
    }

    if (selectedAlgorithm === 'beam') {
      const result = buildLocalBeamSearchExplanation(INITIAL_POSITION);
      setSteps(result.steps);
      setCurrentStepIndex(0);

      if (result.steps[0]?.beamStates) {
        setBeamPositions(
          result.steps[0].beamStates.map((s) => ({ row: s.row, col: s.col }))
        );
      }

      setStatusText(
        'Demostración de Local Beam Search iniciada. Observa cómo varios exploradores buscan al mismo tiempo.'
      );
    }
  };

  const handleNextStep = () => {
  if (steps.length === 0) {
    setStatusText('Primero presiona "Iniciar".');
    return;
  }

  if (currentStepIndex >= steps.length - 1) {
    setStatusText('La demostración ya terminó.');
    return;
  }

  const step = steps[currentStepIndex];

  if (!step) return;

  if (selectedAlgorithm === 'beam') {
    if (step.selectedStates?.length > 0) {
      setBeamPositions(
        step.selectedStates.map((s) => ({ row: s.row, col: s.col }))
      );
    } else if (step.beamStates?.length > 0) {
      setBeamPositions(
        step.beamStates.map((s) => ({ row: s.row, col: s.col }))
      );
    }
  } else {
    if (step.resultType === 'move' && step.chosenNeighbor && step.accepted) {
      setPlayerPosition({
        row: step.chosenNeighbor.row,
        col: step.chosenNeighbor.col,
      });
    }
  }

  const nextIndex = currentStepIndex + 1;
  setCurrentStepIndex(nextIndex);
  setStatusText(`Mostrando paso ${nextIndex + 1} de la explicación.`);
};

  const handleReset = () => {
    setPlayerPosition(INITIAL_POSITION);
    setBeamPositions([]);
    setSteps([]);
    setCurrentStepIndex(-1);
    setStatusText(
      'Juego reiniciado. Presiona "Iniciar" para volver a empezar.'
    );
  };

  const isVisited = (row, col) =>
    visitedPositions.some((pos) => isSamePosition(pos, { row, col }));

  const isNeighbor = (row, col) =>
    currentNeighbors.some((neighbor) => isSamePosition(neighbor, { row, col }));

  const isChosenNeighbor = (row, col) =>
    chosenNeighbor && isSamePosition(chosenNeighbor, { row, col });

  const isRejectedChoice = (row, col) =>
    chosenNeighbor &&
    isSamePosition(chosenNeighbor, { row, col }) &&
    currentStep?.accepted === false &&
    currentStep?.algorithm === 'annealing';

  const isBeamCurrent = (row, col) =>
    beamStates.some((state) => isSamePosition(state, { row, col }));

  const isBeamSelected = (row, col) =>
    beamSelectedStates.some((state) => isSamePosition(state, { row, col }));

  const isBeamCandidate = (row, col) =>
    beamCandidates.some((state) => isSamePosition(state, { row, col }));
     const legendItems =
  selectedAlgorithm === 'hill'
    ? [
        { className: 'legend-current', label: 'Posición actual' },
        { className: 'legend-neighbor', label: 'Vecinos evaluados' },
        { className: 'legend-choice', label: 'Movimiento aceptado' },
        { className: 'legend-visited', label: 'Casillas visitadas' },
        { className: 'legend-treasure', label: 'Tesoro real' },
      ]
    : selectedAlgorithm === 'annealing'
    ? [
        { className: 'legend-current', label: 'Posición actual' },
        { className: 'legend-neighbor', label: 'Vecinos evaluados' },
        { className: 'legend-choice', label: 'Movimiento aceptado' },
        { className: 'legend-rejected', label: 'Movimiento rechazado' },
        { className: 'legend-visited', label: 'Casillas visitadas' },
        { className: 'legend-treasure', label: 'Tesoro real' },
      ]
    : [
        { className: 'legend-beam-current', label: 'Exploradores actuales' },
        { className: 'legend-beam-candidate', label: 'Sucesores generados' },
        { className: 'legend-beam-selected', label: 'Mejores estados conservados' },
        { className: 'legend-visited', label: 'Casillas visitadas' },
        { className: 'legend-treasure', label: 'Tesoro real' },
      ];
  return (
  <div className="treasure-screen">
    <div className="treasure-background-layer">
      <ShapeGrid
        speed={0.5}
        squareSize={40}
        direction="diagonal"
        borderColor="#271E37"
        hoverFillColor="#222222"
        shape="square"
        hoverTrailAmount={0}
      />
    </div>

    <div className="treasure-content-layer">
      <div className="treasure-header">
        <button className="back-button" onClick={onBack}>
          ← Volver al menú
        </button>

        <h1>Treasure Hunt</h1>
        <p>Visualización didáctica de algoritmos de búsqueda local</p>
      </div>

      <div className="treasure-layout">
        <div className="board-panel">
         <div className="board-legend">
  {legendItems.map((item) => (
    <div className="legend-item" key={item.label}>
      <span className={`legend-color ${item.className}`}></span>
      <span>{item.label}</span>
    </div>
  ))}
</div>

          <div className="board">
            {boardData.map((row, rowIndex) =>
              row.map((cellValue, colIndex) => {
                const isPlayerHere =
                  selectedAlgorithm !== 'beam' &&
                  playerPosition.row === rowIndex &&
                  playerPosition.col === colIndex;

                const isTreasure =
                  rowIndex === TREASURE_POSITION.row &&
                  colIndex === TREASURE_POSITION.col;

                const cellClasses = [
                  'cell',
                  isVisited(rowIndex, colIndex) ? 'visited-cell' : '',
                  isNeighbor(rowIndex, colIndex) ? 'neighbor-cell' : '',
                  isChosenNeighbor(rowIndex, colIndex) &&
                  currentStep?.accepted !== false
                    ? 'chosen-cell'
                    : '',
                  isRejectedChoice(rowIndex, colIndex) ? 'rejected-cell' : '',
                  isBeamCurrent(rowIndex, colIndex) ? 'beam-current-cell' : '',
                  isBeamCandidate(rowIndex, colIndex)
                    ? 'beam-candidate-cell'
                    : '',
                  isBeamSelected(rowIndex, colIndex)
                    ? 'beam-selected-cell'
                    : '',
                  isTreasure ? 'treasure-cell' : '',
                  isPlayerHere ? 'player-cell' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                const beamCount = beamPositions.filter((pos) =>
                  isSamePosition(pos, { row: rowIndex, col: colIndex })
                ).length;

                return (
                  <div key={`${rowIndex}-${colIndex}`} className={cellClasses}>
                    <span className="cell-value">{cellValue}</span>
                    <span className="cell-coords">
                      ({rowIndex},{colIndex})
                    </span>

                    {isTreasure && <span className="treasure-token">💰</span>}
                    {selectedAlgorithm === 'beam' && beamCount > 0 && (
                      <span className="beam-token">{beamCount}</span>
                    )}
                    {isPlayerHere && <span className="player-token">🤖</span>}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="control-panel">
          <h2>Panel de control</h2>

          <div className="control-group">
            <label>Algoritmo</label>
            <select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
            >
              <option value="hill">Hill-climbing</option>
              <option value="annealing">Simulated annealing</option>
              <option value="beam">Local beam search</option>
            </select>
          </div>

          <div className="control-group info-card">
            <label>Objetivo del juego</label>
            <p>
              El agente debe encontrar el tesoro más valioso del mapa. En este
              tablero, el tesoro real está en la casilla ({TREASURE_POSITION.row},{' '}
              {TREASURE_POSITION.col}) y tiene un valor de {TREASURE_VALUE}.
            </p>
            <p>
              El reto consiste en observar si el algoritmo realmente logra
              llegar al tesoro o si se queda atrapado antes en un óptimo local.
            </p>
          </div>

          <div className="control-group info-card">
            <label>
              {selectedAlgorithm === 'hill'
                ? '¿Cómo funciona Hill-climbing?'
                : selectedAlgorithm === 'annealing'
                ? '¿Cómo funciona Simulated Annealing?'
                : '¿Cómo funciona Local Beam Search?'}
            </label>
            <p>
              {selectedAlgorithm === 'hill'
                ? 'El agente observa las casillas vecinas de su posición actual y elige la que tenga el mayor valor, pero solo si mejora la casilla actual. Si ningún vecino es mejor, el algoritmo se detiene.'
                : selectedAlgorithm === 'annealing'
                ? 'El agente elige un vecino. Si ese vecino es mejor, lo acepta. Si es peor, todavía puede aceptarlo con cierta probabilidad. Al principio explora más; luego, cuando baja la temperatura, se vuelve más conservador.'
                : `Local Beam Search no usa un solo explorador, sino ${BEAM_WIDTH}. En cada iteración genera todos los vecinos posibles de esos exploradores y luego conserva los ${BEAM_WIDTH} estados con mayor valor.`}
            </p>
          </div>

          <div className="control-group">
            <label>Estado general</label>
            <p>{statusText}</p>
          </div>

          <div className="control-group">
            <label>Paso actual</label>
            <p>
              {currentStep
                ? `Paso ${currentStep.stepNumber} de ${steps.length}`
                : 'Aún no se ha iniciado la simulación.'}
            </p>
          </div>

          {selectedAlgorithm !== 'beam' ? (
            <>
              <div className="control-group info-card">
                <label>Casilla actual</label>
                <p>
                  Posición: ({playerPosition.row}, {playerPosition.col})
                </p>
                <p>Valor actual: {getCellValue(playerPosition)}</p>
              </div>

              <div className="control-group info-card">
                <label>Vecinos evaluados</label>
                {currentNeighbors.length === 0 ? (
                  <p>Presiona "Iniciar" para ver los vecinos del paso actual.</p>
                ) : (
                  currentNeighbors.map((neighbor, index) => (
                    <p key={index}>
                      {neighbor.direction} → ({neighbor.row}, {neighbor.col}) ={' '}
                      {neighbor.value}
                    </p>
                  ))
                )}
              </div>

              <div className="control-group info-card">
                <label>Decisión del algoritmo</label>
                {!currentStep ? (
                  <p>Aún no hay decisión calculada.</p>
                ) : currentStep.chosenNeighbor ? (
                  <>
                    <p>
                      Vecino analizado: ({currentStep.chosenNeighbor.row},{' '}
                      {currentStep.chosenNeighbor.col})
                    </p>
                    <p>Valor del vecino: {currentStep.chosenNeighbor.value}</p>

                    {currentStep.algorithm === 'annealing' && (
                      <>
                        <p>Temperatura: {currentStep.temperature.toFixed(2)}</p>
                        <p>
                          Interpretación:{' '}
                          {currentStep.temperature >= 8
                            ? 'exploración alta'
                            : currentStep.temperature >= 3
                            ? 'exploración intermedia'
                            : 'exploración baja'}
                        </p>
                        <p>
                          Cambio de valor (Δ):{' '}
                          {currentStep.delta >= 0
                            ? `+${currentStep.delta}`
                            : currentStep.delta}
                        </p>
                        <p>
                          Probabilidad de aceptación:{' '}
                          {currentStep.acceptanceProbability.toFixed(4)}
                        </p>
                        {currentStep.randomValue !== null && (
                          <p>
                            Valor aleatorio usado:{' '}
                            {currentStep.randomValue.toFixed(4)}
                          </p>
                        )}
                        <p>
                          Resultado del intento:{' '}
                          {currentStep.accepted
                            ? 'Movimiento aceptado'
                            : 'Movimiento rechazado'}
                        </p>
                      </>
                    )}

                    <p>{currentStep.statusText}</p>
                  </>
                ) : (
                  <p>{currentStep.statusText}</p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="control-group info-card">
                <label>Exploradores actuales</label>
                {beamStates.length === 0 ? (
                  <p>Presiona "Iniciar" para comenzar.</p>
                ) : (
                  beamStates.map((state, index) => (
                    <p key={index}>
                      Explorador {index + 1}: ({state.row}, {state.col}) ={' '}
                      {state.value}
                    </p>
                  ))
                )}
              </div>

              <div className="control-group info-card">
                <label>Cómo se calcula este paso</label>
                <p>
                  1. Se toman los exploradores actuales.
                </p>
                <p>
                  2. Se generan todos los vecinos posibles de cada uno.
                </p>
                <p>
                  3. Se eliminan repetidos.
                </p>
                <p>
                  4. Se ordenan todos los candidatos por valor.
                </p>
                <p>
                  5. Se conservan solo los {BEAM_WIDTH} mejores.
                </p>
              </div>

              <div className="control-group info-card">
                <label>Sucesores generados</label>
                {beamCandidates.length === 0 ? (
                  <p>Aquí aparecerán todos los sucesores generados en el paso.</p>
                ) : (
                  beamCandidates.map((state, index) => (
                    <p key={index}>
                      ({state.row}, {state.col}) = {state.value}
                    </p>
                  ))
                )}
              </div>

              <div className="control-group info-card">
                <label>Estados conservados</label>
                {beamSelectedStates.length === 0 ? (
                  <p>
                    Aquí aparecerán los mejores estados conservados para el
                    siguiente paso.
                  </p>
                ) : (
                  beamSelectedStates.map((state, index) => (
                    <p key={index}>
                      Top {index + 1}: ({state.row}, {state.col}) = {state.value}
                    </p>
                  ))
                )}
              </div>
            </>
          )}

          <div className="control-group info-card">
            <label>Explicación técnica</label>
            <p>
              {currentStep
                ? currentStep.technicalExplanation
                : 'Aquí aparecerá la explicación técnica del paso actual.'}
            </p>
          </div>

          <div className="control-group info-card">
            <label>Explicación didáctica</label>
            <p>
              {currentStep
                ? currentStep.humanExplanation
                : 'Aquí aparecerá una explicación sencilla para exponer lo que el algoritmo está haciendo.'}
            </p>
          </div>

          <div className="control-group info-card highlight-card">
            <label>Conclusión del paso</label>
            <p>
              {selectedAlgorithm === 'hill'
                ? currentStep?.resultType === 'stop'
                  ? reachedTreasure
                    ? 'El agente logró llegar al tesoro real del mapa. En este caso, el óptimo local coincide con el óptimo global.'
                    : 'El algoritmo se detuvo antes de llegar al tesoro real. Esto muestra que Hill-climbing puede quedarse atrapado en un óptimo local.'
                  : 'Hill-climbing siempre elige la mejor mejora inmediata. Eso lo hace rápido, pero también puede impedirle alcanzar el tesoro real.'
                : selectedAlgorithm === 'annealing'
                ? reachedTreasure
                  ? 'Simulated Annealing logró llegar al tesoro real. Esto muestra su ventaja: a veces acepta empeorar temporalmente para luego encontrar una solución mejor.'
                  : 'Simulated Annealing explora de forma más flexible que Hill-climbing. No siempre mejora de inmediato, pero justamente esa libertad le permite escapar de trampas locales.'
               : reachedTreasure
? 'Local Beam Search logró encontrar el tesoro porque exploró varias rutas simultáneamente y conservó las mejores.'
: currentStep?.resultType === 'stabilized'
? 'Local Beam Search se estabilizó: tras generar sucesores y conservar los mejores, volvió a quedarse con los mismos estados. Eso significa que ya no estaba produciendo avance real.'
: 'Local Beam Search compara varias alternativas en paralelo, por eso suele tener más oportunidad de encontrar mejores caminos que Hill-climbing.'}
            </p>
          </div>

          <div className="control-buttons">
            <button onClick={handleStart}>Iniciar</button>
            <button onClick={handleNextStep}>Siguiente paso</button>
            <button onClick={handleReset}>Reiniciar</button>
          </div>
            </div>
        </div>
      </div>
    </div>
  );
}