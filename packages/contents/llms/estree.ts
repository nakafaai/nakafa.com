import { Array as Arr, Option, Record as Rec, Result, Schema } from "effect";

/** Arbitrary key-value record decoded from ESTree or JSON payloads. */
export const UnknownRecordSchema = Schema.Record(Schema.String, Schema.Unknown);
export type UnknownRecord = typeof UnknownRecordSchema.Type;

const ProgramExpressionSchema = Schema.Struct({
  body: Schema.Tuple([
    Schema.Struct({
      expression: Schema.Unknown,
      type: Schema.Literal("ExpressionStatement"),
    }),
  ]),
  type: Schema.Literal("Program"),
});
const FiniteLiteralSchema = Schema.Struct({
  type: Schema.Literal("Literal"),
  value: Schema.Finite,
});
const LiteralNodeSchema = Schema.Struct({
  type: Schema.Literal("Literal"),
  value: Schema.Union([
    Schema.String,
    Schema.Finite,
    Schema.Boolean,
    Schema.Null,
  ]),
});
const SignedNumberNodeSchema = Schema.Struct({
  argument: FiniteLiteralSchema,
  operator: Schema.Literals(["+", "-"]),
  type: Schema.Literal("UnaryExpression"),
});
const StaticTemplateNodeSchema = Schema.Struct({
  expressions: Schema.Tuple([]),
  quasis: Schema.Tuple([
    Schema.Struct({
      value: Schema.Struct({ cooked: Schema.String }),
    }),
  ]),
  type: Schema.Literal("TemplateLiteral"),
});
const ArrayNodeSchema = Schema.Struct({
  elements: Schema.Array(Schema.Unknown),
  type: Schema.Literal("ArrayExpression"),
});
const PropertyNodeSchema = Schema.Struct({
  key: Schema.Union([
    Schema.Struct({ name: Schema.String, type: Schema.Literal("Identifier") }),
    Schema.Struct({
      type: Schema.Literal("Literal"),
      value: Schema.Union([Schema.String, Schema.Finite]),
    }),
  ]),
  type: Schema.Literal("Property"),
  value: Schema.Unknown,
});
const ObjectNodeSchema = Schema.Struct({
  properties: Schema.Array(Schema.Unknown),
  type: Schema.Literal("ObjectExpression"),
});
const JsxTextNodeSchema = Schema.Struct({
  type: Schema.Literal("JSXText"),
  value: Schema.String,
});
const JsxContainerNodeSchema = Schema.Struct({
  expression: Schema.Unknown,
  type: Schema.Literal("JSXExpressionContainer"),
});
const JsxFragmentNodeSchema = Schema.Struct({
  children: Schema.Array(Schema.Unknown),
  type: Schema.Literal("JSXFragment"),
});
const JsxElementNodeSchema = Schema.Struct({
  children: Schema.Array(Schema.Unknown),
  openingElement: Schema.Struct({
    attributes: Schema.Array(Schema.Unknown),
    name: Schema.Struct({
      name: Schema.String,
      type: Schema.Literal("JSXIdentifier"),
    }),
  }),
  type: Schema.Literal("JSXElement"),
});
const JsxAttributeNodeSchema = Schema.Struct({
  name: Schema.Struct({ name: Schema.String }),
  type: Schema.Literal("JSXAttribute"),
  value: Schema.Unknown,
});
const FunctionNodeSchema = Schema.Struct({
  type: Schema.Literals(["ArrowFunctionExpression", "FunctionExpression"]),
});

const decodeProgramExpression = Schema.decodeUnknownOption(
  ProgramExpressionSchema
);
const decodeFiniteLiteral = Schema.decodeUnknownOption(FiniteLiteralSchema);
const decodeLiteral = Schema.decodeUnknownOption(LiteralNodeSchema);
const decodeSignedNumber = Schema.decodeUnknownOption(SignedNumberNodeSchema);
const decodeStaticTemplate = Schema.decodeUnknownOption(
  StaticTemplateNodeSchema
);
const decodeArrayNode = Schema.decodeUnknownOption(ArrayNodeSchema);
const decodeObjectNode = Schema.decodeUnknownOption(ObjectNodeSchema);
const decodePropertyNode = Schema.decodeUnknownOption(PropertyNodeSchema);
const decodeJsxText = Schema.decodeUnknownOption(JsxTextNodeSchema);
const decodeJsxContainer = Schema.decodeUnknownOption(JsxContainerNodeSchema);
const decodeJsxFragment = Schema.decodeUnknownOption(JsxFragmentNodeSchema);
const decodeJsxElement = Schema.decodeUnknownOption(JsxElementNodeSchema);
const decodeJsxAttribute = Schema.decodeUnknownOption(JsxAttributeNodeSchema);
const decodeFunctionNode = Schema.decodeUnknownOption(FunctionNodeSchema);

/** Reads the single root expression from an ESTree Program node. */
export function readProgramExpression(estree: unknown): Option.Option<unknown> {
  return decodeProgramExpression(estree).pipe(
    Option.map(({ body: [{ expression }] }) => expression)
  );
}

/** Reads a finite static numeric literal or signed numeric literal from ESTree. */
export function readStaticNumber(estree: unknown): Option.Option<number> {
  return readProgramExpression(estree).pipe(
    Option.flatMap((expression) => {
      const literal = decodeFiniteLiteral(expression);
      if (Option.isSome(literal)) {
        return Option.some(literal.value.value);
      }

      return decodeSignedNumber(expression).pipe(
        Option.map(({ argument, operator }) =>
          operator === "-" ? -argument.value : argument.value
        )
      );
    })
  );
}

/** Decodes one ESTree expression into a tagged form for visual attribute formatting. */
export function decodeEstreeExpression(node: unknown) {
  const literal = decodeLiteral(node);
  if (Option.isSome(literal)) {
    return { _tag: "literal", value: literal.value.value } as const;
  }

  const template = decodeStaticTemplate(node);
  if (Option.isSome(template)) {
    return {
      _tag: "text",
      value: template.value.quasis[0].value.cooked,
    } as const;
  }

  const jsx = readJsxNodeText(node);
  if (Option.isSome(jsx)) {
    return { _tag: "text", value: jsx.value } as const;
  }

  const arrayNode = decodeArrayNode(node);
  if (Option.isSome(arrayNode)) {
    return {
      _tag: "array",
      items: Arr.map(arrayNode.value.elements, estreeToData),
    } as const;
  }

  const objectNode = decodeObjectNode(node);
  if (Option.isSome(objectNode)) {
    return {
      _tag: "object",
      entries: readEstreeObject(objectNode.value.properties),
    } as const;
  }

  if (Option.isSome(decodeFunctionNode(node))) {
    return { _tag: "function" } as const;
  }

  return { _tag: "opaque" } as const;
}

/** Converts an ESTree node inside a structured payload into plain data. */
function estreeToData(node: unknown): unknown {
  const literal = decodeLiteral(node);
  if (Option.isSome(literal)) {
    return literal.value.value;
  }

  const template = decodeStaticTemplate(node);
  if (Option.isSome(template)) {
    return template.value.quasis[0].value.cooked;
  }

  const signed = decodeSignedNumber(node);
  if (Option.isSome(signed)) {
    const { argument, operator } = signed.value;
    return operator === "-" ? -argument.value : argument.value;
  }

  const jsx = readJsxNodeText(node);
  if (Option.isSome(jsx)) {
    return jsx.value;
  }

  const arrayNode = decodeArrayNode(node);
  if (Option.isSome(arrayNode)) {
    return Arr.map(arrayNode.value.elements, estreeToData);
  }

  const objectNode = decodeObjectNode(node);
  if (Option.isSome(objectNode)) {
    return readEstreeObject(objectNode.value.properties);
  }

  return null;
}

/** Converts ESTree ObjectExpression properties into a plain record. */
function readEstreeObject(properties: readonly unknown[]): UnknownRecord {
  return Rec.fromEntries(
    Arr.filterMap(properties, (property) =>
      Option.match(decodePropertyNode(property), {
        onNone: () => Result.failVoid,
        onSome: ({ key, value }) =>
          Result.succeed([
            key.type === "Identifier" ? key.name : String(key.value),
            estreeToData(value),
          ] as const),
      })
    )
  );
}

/** Extracts semantic text and LaTeX math from a JSXFragment or JSXElement node. */
function readJsxNodeText(node: unknown): Option.Option<string> {
  const fragment = decodeJsxFragment(node);
  if (Option.isSome(fragment)) {
    return Option.some(
      Arr.join(Arr.map(fragment.value.children, extractJsxChildText), "")
    );
  }

  const element = decodeJsxElement(node);
  if (Option.isSome(element)) {
    const { children, openingElement } = element.value;
    const name = openingElement.name.name;

    if (name === "InlineMath" || name === "BlockMath") {
      const math = readJsxStringAttribute(openingElement.attributes, "math");
      if (!math) {
        return Option.some("");
      }
      return Option.some(
        name === "InlineMath"
          ? `$$${math}$$`
          : `\n\`\`\`math\n${math.trim()}\n\`\`\`\n`
      );
    }

    return Option.some(Arr.join(Arr.map(children, extractJsxChildText), ""));
  }

  return Option.none();
}

/** Extracts text from one child of a JSXFragment or JSXElement. */
function extractJsxChildText(child: unknown): string {
  const text = decodeJsxText(child);
  if (Option.isSome(text)) {
    return text.value.value;
  }

  const container = decodeJsxContainer(child);
  if (Option.isSome(container)) {
    return extractJsxContainerText(container.value.expression);
  }

  return Option.getOrElse(readJsxNodeText(child), () => "");
}

/** Extracts inline text from a JSXExpressionContainer expression. */
function extractJsxContainerText(expression: unknown): string {
  const literal = decodeLiteral(expression);
  if (
    Option.isSome(literal) &&
    (typeof literal.value.value === "string" ||
      typeof literal.value.value === "number")
  ) {
    return String(literal.value.value);
  }

  const template = decodeStaticTemplate(expression);
  if (Option.isSome(template)) {
    return template.value.quasis[0].value.cooked;
  }

  return Option.getOrElse(readJsxNodeText(expression), () => "");
}

/** Reads a named string attribute from a JSXOpeningElement's attributes array. */
function readJsxStringAttribute(
  attributes: readonly unknown[],
  name: string
): string {
  const matched = Arr.head(
    Arr.filterMap(attributes, (attribute) =>
      Option.match(decodeJsxAttribute(attribute), {
        onNone: () => Result.failVoid,
        onSome: (attr) =>
          attr.name.name === name
            ? Result.succeed(attr.value)
            : Result.failVoid,
      })
    )
  );

  if (Option.isNone(matched)) {
    return "";
  }

  const literal = decodeLiteral(matched.value);
  if (Option.isSome(literal) && typeof literal.value.value === "string") {
    return literal.value.value;
  }

  const container = decodeJsxContainer(matched.value);
  if (Option.isSome(container)) {
    return extractJsxContainerText(container.value.expression);
  }

  return "";
}
