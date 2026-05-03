import { useMemo, useState } from 'react';
import ShapeGrid from './ShapeGrid';

const treeData = {
  id: 'A',
  type: 'MAX',
  children: [
    {
      id: 'B',
      type: 'MIN',
      children: [
        { id: 'D', type: 'LEAF', value: 3 },
        { id: 'E', type: 'LEAF', value: 5 },
      ],
    },
    {
      id: 'C',
      type: 'MIN',
      children: [
        { id: 'F', type: 'LEAF', value: 2 },
        { id: 'G', type: 'LEAF', value: 9 },
      ],
    },
  ],
};

const minimaxSteps = [
  {
    stepNumber: 1,
    activeNodeId: 'D',
    activeNodeType: 'LEAF',
    evaluatedNodeIds: ['D'],
    computedValues: { D: 3 },
    comparedValues: [3],
    chosenValue: 3,
    ruleApplied: 'Las hojas no comparan hijos; toman su valor directo.',
    explanationTitle: 'Evaluación de hoja',
    technicalExplanation:
      'El nodo D es una hoja terminal. Por eso su valor minimax es directamente 3.',
    humanExplanation:
      'Como D ya es un resultado final, aquí no decide ni MAX ni MIN. El valor simplemente se toma tal como está.',
  },
  {
    stepNumber: 2,
    activeNodeId: 'E',
    activeNodeType: 'LEAF',
    evaluatedNodeIds: ['D', 'E'],
    computedValues: { D: 3, E: 5 },
    comparedValues: [5],
    chosenValue: 5,
    ruleApplied: 'Las hojas no comparan hijos; toman su valor directo.',
    explanationTitle: 'Evaluación de hoja',
    technicalExplanation:
      'El nodo E es una hoja terminal. Por eso su valor minimax es directamente 5.',
    humanExplanation:
      'E también es un resultado final. Su valor queda fijado en 5.',
  },
  {
    stepNumber: 3,
    activeNodeId: 'B',
    activeNodeType: 'MIN',
    evaluatedNodeIds: ['D', 'E', 'B'],
    computedValues: { D: 3, E: 5, B: 3 },
    comparedValues: [3, 5],
    chosenValue: 3,
    ruleApplied: 'En un nodo MIN siempre se escoge el menor valor entre sus hijos.',
    explanationTitle: 'Cálculo en nodo MIN',
    technicalExplanation:
      'El nodo B pertenece a MIN. Sus hijos tienen valores 3 y 5, así que MIN escoge el menor: 3.',
    humanExplanation:
      'Aquí decide MIN, es decir, el rival. Como quiere perjudicar a MAX, entre 3 y 5 elige 3.',
  },
  {
    stepNumber: 4,
    activeNodeId: 'F',
    activeNodeType: 'LEAF',
    evaluatedNodeIds: ['D', 'E', 'B', 'F'],
    computedValues: { D: 3, E: 5, B: 3, F: 2 },
    comparedValues: [2],
    chosenValue: 2,
    ruleApplied: 'Las hojas no comparan hijos; toman su valor directo.',
    explanationTitle: 'Evaluación de hoja',
    technicalExplanation:
      'El nodo F es una hoja terminal. Por eso su valor minimax es directamente 2.',
    humanExplanation:
      'F es otro resultado final, así que su valor es 2.',
  },
  {
    stepNumber: 5,
    activeNodeId: 'G',
    activeNodeType: 'LEAF',
    evaluatedNodeIds: ['D', 'E', 'B', 'F', 'G'],
    computedValues: { D: 3, E: 5, B: 3, F: 2, G: 9 },
    comparedValues: [9],
    chosenValue: 9,
    ruleApplied: 'Las hojas no comparan hijos; toman su valor directo.',
    explanationTitle: 'Evaluación de hoja',
    technicalExplanation:
      'El nodo G es una hoja terminal. Por eso su valor minimax es directamente 9.',
    humanExplanation:
      'G también es una hoja, así que toma directamente el valor 9.',
  },
  {
    stepNumber: 6,
    activeNodeId: 'C',
    activeNodeType: 'MIN',
    evaluatedNodeIds: ['D', 'E', 'B', 'F', 'G', 'C'],
    computedValues: { D: 3, E: 5, B: 3, F: 2, G: 9, C: 2 },
    comparedValues: [2, 9],
    chosenValue: 2,
    ruleApplied: 'En un nodo MIN siempre se escoge el menor valor entre sus hijos.',
    explanationTitle: 'Cálculo en nodo MIN',
    technicalExplanation:
      'El nodo C pertenece a MIN. Sus hijos tienen valores 2 y 9, así que MIN escoge el menor: 2.',
    humanExplanation:
      'En C vuelve a decidir MIN. Aunque exista un 9, MIN no lo elige porque quiere dejarle a MAX el valor más bajo posible: 2.',
  },
  {
    stepNumber: 7,
    activeNodeId: 'A',
    activeNodeType: 'MAX',
    evaluatedNodeIds: ['D', 'E', 'B', 'F', 'G', 'C', 'A'],
    computedValues: { D: 3, E: 5, B: 3, F: 2, G: 9, C: 2, A: 3 },
    comparedValues: [3, 2],
    chosenValue: 3,
    ruleApplied: 'En un nodo MAX siempre se escoge el mayor valor entre sus hijos.',
    explanationTitle: 'Cálculo en nodo MAX',
    technicalExplanation:
      'El nodo A pertenece a MAX. Sus hijos ya valen 3 y 2, así que MAX escoge el mayor: 3.',
    humanExplanation:
      'En la raíz decide MAX. Compara sus dos opciones reales: ir por B garantiza 3 y por C garantiza 2. Como MAX busca el mejor resultado posible, elige 3.',
    bestMove: 'B',
  },
];

const alphaBetaSteps = [
  {
    stepNumber: 1,
    activeNodeId: 'D',
    activeNodeType: 'LEAF',
    evaluatedNodeIds: ['D'],
    computedValues: { D: 3 },
    comparedValues: [3],
    chosenValue: 3,
    ruleApplied: 'Las hojas toman su valor directo.',
    alpha: '-∞',
    beta: '+∞',
    technicalExplanation:
      'Se evalúa la hoja D. Su valor es 3.',
    humanExplanation:
      'D es una hoja, así que su valor final es 3.',
  },
  {
    stepNumber: 2,
    activeNodeId: 'E',
    activeNodeType: 'LEAF',
    evaluatedNodeIds: ['D', 'E'],
    computedValues: { D: 3, E: 5 },
    comparedValues: [5],
    chosenValue: 5,
    ruleApplied: 'Las hojas toman su valor directo.',
    alpha: '-∞',
    beta: '3',
    technicalExplanation:
      'Se evalúa la hoja E. Su valor es 5. En el nodo B, MIN compara 3 y 5 y por ahora sigue quedándose con 3.',
    humanExplanation:
      'Aunque E vale 5, B es MIN, así que entre 3 y 5 seguirá prefiriendo 3.',
  },
  {
    stepNumber: 3,
    activeNodeId: 'B',
    activeNodeType: 'MIN',
    evaluatedNodeIds: ['D', 'E', 'B'],
    computedValues: { D: 3, E: 5, B: 3 },
    comparedValues: [3, 5],
    chosenValue: 3,
    ruleApplied: 'En MIN se elige el menor valor. Además, A actualiza alpha con lo mejor que MAX ya puede garantizar.',
    alpha: '3',
    beta: '+∞',
    technicalExplanation:
      'El nodo B queda con valor 3. Como A es MAX, su alpha se actualiza a 3.',
    humanExplanation:
      'Después de resolver B, MAX ya sabe que al menos puede asegurar 3 si elige esa rama.',
  },
  {
    stepNumber: 4,
    activeNodeId: 'F',
    activeNodeType: 'LEAF',
    evaluatedNodeIds: ['D', 'E', 'B', 'F'],
    computedValues: { D: 3, E: 5, B: 3, F: 2 },
    comparedValues: [2],
    chosenValue: 2,
    ruleApplied: 'Las hojas toman su valor directo.',
    alpha: '3',
    beta: '2',
    technicalExplanation:
      'Se entra al nodo C, que es MIN. Se evalúa F = 2. Entonces en C, beta pasa a ser 2.',
    humanExplanation:
      'En la rama C, MIN ya encontró una opción que deja a MAX con 2.',
  },
  {
    stepNumber: 5,
    activeNodeId: 'C',
    activeNodeType: 'MIN',
    evaluatedNodeIds: ['D', 'E', 'B', 'F', 'C'],
    prunedNodeIds: ['G'],
    computedValues: { D: 3, E: 5, B: 3, F: 2, C: 2 },
    comparedValues: [2],
    chosenValue: 2,
    ruleApplied:
      'Si en una rama se cumple beta ≤ alpha, esa rama ya no puede mejorar la decisión final y se poda.',
    alpha: '3',
    beta: '2',
    technicalExplanation:
      'Como en C se tiene beta = 2 y en la raíz A ya se tenía alpha = 3, se cumple beta ≤ alpha. Por eso la rama G se poda y no hace falta evaluarla.',
    humanExplanation:
      'MAX ya tenía una opción que le garantizaba 3. En esta rama, MIN ya puede forzar 2. Entonces MAX nunca elegiría C, así que revisar G ya no sirve para nada.',
  },
  {
    stepNumber: 6,
    activeNodeId: 'A',
    activeNodeType: 'MAX',
    evaluatedNodeIds: ['D', 'E', 'B', 'F', 'C', 'A'],
    prunedNodeIds: ['G'],
    computedValues: { D: 3, E: 5, B: 3, F: 2, C: 2, A: 3 },
    comparedValues: [3, 2],
    chosenValue: 3,
    bestMove: 'B',
    ruleApplied: 'En MAX se elige el mayor valor entre las opciones disponibles.',
    alpha: '3',
    beta: '+∞',
    technicalExplanation:
      'La raíz A compara B = 3 con C = 2 y escoge 3. La mejor decisión sigue siendo B, igual que en Minimax, pero evaluando menos nodos.',
    humanExplanation:
      'Alpha-Beta llega a la misma decisión que Minimax. La diferencia es que no necesitó revisar G.',
  },
];

function TreeNode({
  node,
  computedValues,
  activeNodeId,
  evaluatedNodeIds,
  bestMove,
  prunedNodeIds,
}) {
  const isLeaf = node.type === 'LEAF';
  const isActive = activeNodeId === node.id;
  const isEvaluated = evaluatedNodeIds.includes(node.id);
  const isBestMove = bestMove === node.id;
  const isPruned = prunedNodeIds.includes(node.id);

  const displayValue =
    computedValues[node.id] !== undefined
      ? computedValues[node.id]
      : isLeaf
      ? node.value
      : '?';

  return (
    <div className="tree-node-wrapper">
      <div
        className={[
          'tree-node',
          isLeaf ? 'leaf-node' : node.type === 'MAX' ? 'max-node' : 'min-node',
          isActive ? 'active-tree-node' : '',
          isEvaluated ? 'evaluated-tree-node' : '',
          isBestMove ? 'best-move-node' : '',
          isPruned ? 'pruned-tree-node' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="tree-node-title">{node.id}</div>
        <div className="tree-node-subtitle">
          {isLeaf ? 'Hoja' : node.type}
        </div>
        <div className="tree-node-value">
          {isPruned ? 'PODADA' : `Valor: ${displayValue}`}
        </div>
      </div>

      {!isLeaf && node.children && (
        <div className="tree-children">
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              computedValues={computedValues}
              activeNodeId={activeNodeId}
              evaluatedNodeIds={evaluatedNodeIds}
              bestMove={bestMove}
              prunedNodeIds={prunedNodeIds}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DecisionDuel({ onBack }) {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('minimax');
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [statusText, setStatusText] = useState(
    'Selecciona un algoritmo y presiona "Iniciar" para comenzar la demostración.'
  );

  const activeSteps =
    selectedAlgorithm === 'minimax' ? minimaxSteps : alphaBetaSteps;

  const currentStep =
    currentStepIndex >= 0 ? activeSteps[currentStepIndex] : null;

  const computedValues = currentStep?.computedValues || {};
  const evaluatedNodeIds = currentStep?.evaluatedNodeIds || [];
  const activeNodeId = currentStep?.activeNodeId || null;
  const bestMove = currentStep?.bestMove || null;
  const prunedNodeIds = currentStep?.prunedNodeIds || [];
  const comparedValues = currentStep?.comparedValues || [];
  const chosenValue = currentStep?.chosenValue;

  const finalDecision = useMemo(() => {
    if (!currentStep) return null;
    return currentStep.bestMove || null;
  }, [currentStep]);

  const nodeRoleText =
    currentStep?.activeNodeType === 'MAX'
      ? 'MAX decide aquí'
      : currentStep?.activeNodeType === 'MIN'
      ? 'MIN decide aquí'
      : currentStep?.activeNodeType === 'LEAF'
      ? 'Es una hoja final'
      : '—';

  const handleStart = () => {
    setCurrentStepIndex(0);
    setStatusText(
      selectedAlgorithm === 'minimax'
        ? 'Demostración de Minimax iniciada. Observa quién decide en cada nivel del árbol.'
        : 'Demostración de Alpha-Beta iniciada. Observa cuándo una rama deja de ser útil y se poda.'
    );
  };

  const handleNextStep = () => {
    if (currentStepIndex < 0) {
      setStatusText('Primero presiona "Iniciar".');
      return;
    }

    if (currentStepIndex >= activeSteps.length - 1) {
      setStatusText(
        selectedAlgorithm === 'minimax'
          ? 'La demostración de Minimax ya terminó.'
          : 'La demostración de Alpha-Beta ya terminó.'
      );
      return;
    }

    const nextIndex = currentStepIndex + 1;
    setCurrentStepIndex(nextIndex);
    setStatusText(
      `Mostrando paso ${nextIndex + 1} de ${
        selectedAlgorithm === 'minimax' ? 'Minimax' : 'Alpha-Beta'
      }.`
    );
  };

  const handleReset = () => {
    setCurrentStepIndex(-1);
    setStatusText('Juego reiniciado. Presiona "Iniciar" para volver a empezar.');
  };

  return (
    <div className="duel-screen">
      <div className="duel-background-layer">
        <ShapeGrid
          speed={0.35}
          squareSize={42}
          direction="diagonal"
          borderColor="#271E37"
          hoverFillColor="#222222"
          shape="square"
          hoverTrailAmount={0}
        />
      </div>

      <div className="duel-content-layer">
        <div className="duel-header">
          <button className="back-button" onClick={onBack}>
            ← Volver al menú
          </button>

          <h1>Decision Duel</h1>
          <p>Visualización didáctica de búsqueda adversaria</p>
        </div>

        <div className="duel-layout">
          <div className="tree-panel">
            <div className="tree-legend">
              <div className="legend-item">
                <span className="legend-color legend-max"></span>
                <span>MAX</span>
              </div>
              <div className="legend-item">
                <span className="legend-color legend-min"></span>
                <span>MIN</span>
              </div>
              <div className="legend-item">
                <span className="legend-color legend-leaf"></span>
                <span>Hoja</span>
              </div>
              <div className="legend-item">
                <span className="legend-color legend-active-node"></span>
                <span>Nodo actual</span>
              </div>
              <div className="legend-item">
                <span className="legend-color legend-best-move"></span>
                <span>Mejor decisión</span>
              </div>
              {selectedAlgorithm === 'alphabeta' && (
                <div className="legend-item">
                  <span className="legend-color legend-pruned"></span>
                  <span>Rama podada</span>
                </div>
              )}
            </div>

            <div className="tree-area">
              <TreeNode
                node={treeData}
                computedValues={computedValues}
                activeNodeId={activeNodeId}
                evaluatedNodeIds={evaluatedNodeIds}
                bestMove={bestMove}
                prunedNodeIds={prunedNodeIds}
              />
            </div>
          </div>

          <div className="duel-control-panel">
            <h2>Panel de control</h2>

            <div className="control-group">
              <label>Algoritmo</label>
              <select
                value={selectedAlgorithm}
                onChange={(e) => {
                  setSelectedAlgorithm(e.target.value);
                  setCurrentStepIndex(-1);
                  setStatusText(
                    'Algoritmo cambiado. Presiona "Iniciar" para comenzar la demostración.'
                  );
                }}
              >
                <option value="minimax">Minimax</option>
                <option value="alphabeta">Alpha-Beta Pruning</option>
              </select>
            </div>

            <div className="control-group info-card">
              <label>Objetivo del juego</label>
              <p>
                MAX quiere obtener el mejor resultado posible y MIN quiere
                dejarle el peor resultado posible a MAX. El algoritmo analiza el
                árbol para decidir cuál es la mejor jugada inicial.
              </p>
            </div>

            <div className="control-group info-card">
              <label>¿Dónde están MAX y MIN?</label>
              <p>
                MAX y MIN no son fichas que se mueven por el árbol. Son el tipo
                de nodo donde toca decidir.
              </p>
              <p>
                En este árbol, A es un nodo MAX, B y C son nodos MIN, y D, E, F
                y G son hojas con resultados finales.
              </p>
            </div>

            <div className="control-group info-card">
              <label>
                {selectedAlgorithm === 'minimax'
                  ? '¿Cómo funciona Minimax?'
                  : '¿Cómo funciona Alpha-Beta Pruning?'}
              </label>
              <p>
                {selectedAlgorithm === 'minimax'
                  ? 'Minimax evalúa el árbol desde abajo hacia arriba. En nodos MAX se elige el mayor valor y en nodos MIN se elige el menor.'
                  : 'Alpha-Beta hace lo mismo que Minimax, pero usa límites alpha y beta para detectar ramas que ya no pueden cambiar la decisión final.'}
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
                  ? `Paso ${currentStep.stepNumber} de ${activeSteps.length}`
                  : 'Aún no se ha iniciado la simulación.'}
              </p>
            </div>

            <div className="control-group info-card">
              <label>Nodo actual</label>
              <p>
                {currentStep
                  ? `Se está evaluando el nodo ${currentStep.activeNodeId}.`
                  : 'Aquí aparecerá el nodo que se está evaluando.'}
              </p>
              <p>Tipo de nodo: {currentStep?.activeNodeType ?? '—'}</p>
              <p>Qué significa: {nodeRoleText}</p>
            </div>

            <div className="control-group info-card">
              <label>Regla aplicada en este paso</label>
              <p>{currentStep?.ruleApplied ?? 'Aquí aparecerá la regla usada.'}</p>
            </div>

            <div className="control-group info-card">
              <label>Valores comparados</label>
              {comparedValues.length > 0 ? (
                <>
                  <p>Opciones: {comparedValues.join(' , ')}</p>
                  <p>
                    Resultado del nodo:{' '}
                    {chosenValue !== undefined ? chosenValue : '—'}
                  </p>
                </>
              ) : (
                <p>Aquí aparecerán los valores comparados en el nodo actual.</p>
              )}
            </div>

            <div className="control-group info-card">
              <label>Cómo leer este algoritmo</label>
              {selectedAlgorithm === 'minimax' ? (
                <>
                  <p>1. Las hojas dan resultados finales.</p>
                  <p>2. En nodos MIN se elige el menor valor.</p>
                  <p>3. En nodos MAX se elige el mayor valor.</p>
                  <p>4. La raíz muestra la mejor decisión inicial.</p>
                </>
              ) : (
                <>
                  <p>1. Primero se evalúa igual que Minimax.</p>
                  <p>2. Alpha guarda lo mejor que MAX ya puede asegurar.</p>
                  <p>3. Beta guarda lo mejor que MIN ya puede forzar.</p>
                  <p>4. Si beta ≤ alpha, la rama se poda.</p>
                </>
              )}
            </div>

            {selectedAlgorithm === 'alphabeta' && (
              <div className="control-group info-card">
                <label>Valores alpha y beta</label>
                <p>Alpha: {currentStep?.alpha ?? '—'}</p>
                <p>Beta: {currentStep?.beta ?? '—'}</p>
              </div>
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
                {finalDecision
                  ? selectedAlgorithm === 'minimax'
                    ? `La mejor decisión inicial para MAX es ir al nodo ${finalDecision}, porque esa rama garantiza 3 frente a un rival que juega de forma óptima.`
                    : `La mejor decisión inicial para MAX sigue siendo ir al nodo ${finalDecision}. Alpha-Beta llega al mismo resultado, pero evita evaluar la rama G.`
                  : 'Todavía se está propagando la información desde las hojas hacia la raíz.'}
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