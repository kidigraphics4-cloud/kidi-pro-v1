import test from "node:test";
import assert from "node:assert/strict";
import { openSqliteDatabase } from "./sqliteDb";

test("openSqliteDatabase supports exec, run, get, all, and parameter normalization", async () => {
  const db = openSqliteDatabase(":memory:");
  try {
    await db.exec(`
      CREATE TABLE items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        note TEXT,
        active INTEGER NOT NULL DEFAULT 1
      )
    `);

    const first = await db.run(
      "INSERT INTO items (name, note, active) VALUES (?, ?, ?)",
      ["Quarter Beef", undefined, true]
    );
    assert.equal(first.lastID, 1);
    assert.equal(first.changes, 1);

    const second = await db.run(
      "INSERT INTO items (name, note, active) VALUES (?, ?, ?)",
      ["Half Beef", "Dry aged", false]
    );
    assert.equal(second.lastID, 2);

    const fetched = await db.get<{ id: number; name: string; note: string | null; active: number }>(
      "SELECT id, name, note, active FROM items WHERE id = ?",
      [1]
    );
    assert.deepEqual(fetched, { id: 1, name: "Quarter Beef", note: null, active: 1 });

    const missing = await db.get("SELECT id FROM items WHERE id = ?", [999]);
    assert.equal(missing, undefined);

    const rows = await db.all<{ name: string; active: number }>(
      "SELECT name, active FROM items ORDER BY id ASC"
    );
    assert.deepEqual(rows, [
      { name: "Quarter Beef", active: 1 },
      { name: "Half Beef", active: 0 },
    ]);

    const deleted = await db.run("DELETE FROM items WHERE id = ?", [2]);
    assert.equal(deleted.changes, 1);
  } finally {
    await db.close();
  }
});
