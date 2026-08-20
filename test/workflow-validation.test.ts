import { describe, expect, it } from 'vitest';
import { getWorkflowValidationWarnings } from '@/lib/validation/workflow';
import type { BuilderFlowEdge, BuilderFlowNode, BuilderNodeType } from '@/types/workflow';

/**
 * These warnings are what stands between a user and a workflow that runs but
 * produces nothing useful, so the cases that must and must not warn are worth
 * pinning down.
 */
function node(id: string, type: BuilderNodeType): BuilderFlowNode {
  return {
    id,
    type: 'workflowNode',
    position: { x: 0, y: 0 },
    data: {
      type,
      title: id,
      description: '',
      category: 'processing',
      accent: '',
      stats: '',
      stageLabel: '',
      preview: '',
      config: {},
    },
  };
}

function edge(source: string, target: string): BuilderFlowEdge {
  return { id: `${source}-${target}`, source, target };
}

describe('getWorkflowValidationWarnings', () => {
  it('passes a complete workflow without complaint', () => {
    const nodes = [node('in', 'text_input'), node('llm', 'llm'), node('rub', 'rubric'), node('out', 'output')];
    const edges = [edge('in', 'llm'), edge('llm', 'rub'), edge('rub', 'out')];

    expect(getWorkflowValidationWarnings(nodes, edges)).toEqual([]);
  });

  it('warns when nothing collects the result', () => {
    const nodes = [node('in', 'text_input'), node('llm', 'llm'), node('rub', 'rubric')];
    const edges = [edge('in', 'llm'), edge('llm', 'rub')];

    expect(getWorkflowValidationWarnings(nodes, edges).join(' ')).toContain('No output node');
  });

  it('warns when a model runs without a rubric to score against', () => {
    // this is the auditability case: an LLM stage with no rubric produces a
    // judgement nobody can trace
    const nodes = [node('in', 'text_input'), node('llm', 'llm'), node('out', 'output')];
    const edges = [edge('in', 'llm'), edge('llm', 'out')];

    expect(getWorkflowValidationWarnings(nodes, edges).join(' ')).toContain('without rubric scoring');
  });

  it('does not ask for a rubric when there is no model stage', () => {
    const nodes = [node('in', 'text_input'), node('out', 'output')];
    const edges = [edge('in', 'out')];

    expect(getWorkflowValidationWarnings(nodes, edges).join(' ')).not.toContain('rubric');
  });

  it('counts nodes that nothing feeds into', () => {
    const nodes = [node('in', 'text_input'), node('llm', 'llm'), node('rub', 'rubric'), node('out', 'output')];
    const edges = [edge('in', 'llm'), edge('llm', 'out')]; // rubric is orphaned

    const warnings = getWorkflowValidationWarnings(nodes, edges);

    expect(warnings.join(' ')).toContain('1 node is disconnected');
  });

  it('pluralises the disconnected-node warning', () => {
    const nodes = [node('in', 'text_input'), node('a', 'rubric'), node('b', 'rubric'), node('out', 'output')];
    const edges = [edge('in', 'out')];

    expect(getWorkflowValidationWarnings(nodes, edges).join(' ')).toContain('2 nodes are disconnected');
  });

  it('never treats an input node as disconnected', () => {
    // inputs are sources; nothing feeds them by definition
    const nodes = [node('text', 'text_input'), node('file', 'file_input'), node('out', 'output')];
    const edges = [edge('text', 'out'), edge('file', 'out')];

    expect(getWorkflowValidationWarnings(nodes, edges)).toEqual([]);
  });

  it('handles an empty canvas without throwing', () => {
    const warnings = getWorkflowValidationWarnings([], []);

    expect(warnings.join(' ')).toContain('No output node');
  });
});
