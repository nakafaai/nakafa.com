import {
  NAKAFA_MCP_ENDPOINT,
  NAKAFA_MCP_PROTOCOL_VERSION,
  NAKAFA_PUBLIC_API_PATH,
} from "@repo/contents/agent/constants";
import { Console, Effect, Layer, MutableRef, Schema } from "effect";
import {
  CliConfig,
  CliError,
  CliOutput,
  Command,
  GlobalFlag,
} from "effect/cli";
import { requestNakafaApi } from "#cli/client";
import type { CliCommand, CliRequest } from "#cli/command/spec";
import { makeCliCommand } from "#cli/command/tree";
import { makeInvocationError } from "#cli/error";
import { writeJson } from "#cli/output";
import { loginSchool, logoutSchool, readSchool } from "#cli/school";

const INVOCATION_EXIT_CODE = 2;
const API_EXIT_CODE = 3;
const NETWORK_OR_SERVER_EXIT_CODE = 4;

const CliOptionsSchema = Schema.Struct({
  version: Schema.String,
});

type CliOptions = typeof CliOptionsSchema.Type;

/** Executes one CLI invocation and returns its stable process exit category. */
export const runCli = Effect.fn("NakafaCli.run")(function* (
  argv: readonly string[],
  options: CliOptions
) {
  return yield* executeCli(argv.length === 0 ? ["--help"] : argv, options).pipe(
    Effect.catchTags({
      ApiResponseError: (error) =>
        writeJson("stderr", error.problem, false).pipe(
          Effect.as(
            error.status >= 500 ? NETWORK_OR_SERVER_EXIT_CODE : API_EXIT_CODE
          )
        ),
      SchoolError: (error) =>
        writeJson(
          "stderr",
          { code: error.code, message: error.message },
          false
        ).pipe(Effect.as(API_EXIT_CODE)),
      InvocationError: (error) =>
        writeJson(
          "stderr",
          { code: "INVOCATION_ERROR", message: error.message },
          false
        ).pipe(Effect.as(INVOCATION_EXIT_CODE)),
      HttpResponseError: (error) =>
        writeJson(
          "stderr",
          {
            code: "HTTP_RESPONSE_ERROR",
            ...(error.retryAfter === undefined
              ? {}
              : { retry_after: error.retryAfter }),
            status: error.status,
          },
          false
        ).pipe(
          Effect.as(
            error.status >= 500 ? NETWORK_OR_SERVER_EXIT_CODE : API_EXIT_CODE
          )
        ),
      NetworkError: (error) =>
        writeJson(
          "stderr",
          { code: "NETWORK_ERROR", message: error.message },
          false
        ).pipe(Effect.as(NETWORK_OR_SERVER_EXIT_CODE)),
      ResponseDecodeError: (error) =>
        writeJson(
          "stderr",
          {
            code: "INVALID_SERVER_RESPONSE",
            message: error.message,
            status: error.status,
          },
          false
        ).pipe(Effect.as(NETWORK_OR_SERVER_EXIT_CODE)),
    })
  );
});

const executeCli = Effect.fn("NakafaCli.execute")(function* (
  argv: readonly string[],
  options: CliOptions
) {
  const command = makeCliCommand(executeRequest);
  const hostConsole = yield* Console.Console;
  const messages = MutableRef.make<readonly (readonly unknown[])[]>([]);
  // The native runner always renders help before a ShowHelp failure. Buffer
  // that output so invocation errors keep stdout empty for machine consumers.
  const commandConsole: Console.Console = Object.assign(
    Object.create(hostConsole),
    {
      log: (...args: readonly unknown[]) => {
        MutableRef.update(messages, (current) => [...current, args]);
      },
    }
  );
  const flushMessages = Effect.suspend(() => {
    const queued = MutableRef.get(messages);
    return Effect.forEach(queued, (message) => Console.log(...message), {
      discard: true,
    });
  });
  yield* Command.runWith(command, {
    renderErrors: false,
    version: options.version,
  })(argv).pipe(
    Effect.provide(cliRuntimeLayer),
    Effect.provideService(Console.Console, commandConsole),
    Effect.matchEffect({
      onFailure: (error) =>
        CliError.isCliError(error)
          ? error.pipe(makeInvocationError, Effect.fail)
          : Effect.fail(error),
      onSuccess: () => flushMessages,
    })
  );
  return 0;
});

const executeRequest = Effect.fn("NakafaCli.executeRequest")(function* (
  request: CliRequest
) {
  const output = yield* executeCommand(request);
  yield* writeJson("stdout", output, request.pretty);
});

function executeCommand(request: CliRequest) {
  const command = request.command;
  if (command.kind === "school-login") {
    return loginSchool(command.host);
  }
  if (command.kind === "school-logout") {
    return logoutSchool();
  }
  if (command.kind === "school-read") {
    return readSchool(command.read);
  }
  if (command.kind === "mcp") {
    return Effect.succeed({
      endpoint: NAKAFA_MCP_ENDPOINT,
      protocol_version: NAKAFA_MCP_PROTOCOL_VERSION,
      transport: "streamable-http",
    });
  }
  return requestNakafaApi({
    apiBase: request.apiBase,
    path: buildApiPath(command),
  });
}

function buildApiPath(
  command: Exclude<
    CliCommand,
    { kind: "mcp" | "school-login" | "school-logout" | "school-read" }
  >
) {
  if (command.kind === "get") {
    const query = new URLSearchParams({ ref: command.ref });
    return `${NAKAFA_PUBLIC_API_PATH}/content?${query}`;
  }
  if (command.kind === "taxonomy") {
    const query = new URLSearchParams();
    appendOptional(query, "locale", command.locale);
    return withQuery(`${NAKAFA_PUBLIC_API_PATH}/taxonomy`, query);
  }
  if (command.kind === "quran") {
    const query = new URLSearchParams();
    appendOptional(query, "from_verse", command.fromVerse);
    appendOptional(query, "to_verse", command.toVerse);
    appendOptional(query, "locale", command.locale);
    if (command.includeTafsir) {
      query.set("include_tafsir", "true");
    }
    return withQuery(`${NAKAFA_PUBLIC_API_PATH}/quran/${command.surah}`, query);
  }
  const query = new URLSearchParams({ query: command.query });
  appendOptional(query, "section", command.section);
  appendOptional(query, "locale", command.locale);
  appendOptional(query, "limit", command.limit);
  appendOptional(query, "offset", command.offset);
  return `${NAKAFA_PUBLIC_API_PATH}/search?${query}`;
}

const plainFormatter = CliOutput.defaultFormatter({ colors: false });
const cliOutputLayer = CliOutput.layer({
  ...plainFormatter,
  formatVersion: (_name, version) => version,
});
const cliRuntimeLayer = Layer.merge(
  CliConfig.layer({ builtIns: [GlobalFlag.Help, GlobalFlag.Version] }),
  cliOutputLayer
);

function appendOptional(
  query: URLSearchParams,
  name: string,
  value: number | string | undefined
) {
  if (value !== undefined) {
    query.set(name, String(value));
  }
}

function withQuery(path: string, query: URLSearchParams) {
  const source = query.toString();
  return source.length === 0 ? path : `${path}?${source}`;
}
