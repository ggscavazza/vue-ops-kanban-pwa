/**
 * Operational Kanban board domain for Vue 3 + Pinia PWA.
 * Enforces column WIP limits and computes average lead time in hours.
 */

export type KanbanColumn = "backlog" | "in_progress" | "review" | "done";

export interface KanbanCard {
  id: string;
  title: string;
  column: KanbanColumn;
  createdAtMs: number;
  completedAtMs?: number;
}

export class OpsKanbanBoard {
  private readonly cards: KanbanCard[] = [];
  private readonly wipLimits: Partial<Record<KanbanColumn, number>>;

  constructor(wipLimits: Partial<Record<KanbanColumn, number>> = { in_progress: 3, review: 2 }) {
    this.wipLimits = wipLimits;
  }

  addCard(id: string, title: string, createdAtMs: number = Date.now()): KanbanCard {
    const card: KanbanCard = { id, title, column: "backlog", createdAtMs };
    this.cards.push(card);
    return card;
  }

  moveCard(id: string, target: KanbanColumn, nowMs: number = Date.now()): KanbanCard {
    const card = this.cards.find((c) => c.id === id);
    if (!card) {
      throw new Error(`Card not found: ${id}`);
    }
    if (card.column === target) {
      return card;
    }

    const limit = this.wipLimits[target];
    if (limit !== undefined) {
      const currentCount = this.cards.filter((c) => c.column === target).length;
      if (currentCount >= limit) {
        throw new Error(`WIP limit reached for column '${target}' (${limit})`);
      }
    }

    card.column = target;
    if (target === "done") {
      card.completedAtMs = nowMs;
    }
    return card;
  }

  averageLeadTimeHours(): number {
    const completed = this.cards.filter((c) => c.column === "done" && c.completedAtMs !== undefined);
    if (completed.length === 0) {
      return 0;
    }
    const totalMs = completed.reduce((acc, c) => acc + ((c.completedAtMs ?? c.createdAtMs) - c.createdAtMs), 0);
    return Number((totalMs / completed.length / 3_600_000).toFixed(2));
  }

  columnCounts(): Record<KanbanColumn, number> {
    return {
      backlog: this.cards.filter((c) => c.column === "backlog").length,
      in_progress: this.cards.filter((c) => c.column === "in_progress").length,
      review: this.cards.filter((c) => c.column === "review").length,
      done: this.cards.filter((c) => c.column === "done").length,
    };
  }
}
