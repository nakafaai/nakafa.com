import type {
  NakafaAgentDataReadError,
  NakafaAgentInputError,
} from "@repo/contents/agent/errors";
import { JsonTextSchema } from "@repo/utilities/json";
import { Array as Arr, Cause, Effect, Option, Schema } from "effect";

type AgentToolError = NakafaAgentDataReadError | NakafaAgentInputError;
const McpToolErrorStructuredContentSchema = Schema.Struct({
  error: Schema.Struct({
    message: Schema.String,
    suggestions: Schema.Array(Schema.String).pipe(
      Schema.check(Schema.isMinLength(1))
    ),
  }),
});

/** Advertises both successful structured content and actionable tool errors. */
export function mcpToolOutputSchema<Success extends Schema.Constraint>(
  success: Success
) {
  return Schema.Union([success, McpToolErrorStructuredContentSchema]);
}

/** Turns one Nakafa tool program into the CallToolResult a client receives. */
export function runMcpTool<Output extends Readonly<Record<string, unknown>>>(
  program: Effect.Effect<Output, AgentToolError>,
  requestId: string
) {
  return program.pipe(
    Effect.matchCauseEffect({
      onFailure: (cause) => {
        const failure = Arr.findFirst(cause.reasons, Cause.isFailReason);
        if (Option.isSome(failure)) {
          return failure.value.error.pipe(toExpectedToolError, Effect.succeed);
        }
        return Effect.logError(
          "Unexpected Nakafa MCP tool failure.",
          cause
        ).pipe(
          Effect.annotateLogs({
            requestId,
          }),
          Effect.as(
            toMcpToolError("Nakafa MCP could not complete this request.", [
              `Retry later and include request ID ${requestId} with support.`,
            ])
          )
        );
      },
      onSuccess: toSuccessResult,
    })
  );
}

const JsonValue = Schema.fromJsonString(Schema.Json);

/**
 * Builds the successful result from the JSON text a client receives. The
 * structured content is decoded from that same text: Nakafa's output types have
 * optional fields that Schema.Json does not admit, and JSON encoding drops them
 * exactly as the wire does.
 */
const toSuccessResult = Effect.fn("agent.mcp.toSuccessResult")(function* (
  output: Readonly<Record<string, unknown>>
) {
  const text = yield* Schema.encodeUnknownEffect(JsonTextSchema)(output);
  return {
    content: [
      {
        text,
        type: "text" as const,
      },
    ],
    structuredContent: yield* Schema.decodeEffect(JsonValue)(text),
  };
}, Effect.orDie);

/** Builds the established structured MCP tool error shape. */
export function toMcpToolError(
  message: string,
  suggestions: readonly [string, ...string[]]
) {
  const structuredContent = {
    error: {
      message,
      suggestions: [...suggestions],
    },
  };
  return {
    content: [
      {
        text: Schema.encodeUnknownSync(JsonTextSchema)(structuredContent),
        type: "text" as const,
      },
    ],
    isError: true as const,
    structuredContent,
  };
}

/** Maps one expected domain failure to actionable public guidance. */
function toExpectedToolError(error: AgentToolError) {
  if (error._tag === "NakafaAgentInputError") {
    return toMcpToolError(error.message, [
      error.cause ??
        "Correct the tool arguments using the published input schema and retry.",
    ]);
  }
  return toMcpToolError(error.message, [
    "Retry later using the same documented arguments.",
  ]);
}
