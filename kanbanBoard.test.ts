import assert from "node:assert/strict";
import { test } from "node:test";
import { OpsKanbanBoard } from "./src/stores/kanbanBoard.ts";

test("enforces WIP limits on in_progress column", () => {
  const board = new OpsKanbanBoard({ in_progress: 1, review: 2 });
  board.addCard("OPS-1", "Rotate TLS certs", 0);
  board.addCard("OPS-2", "Audit Redis memory", 0);

  board.moveCard("OPS-1", "in_progress");
  assert.throws(() => board.moveCard("OPS-2", "in_progress"), /WIP limit reached/);
});

test("computes average lead time in hours for completed cards", () => {
  const board = new OpsKanbanBoard();
  const t0 = 1_000_000;
  board.addCard("OPS-1", "Scale worker pool", t0);
  board.addCard("OPS-2", "Patch nginx config", t0);

  board.moveCard("OPS-1", "done", t0 + 2 * 3_600_000);
  board.moveCard("OPS-2", "done", t0 + 4 * 3_600_000);

  assert.equal(board.averageLeadTimeHours(), 3);
  assert.deepEqual(board.columnCounts(), { backlog: 0, in_progress: 0, review: 0, done: 2 });
});
