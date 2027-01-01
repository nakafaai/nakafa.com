import {
  Array as Arr,
  HashMap,
  HashSet,
  Option,
  Result,
  String as Str,
  Tuple,
} from "effect";
import type { CallExpression, Expression, Node, SourceFile } from "tsrs/ast";
import {
  isArrayLiteralExpression,
  isAsExpression,
  isCallExpression,
  isIdentifier,
  isImportDeclaration,
  isNamedImports,
  isNoSubstitutionTemplateLiteral,
  isParenthesizedExpression,
  isPropertyAssignment,
  isSatisfiesExpression,
  isSpreadElement,
  isStringLiteral,
  isTemplateExpression,
  isVariableStatement,
} from "tsrs/ast";
import {
  onDemandSpecifiers,
  resolveModule,
  staticSpecifiers,
} from "#scripts/check/imports";
import { descendants } from "#scripts/check/source";

/** The loaders that take a route's namespace list as their second argument. */
const LIST_CALLS = HashSet.make("getRouteMessages", "pickRouteMessages");

/**
 * What one module does with messages: the modules it loads, the namespaces it reads, the lists it loads, whether it
 * draws use-intl's own provider, and the lines of its translators that name no namespace by a literal. A list stays a syntax node, which no Schema describes as data.
 */
export interface Facts {
  readonly bare: boolean;
  readonly imports: readonly string[];
  readonly keys: readonly string[];
  readonly lists: readonly Expression[];
  readonly provides: boolean;
  readonly reads: readonly string[];
  readonly sourceFile: SourceFile;
  readonly standalone: boolean;
  readonly unnamed: readonly number[];
}

/** The literal text of a node that can spell a message key, or the static head of a template. */
function keyText(node: Node) {
  if (isStringLiteral(node) || isNoSubstitutionTemplateLiteral(node)) {
    return Option.some(node.text);
  }
  return isTemplateExpression(node)
    ? Option.some(node.head.text)
    : Option.none();
}

/** Whether a node calls the function of that name, as `useTranslations("Common")` does. */
const calls = (node: Node, name: string): node is CallExpression =>
  isCallExpression(node) &&
  isIdentifier(node.expression) &&
  node.expression.text === name;

/** Whether a node calls `useTranslations`, the hook that reads one namespace. */
const translates = (node: Node): node is CallExpression =>
  calls(node, "useTranslations");

/** The first argument of a call. */
const firstArgument = (node: CallExpression) => Arr.head(node.arguments);

/** What one module does with messages, read from its syntax. */
export function moduleFacts(
  file: string,
  sourceFile: SourceFile,
  modules: HashSet.HashSet<string>,
  namespaces: HashSet.HashSet<string>
): Facts {
  const nodes = descendants(sourceFile);
  const translators = Arr.filter(nodes, translates);
  return {
    bare: Arr.some(translators, (node) => Option.isNone(firstArgument(node))),
    imports: Arr.filterMap(
      Arr.appendAll(staticSpecifiers(sourceFile), onDemandSpecifiers(nodes)),
      (specifier) =>
        Option.match(
          resolveModule((path) => HashSet.has(modules, path), file, specifier),
          { onNone: () => Result.failVoid, onSome: Result.succeed }
        )
    ),
    keys: Arr.filterMap(nodes, (node) =>
      keyText(node).pipe(
        Option.map((text) => Str.split(text, ".")),
        Option.filter(
          (parts) => parts.length > 1 && HashSet.has(namespaces, parts[0])
        ),
        Option.match({
          onNone: () => Result.failVoid,
          onSome: (parts) => Result.succeed(parts[0]),
        })
      )
    ),
    lists: Arr.flatMap(nodes, (node) => {
      if (
        isPropertyAssignment(node) &&
        isIdentifier(node.name) &&
        node.name.text === "namespaces"
      ) {
        return [node.initializer];
      }
      return isCallExpression(node) &&
        isIdentifier(node.expression) &&
        HashSet.has(LIST_CALLS, node.expression.text)
        ? Arr.drop(node.arguments, 1)
        : [];
    }),
    provides: Arr.some(
      sourceFile.statements,
      (statement) =>
        isImportDeclaration(statement) &&
        isStringLiteral(statement.moduleSpecifier) &&
        statement.moduleSpecifier.text === "use-intl" &&
        Option.fromNullishOr(statement.importClause?.namedBindings).pipe(
          Option.filter(isNamedImports),
          Option.exists((named) =>
            Arr.some(
              named.elements,
              (element) =>
                (element.propertyName ?? element.name).text === "IntlProvider"
            )
          )
        )
    ),
    reads: Arr.filterMap(translators, (node) =>
      firstArgument(node).pipe(
        Option.filter(isStringLiteral),
        Option.match({
          onNone: () => Result.failVoid,
          onSome: (literal) => Result.succeed(literal.text),
        })
      )
    ),
    sourceFile,
    standalone: Arr.some(nodes, (node) =>
      calls(node, "readStandaloneMessages")
    ),
    unnamed: Arr.filterMap(translators, (node) =>
      Option.exists(
        firstArgument(node),
        (argument) => !isStringLiteral(argument)
      )
        ? Result.succeed(
            sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
              .line + 1
          )
        : Result.failVoid
    ),
  };
}

/** The initializer a module binds to `name`: its own declaration, or the export of the module it imports it from. */
function boundValue(
  facts: HashMap.HashMap<string, Facts>,
  file: string,
  name: string
): Option.Option<readonly [string, Expression]> {
  return facts.pipe(
    HashMap.get(file),
    Option.flatMap(({ sourceFile }) => {
      const declared = Arr.findFirst(
        Arr.flatMap(sourceFile.statements, (statement) =>
          isVariableStatement(statement)
            ? statement.declarationList.declarations
            : []
        ),
        (declaration) =>
          isIdentifier(declaration.name) && declaration.name.text === name
      );
      if (Option.isSome(declared)) {
        return Option.map(
          Option.fromNullishOr(declared.value.initializer),
          (initializer) => Tuple.make(file, initializer)
        );
      }
      return Arr.findFirst(sourceFile.statements, (statement) => {
        if (
          !(
            isImportDeclaration(statement) &&
            isStringLiteral(statement.moduleSpecifier)
          )
        ) {
          return Option.none();
        }
        const element = Option.filter(
          Option.fromNullishOr(statement.importClause?.namedBindings),
          isNamedImports
        ).pipe(
          Option.flatMap((named) =>
            Arr.findFirst(named.elements, (item) => item.name.text === name)
          )
        );
        const target = resolveModule(
          (path) => HashMap.has(facts, path),
          file,
          statement.moduleSpecifier.text
        );
        return Option.flatMap(Option.all([element, target]), ([item, module]) =>
          boundValue(facts, module, (item.propertyName ?? item.name).text)
        );
      });
    })
  );
}

/** The namespaces a list names: literals, spreads and the constants they name, through `as const` and `satisfies`. */
export function listNames(
  facts: HashMap.HashMap<string, Facts>,
  file: string,
  node: Expression
): readonly string[] {
  if (
    isAsExpression(node) ||
    isSatisfiesExpression(node) ||
    isParenthesizedExpression(node)
  ) {
    return listNames(facts, file, node.expression);
  }
  if (isIdentifier(node)) {
    return Option.match(boundValue(facts, file, node.text), {
      onNone: () => [],
      onSome: ([target, initializer]) => listNames(facts, target, initializer),
    });
  }
  if (!isArrayLiteralExpression(node)) {
    return [];
  }
  return Arr.flatMap(node.elements, (element) => {
    if (isStringLiteral(element)) {
      return [element.text];
    }
    return isSpreadElement(element)
      ? listNames(facts, file, element.expression)
      : [];
  });
}
