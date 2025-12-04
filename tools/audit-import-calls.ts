// tools/audit-import-calls.ts
import ts from 'typescript';
import * as path from 'path';

const projectTsconfig = path.resolve(process.cwd(), 'tsconfig.json');

function createProgramFromTsconfig(tsconfigPath: string) {
  const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (configFile.error) {
    throw new Error(
      ts.formatDiagnosticsWithColorAndContext([configFile.error], {
        getCanonicalFileName: (f) => f,
        getCurrentDirectory: ts.sys.getCurrentDirectory,
        getNewLine: () => ts.sys.newLine
      })
    );
  }

  const parsed = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    path.dirname(tsconfigPath)
  );

  const program = ts.createProgram({
    rootNames: parsed.fileNames,
    options: parsed.options
  });

  return program;
}

function isInAppCode(sf: ts.SourceFile): boolean {
  const fileName = sf.fileName.replace(/\\/g, "/");
  return (
    (fileName.includes("/app/") ||
      fileName.includes("/components/") ||
      fileName.includes("/hooks/") ||
      fileName.includes("/lib/")) &&
    !fileName.includes("/.next/")
  );
}

function auditProgram(program: ts.Program) {
  const checker = program.getTypeChecker();
  const diagnostics: {
    file: string;
    line: number;
    character: number;
    message: string;
  }[] = [];

  for (const sf of program.getSourceFiles()) {
    if (!isInAppCode(sf)) continue;

    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
        const expr = node.expression;

        if (ts.isIdentifier(expr)) {
          const symbol = checker.getSymbolAtLocation(expr);
          if (symbol) {
            const declarations = symbol.getDeclarations() || [];

            const isImported = declarations.some((d) =>
              ts.isImportSpecifier(d) ||
              ts.isImportClause(d) ||
              ts.isNamespaceImport(d)
            );

            if (isImported) {
              const type = checker.getTypeOfSymbolAtLocation(symbol, expr);

              const callSigs = checker.getSignaturesOfType(
                type,
                ts.SignatureKind.Call
              );
              const constructSigs = checker.getSignaturesOfType(
                type,
                ts.SignatureKind.Construct
              );

              const typeIsAny = (type.flags & ts.TypeFlags.Any) !== 0;

              if (
                (callSigs.length === 0 && constructSigs.length === 0) ||
                typeIsAny
              ) {
                const { line, character } =
                  sf.getLineAndCharacterOfPosition(node.getStart());
                diagnostics.push({
                  file: sf.fileName,
                  line: line + 1,
                  character: character + 1,
                  message: `Suspicious call to imported "${expr.text}" (type: ${checker.typeToString(
                    type
                  )}). Might be a wrong import / non-function.`
                });
              }
            }
          }
        }
      }

      ts.forEachChild(node, visit);
    };

    visit(sf);
  }

  return diagnostics;
}

function main() {
  const program = createProgramFromTsconfig(projectTsconfig);
  const diagnostics = auditProgram(program);

  if (diagnostics.length === 0) {
    console.log("✅ No suspicious imported calls found.");
    return;
  }

  console.log(`⚠️ Found ${diagnostics.length} suspicious imported calls:\n`);

  for (const d of diagnostics) {
    console.log(`${d.file}:${d.line}:${d.character} - ${d.message}`);
  }

  console.log(
    "\nReview these locations; they are prime suspects for `(0, x.L) is not a function` at runtime."
  );
}

main();
