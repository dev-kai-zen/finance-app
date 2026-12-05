export type MonitorSqlKind = "empty" | "read" | "write" | "blocked";

export interface MonitorSqlInspection {
  kind: MonitorSqlKind;
  returnsRows: boolean;
  statement: string;
  error?: string;
}

const READ_ONLY_ARG_PRAGMAS = new Set([
  "TABLE_INFO",
  "TABLE_XINFO",
  "INDEX_LIST",
  "INDEX_INFO",
  "INDEX_XINFO",
  "FOREIGN_KEY_LIST",
  "FOREIGN_KEY_CHECK",
  "INTEGRITY_CHECK",
  "QUICK_CHECK",
  "STATS",
]);

const BLOCKED_NO_ARG_PRAGMAS = new Set([
  "WAL_CHECKPOINT",
  "OPTIMIZE",
  "SHRINK_MEMORY",
  "INCREMENTAL_VACUUM",
]);

const BLOCKED_LEADING_KEYWORDS = new Set([
  "ATTACH",
  "DETACH",
  "BEGIN",
  "COMMIT",
  "END",
  "ROLLBACK",
  "SAVEPOINT",
  "RELEASE",
  "VACUUM",
]);

const WRITE_KEYWORDS = new Set([
  "INSERT",
  "UPDATE",
  "DELETE",
  "REPLACE",
  "CREATE",
  "ALTER",
  "DROP",
  "REINDEX",
  "ANALYZE",
]);

interface SqlToken {
  type: "word" | "symbol";
  value: string;
  depth: number;
}

function tokenizeTopLevelAndSyntax(sql: string): {
  tokens: SqlToken[];
  hasMultipleStatements: boolean;
} {
  const tokens: SqlToken[] = [];
  let depth = 0;
  let seenSemicolon = false;
  let hasMultipleStatements = false;
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    // Whitespace
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    // Line comment -- ... \n
    if (ch === "-" && next === "-") {
      i += 2;
      while (i < sql.length && sql[i] !== "\n") {
        i += 1;
      }
      continue;
    }

    // Block comment /* ... */
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < sql.length && !(sql[i] === "*" && sql[i + 1] === "/")) {
        i += 1;
      }
      i += 2;
      continue;
    }

    // Semicolon statement separator
    if (ch === ";") {
      seenSemicolon = true;
      i += 1;
      continue;
    }

    if (seenSemicolon) {
      hasMultipleStatements = true;
      break;
    }

    // Quoted strings & identifiers (skip content cleanly)
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      i += 1;
      while (i < sql.length) {
        if (sql[i] === quote) {
          if (sql[i + 1] === quote) {
            i += 2;
            continue;
          }
          i += 1;
          break;
        }
        i += 1;
      }
      tokens.push({ type: "symbol", value: quote, depth });
      continue;
    }

    // Bracket-quoted identifier [...]
    if (ch === "[") {
      i += 1;
      while (i < sql.length && sql[i] !== "]") {
        i += 1;
      }
      i += 1;
      tokens.push({ type: "symbol", value: "[", depth });
      continue;
    }

    if (ch === "(") {
      tokens.push({ type: "symbol", value: "(", depth });
      depth += 1;
      i += 1;
      continue;
    }

    if (ch === ")") {
      depth = Math.max(0, depth - 1);
      tokens.push({ type: "symbol", value: ")", depth });
      i += 1;
      continue;
    }

    // Word / identifier / keyword
    if (/[A-Za-z_]/.test(ch)) {
      const start = i;
      i += 1;
      while (i < sql.length && /[A-Za-z0-9_$]/.test(sql[i])) {
        i += 1;
      }
      tokens.push({
        type: "word",
        value: sql.slice(start, i).toUpperCase(),
        depth,
      });
      continue;
    }

    tokens.push({ type: "symbol", value: ch, depth });
    i += 1;
  }

  return { tokens, hasMultipleStatements };
}

function inspectPragma(tokens: SqlToken[], statement: string): MonitorSqlInspection {
  // Tokens after "PRAGMA": either <name> or <schema> . <name>
  let idx = 1;
  if (tokens[idx]?.type === "word" && tokens[idx + 1]?.value === ".") {
    idx += 2;
  }

  const pragmaName = tokens[idx]?.type === "word" ? tokens[idx].value : "";
  const rest = tokens.slice(idx + 1);
  const hasAssignment = rest.some((t) => t.value === "=");
  const hasParenCall = rest[0]?.value === "(";

  if (
    !pragmaName ||
    hasAssignment ||
    BLOCKED_NO_ARG_PRAGMAS.has(pragmaName) ||
    (hasParenCall && !READ_ONLY_ARG_PRAGMAS.has(pragmaName)) ||
    (!hasParenCall && rest.length > 0)
  ) {
    return {
      kind: "blocked",
      returnsRows: false,
      statement,
      error:
        "Connection-mutating PRAGMA statements are blocked in SQL Console to protect database integrity.",
    };
  }

  return {
    kind: "read",
    returnsRows: true,
    statement,
  };
}

export function inspectMonitorSql(rawSql: string): MonitorSqlInspection {
  const statement = rawSql.trim();
  if (!statement) {
    return { kind: "empty", returnsRows: false, statement: "" };
  }

  const { tokens, hasMultipleStatements } = tokenizeTopLevelAndSyntax(statement);
  if (hasMultipleStatements) {
    return {
      kind: "blocked",
      returnsRows: false,
      statement,
      error:
        "Multiple SQL statements are not supported. Run one statement at a time.",
    };
  }

  if (tokens.length === 0) {
    return { kind: "empty", returnsRows: false, statement: "" };
  }

  // Skip leading opening parentheses (e.g. "(SELECT 1)")
  const firstWord = tokens.find((t) => t.type === "word")?.value ?? "";

  if (!firstWord) {
    return {
      kind: "blocked",
      returnsRows: false,
      statement,
      error: "Unsupported SQL statement.",
    };
  }

  if (BLOCKED_LEADING_KEYWORDS.has(firstWord)) {
    return {
      kind: "blocked",
      returnsRows: false,
      statement,
      error: `${firstWord} statements are not allowed in SQL Console to protect the live database connection.`,
    };
  }

  if (firstWord === "PRAGMA") {
    return inspectPragma(tokens, statement);
  }

  if (firstWord === "SELECT" || firstWord === "VALUES" || firstWord === "EXPLAIN") {
    return {
      kind: "read",
      returnsRows: true,
      statement,
    };
  }

  const topLevelWords = tokens
    .filter((t) => t.type === "word" && t.depth === 0)
    .map((t) => t.value);
  const hasTopLevelReturning = topLevelWords.includes("RETURNING");

  if (firstWord === "WITH") {
    const hasTopLevelWrite = topLevelWords.some((w) => WRITE_KEYWORDS.has(w));
    if (hasTopLevelWrite) {
      return {
        kind: "write",
        returnsRows: hasTopLevelReturning,
        statement,
      };
    }
    return {
      kind: "read",
      returnsRows: true,
      statement,
    };
  }

  if (WRITE_KEYWORDS.has(firstWord)) {
    return {
      kind: "write",
      returnsRows: hasTopLevelReturning,
      statement,
    };
  }

  return {
    kind: "write",
    returnsRows: hasTopLevelReturning,
    statement,
  };
}
