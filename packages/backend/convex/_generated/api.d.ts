/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type { FunctionReference } from "convex/server";
import type { GenericId as Id } from "convex/values";

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: {
  access: {
    grants: {
      assign: FunctionReference<
        "mutation",
        "public",
        {
          personId: Id<"tenantPeople">;
          role:
            | "owner"
            | "admin"
            | "principal"
            | "deputy"
            | "teacher"
            | "counselor"
            | "staff"
            | "student"
            | "guardian"
            | "proctor"
            | "auditor"
            | "integration";
          scope:
            { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
          slug: string;
        },
        Id<"tenantGrants">
      >;
      change: FunctionReference<
        "mutation",
        "public",
        {
          grantId: Id<"tenantGrants">;
          role:
            | "owner"
            | "admin"
            | "principal"
            | "deputy"
            | "teacher"
            | "counselor"
            | "staff"
            | "student"
            | "guardian"
            | "proctor"
            | "auditor"
            | "integration";
          slug: string;
        },
        Id<"tenantGrants">
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            id: Id<"tenantGrants">;
            person: {
              email: string | null;
              id: Id<"tenantPeople">;
              name: string;
            };
            revocable: boolean;
            role: {
              key:
                | "owner"
                | "admin"
                | "principal"
                | "deputy"
                | "teacher"
                | "counselor"
                | "staff"
                | "student"
                | "guardian"
                | "proctor"
                | "auditor"
                | "integration";
              kind: "builtin";
            };
            scope:
              { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      revoke: FunctionReference<
        "mutation",
        "public",
        { grantId: Id<"tenantGrants">; slug: string },
        null
      >;
    };
  };
  auth: {
    core: {
      completeSignInWithGoogle: FunctionReference<
        "mutation",
        "public",
        { code: string; state: string },
        | {
            status: "complete";
            tokens: {
              accessToken: string;
              refreshToken: string;
              refreshTokenExpiresAt: number;
              userId: string;
            };
          }
        | { status: "error"; userError: { error: "INVALID_CODE" } }
      >;
      isAuthenticated: FunctionReference<"query", "public", {}, boolean>;
      refreshSession: FunctionReference<
        "mutation",
        "public",
        { refreshToken: string },
        | {
            kind: "rotated";
            tokens: {
              accessToken: string;
              refreshToken: string;
              refreshTokenExpiresAt: number;
              userId: string;
            };
          }
        | { kind: "noSession" }
      >;
      signInWithUsernamePassword: FunctionReference<
        "mutation",
        "public",
        { password: string; username: string },
        | {
            status: "complete";
            tokens: {
              accessToken: string;
              refreshToken: string;
              refreshTokenExpiresAt: number;
              userId: string;
            };
          }
        | {
            status: "error";
            userError:
              | { error: "PASSWORD_TOO_SHORT"; minimumLength: number }
              | { error: "PASSWORD_TOO_LONG"; maximumLength: number }
              | { error: "PASSWORD_HAS_SURROUNDING_WHITESPACE" }
              | { error: "INVALID_CREDENTIALS" }
              | { error: "RATE_LIMITED"; retryAfterMs: number }
              | { error: "USER_NOT_FOUND" };
          }
      >;
      signOut: FunctionReference<
        "mutation",
        "public",
        { refreshToken: string },
        null
      >;
      startSignInWithGoogle: FunctionReference<
        "mutation",
        "public",
        { redirectTo: string },
        { redirect: string; state: string }
      >;
    };
    deletion: {
      deleteAccount: FunctionReference<"mutation", "public", {}, null>;
    };
    grant: {
      authorize: FunctionReference<
        "mutation",
        "public",
        { clientId: string; codeChallenge: string; redirectUri: string },
        { code: string }
      >;
      describe: FunctionReference<
        "query",
        "public",
        { clientId: string },
        { name: string; redirect: string | null } | null
      >;
      exchange: FunctionReference<
        "mutation",
        "public",
        {
          clientId: string;
          code: string;
          codeVerifier: string;
          redirectUri: string;
        },
        | {
            outcome: "issued";
            tokens: {
              access_token: string;
              expires_in: number;
              refresh_token: string;
              scope: string;
              token_type: "Bearer";
            };
          }
        | {
            error: "invalid_grant";
            error_description: string;
            outcome: "refused";
          }
      >;
      list: FunctionReference<
        "query",
        "public",
        {},
        Array<{ grantId: Id<"agentGrants">; name: string; refreshedAt: number }>
      >;
      refresh: FunctionReference<
        "mutation",
        "public",
        { clientId: string; refreshToken: string },
        | {
            outcome: "issued";
            tokens: {
              access_token: string;
              expires_in: number;
              refresh_token: string;
              scope: string;
              token_type: "Bearer";
            };
          }
        | {
            error: "invalid_grant";
            error_description: string;
            outcome: "refused";
          }
      >;
      register: FunctionReference<
        "mutation",
        "public",
        { name: string; redirectUris: Array<string> },
        { clientId: Id<"agentClients"> }
      >;
      revoke: FunctionReference<
        "mutation",
        "public",
        { grantId: Id<"agentGrants"> },
        null
      >;
    };
    queries: {
      getCurrentUser: FunctionReference<
        "query",
        "public",
        {},
        {
          appUser: {
            _creationTime: number;
            _id: Id<"users">;
            bio?: string;
            credits: number;
            creditsResetAt: number;
            deletedAt?: number;
            deletionCleanupStartedAt?: number;
            email: string;
            image?: string;
            mascot: string;
            name: string;
            picture?: "animal" | "photo";
            plan: "free" | "pro";
            planCreditGrantId?: Id<"creditTransactions">;
            role?: "teacher" | "student" | "parent" | "administrator";
            username?: string;
          };
        } | null
      >;
      getUserById: FunctionReference<
        "query",
        "public",
        { userId: Id<"users"> },
        {
          image?: string;
          mascot: string;
          name: string;
          picture?: "animal" | "photo";
        } | null
      >;
    };
    school: {
      signIn: FunctionReference<
        "mutation",
        "public",
        { loginName: string; password: string; slug: string },
        | {
            status: "complete";
            tokens: {
              accessToken: string;
              refreshToken: string;
              refreshTokenExpiresAt: number;
              userId: string;
            };
          }
        | { status: "error"; userError: { error: "INVALID_CREDENTIALS" } }
      >;
    };
  };
  billing: {
    polar: {
      school: {
        checkout: FunctionReference<
          "action",
          "public",
          {
            locale: "en" | "id" | "de" | "ms";
            offer: "school.seat.month" | "school.seat.year";
            slug: string;
          },
          { url: string }
        >;
      };
    };
    queries: {
      overview: FunctionReference<
        "query",
        "public",
        {},
        {
          credits: {
            allowance: number;
            balance: number;
            lots: { balance: number; expiresAt: number | null };
            pool: {
              allowance: number;
              balance: number;
              resetAt: number;
            } | null;
            resetAt: number;
          };
          hasPayments: boolean;
          pass: { endsAt: number } | null;
          plan: "free" | "pro";
          subscription: {
            cancelAtPeriodEnd: boolean;
            currentPeriodEnd: number | null;
            currentPeriodStart: number;
            offer:
              | "pro.monthly"
              | "pro.yearly"
              | "pro.pass.1"
              | "pro.pass.3"
              | "pro.pass.12"
              | "pro.topup"
              | "school.invoice"
              | "school.seat.month"
              | "school.seat.semester"
              | "school.seat.year";
            rail: "polar" | "xendit";
            status: "pending" | "active" | "pastDue" | "canceled" | "ended";
          } | null;
        }
      >;
      payments: FunctionReference<
        "query",
        "public",
        {},
        Array<{
          amount: number;
          currency: "EUR" | "IDR" | "MYR" | "USD";
          id: Id<"billingPayments">;
          kind: "cycle" | "pass" | "invoice" | "credits";
          paidAt: number;
          rail: "polar" | "xendit";
        }>
      >;
      proOffers: FunctionReference<
        "query",
        "public",
        { currency: "EUR" | "IDR" | "MYR" | "USD" },
        Array<{
          amount: number;
          currency: "EUR" | "IDR" | "MYR" | "USD";
          interval: "month" | "pass" | "year";
          months: number;
          offer: "pro.monthly" | "pro.pass.1" | "pro.pass.3" | "pro.pass.12";
        }>
      >;
    };
    receipts: {
      download: FunctionReference<
        "action",
        "public",
        { locale: "en" | "id" | "de" | "ms"; paymentId: Id<"billingPayments"> },
        { base64: string; name: string }
      >;
      school: FunctionReference<
        "action",
        "public",
        { locale: "en" | "id" | "de" | "ms"; number: string; slug: string },
        { base64: string; name: string }
      >;
    };
    school: {
      invoice: FunctionReference<
        "query",
        "public",
        { locale: "en" | "id" | "de" | "ms"; number: string; slug: string },
        {
          buyer: { email: string | null; name: string };
          dueOn: string | null;
          issuedOn: string;
          lines: Array<{ amount: string; description: string }>;
          locale: "en" | "id" | "de" | "ms";
          number: string;
          paidWith: string | null;
          status: "open" | "paid" | "void";
          total: string;
        } | null
      >;
      overview: FunctionReference<
        "query",
        "public",
        { slug: string },
        {
          accounts: { limit: number; used: number };
          currency: "EUR" | "IDR" | "MYR" | "USD";
          driveBytes: number;
          invoices: Array<{
            accounts: number;
            currency: "EUR" | "IDR" | "MYR" | "USD";
            dueAt: number;
            number: string;
            paymentLink: string | null;
            periodEnd: number;
            periodStart: number;
            status: "draft" | "open" | "paid" | "void";
            total: number;
          }>;
          plan:
            | { endsAt: number; kind: "trial" }
            | {
                added: number;
                credits: { capacity: number; used: number };
                kind: "pro" | "max";
                period: { end: number; months: 1 | 3 | 6 | 12; start: number };
              }
            | {
                credits: { capacity: number; used: number };
                kind: "school";
                validTo: number;
              };
          rail: "polar" | "xendit";
          tenantId: Id<"tenants">;
        }
      >;
      pay: FunctionReference<
        "mutation",
        "public",
        {
          order:
            | {
                accounts: number;
                kind: "plan";
                months: 1 | 3 | 6 | 12;
                plan: "pro" | "max";
              }
            | { accounts: number; kind: "accounts" };
          slug: string;
        },
        { number: string }
      >;
    };
    sessions: {
      generateCheckoutLink: FunctionReference<
        "action",
        "public",
        {
          currency: "EUR" | "IDR" | "MYR" | "USD";
          locale: "en" | "id" | "de" | "ms";
          offer: "pro.monthly" | "pro.pass.1" | "pro.pass.3" | "pro.pass.12";
          successUrl: string;
        },
        { url: string }
      >;
      generateCustomerPortalUrl: FunctionReference<
        "action",
        "public",
        {},
        { url: string }
      >;
      generateTopupCheckoutLink: FunctionReference<
        "action",
        "public",
        {
          currency: "EUR" | "IDR" | "MYR" | "USD";
          locale: "en" | "id" | "de" | "ms";
          successUrl: string;
        },
        { url: string }
      >;
    };
    xendit: {
      cancel: {
        cancelPlan: FunctionReference<"mutation", "public", {}, null>;
      };
    };
  };
  chats: {
    mutations: {
      deleteChat: FunctionReference<
        "mutation",
        "public",
        { chatId: Id<"chats"> },
        null
      >;
      updateChatTitle: FunctionReference<
        "mutation",
        "public",
        { chatId: Id<"chats">; title: string },
        Id<"chats">
      >;
      updateChatVisibility: FunctionReference<
        "mutation",
        "public",
        { chatId: Id<"chats">; visibility: "private" | "public" },
        Id<"chats">
      >;
    };
    queries: {
      getChat: FunctionReference<
        "query",
        "public",
        { chatId: Id<"chats">; shareToken?: string },
        {
          _creationTime: number;
          _id: Id<"chats">;
          activeTurnId?: Id<"ninaTurns">;
          threadId: string;
          title?: string;
          type: "study";
          updatedAt: number;
          userId?: Id<"users">;
          visibility: "private" | "public";
        }
      >;
      getChatTitle: FunctionReference<
        "query",
        "public",
        { chatId: string },
        { title: string | null } | null
      >;
      getOwnChats: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          q?: string;
          type?: "study";
          visibility?: "private" | "public";
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            _creationTime: number;
            _id: Id<"chats">;
            activeTurnId?: Id<"ninaTurns">;
            threadId: string;
            title?: string;
            type: "study";
            updatedAt: number;
            userId?: Id<"users">;
            visibility: "private" | "public";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      getShareToken: FunctionReference<
        "query",
        "public",
        { chatId: Id<"chats"> },
        string | null
      >;
    };
  };
  classroom: {
    classes: {
      archive: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; slug: string },
        {
          cohortId: Id<"tenantCohorts">;
          id: Id<"classes">;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
          status: "active" | "archived";
          subject?: string;
        }
      >;
      changeSubject: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; slug: string; subject: string },
        {
          cohortId: Id<"tenantCohorts">;
          id: Id<"classes">;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
          status: "active" | "archived";
          subject?: string;
        }
      >;
      create: FunctionReference<
        "mutation",
        "public",
        { cohortId: Id<"tenantCohorts">; slug: string; subject?: string },
        {
          cohortId: Id<"tenantCohorts">;
          id: Id<"classes">;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
          status: "active" | "archived";
          subject?: string;
        }
      >;
      get: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        {
          cohortId: Id<"tenantCohorts">;
          id: Id<"classes">;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
          status: "active" | "archived";
          subject?: string;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          periodId: Id<"tenantPeriods">;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            cohortId: Id<"tenantCohorts">;
            id: Id<"classes">;
            name: string;
            periodId: Id<"tenantPeriods">;
            slug: string;
            status: "active" | "archived";
            subject?: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      mine: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          cohortId: Id<"tenantCohorts">;
          id: Id<"classes">;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
          status: "active" | "archived";
          subject?: string;
        }>
      >;
      rename: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; name: string; slug: string },
        {
          cohortId: Id<"tenantCohorts">;
          id: Id<"classes">;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
          status: "active" | "archived";
          subject?: string;
        }
      >;
      resolve: FunctionReference<
        "query",
        "public",
        { classSlug: string; slug: string },
        {
          can: Array<
            | "class.manage"
            | "class.view"
            | "forum.manage"
            | "forum.post"
            | "forum.read"
            | "library.manage"
            | "post.publish"
            | "task.manage"
            | "task.submit"
            | "grade.enter"
            | "grade.import"
            | "grade.list"
            | "insight.teach"
            | "insight.view"
          >;
          cohortId: Id<"tenantCohorts">;
          id: Id<"classes">;
          name: string;
          opens: boolean;
          periodId: Id<"tenantPeriods">;
          slug: string;
          status: "active" | "archived";
          subject?: string;
        }
      >;
      restore: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; slug: string },
        {
          cohortId: Id<"tenantCohorts">;
          id: Id<"classes">;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
          status: "active" | "archived";
          subject?: string;
        }
      >;
      teachers: FunctionReference<
        "query",
        "public",
        {
          classIds: Array<Id<"classes">>;
          periodId: Id<"tenantPeriods">;
          slug: string;
        },
        Array<{ classId: Id<"classes">; names: Array<string> }>
      >;
    };
    folders: {
      add: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          clientKey: string;
          name: string;
          parentId: Id<"classroomFolders"> | null;
          slug: string;
        },
        {
          author: string;
          clientKey: string;
          createdAt: number;
          id: Id<"classroomFolders">;
          name: string;
          parentId: Id<"classroomFolders"> | null;
          starred: boolean;
          trashedAt: number | null;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        Array<{
          author: string;
          clientKey: string;
          createdAt: number;
          id: Id<"classroomFolders">;
          name: string;
          parentId: Id<"classroomFolders"> | null;
          starred: boolean;
          trashedAt: number | null;
        }>
      >;
      move: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          folderId: Id<"classroomFolders">;
          parentId: Id<"classroomFolders"> | null;
          slug: string;
        },
        null
      >;
      purge: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          folderId: Id<"classroomFolders">;
          slug: string;
        },
        null
      >;
      rename: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          folderId: Id<"classroomFolders">;
          name: string;
          slug: string;
        },
        null
      >;
      restore: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          folderId: Id<"classroomFolders">;
          slug: string;
        },
        null
      >;
      trash: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          folderId: Id<"classroomFolders">;
          slug: string;
        },
        null
      >;
    };
    forum: {
      channels: {
        add: FunctionReference<
          "mutation",
          "public",
          { classId: Id<"classes">; name: string; slug: string },
          {
            archived: boolean;
            id: Id<"classroomChannels">;
            kind: "general" | "topic";
            last: {
              at: number;
              author: string;
              media: "document" | "image" | "poll" | null;
              mine: boolean;
              text: string | null;
            } | null;
            name: string;
            unread: boolean;
          }
        >;
        archive: FunctionReference<
          "mutation",
          "public",
          {
            archived: boolean;
            channelId: Id<"classroomChannels">;
            classId: Id<"classes">;
            slug: string;
          },
          null
        >;
        list: FunctionReference<
          "query",
          "public",
          {
            classId: Id<"classes">;
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            slug: string;
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              archived: boolean;
              id: Id<"classroomChannels">;
              kind: "general" | "topic";
              last: {
                at: number;
                author: string;
                media: "document" | "image" | "poll" | null;
                mine: boolean;
                text: string | null;
              } | null;
              name: string;
              unread: boolean;
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          }
        >;
        remove: FunctionReference<
          "mutation",
          "public",
          {
            channelId: Id<"classroomChannels">;
            classId: Id<"classes">;
            slug: string;
          },
          null
        >;
        rename: FunctionReference<
          "mutation",
          "public",
          {
            channelId: Id<"classroomChannels">;
            classId: Id<"classes">;
            name: string;
            slug: string;
          },
          null
        >;
      };
      files: {
        canAttach: FunctionReference<
          "query",
          "public",
          { classId: Id<"classes">; slug: string },
          { authorId: Id<"tenantPeople"> }
        >;
        register: FunctionReference<
          "action",
          "public",
          {
            classId: Id<"classes">;
            fileId: Id<"bucketFiles">;
            height: number | null;
            name: string;
            slug: string;
            thumbnailId: Id<"bucketFiles"> | null;
            width: number | null;
          },
          {
            byteSize: number;
            id: Id<"classroomUploads">;
            kind: "document" | "image";
          }
        >;
        reserve: FunctionReference<
          "mutation",
          "public",
          {
            byteSize: number;
            classId: Id<"classes">;
            contentType: string;
            slug: string;
          },
          { address: string; fileId: Id<"bucketFiles"> }
        >;
        withdraw: FunctionReference<
          "mutation",
          "public",
          {
            classId: Id<"classes">;
            slug: string;
            uploadId: Id<"classroomUploads">;
          },
          null
        >;
      };
      messages: {
        edit: FunctionReference<
          "mutation",
          "public",
          {
            classId: Id<"classes">;
            messageId: Id<"classroomMessages">;
            slug: string;
            text: string;
          },
          {
            attachments: Array<{
              address: string | null;
              byteSize: number;
              height: number | null;
              kind: "document" | "image";
              name: string;
              thumbnail: string | null;
              width: number | null;
            }>;
            author: {
              id: Id<"tenantPeople">;
              mascot: string;
              name: string;
              nina: boolean;
              photo: string | null;
            };
            clientKey: string;
            createdAt: number;
            discussion: {
              lastReplyAt: number | null;
              number: number;
              repliers: Array<{
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              }>;
              replies: number;
              title: string;
              unread: boolean;
            } | null;
            editedAt: number | null;
            id: Id<"classroomMessages">;
            mentions: Array<
              | { _tag: "person"; id: Id<"tenantPeople">; name: string }
              | { _tag: "everyone" }
              | { _tag: "nina" }
            >;
            mine: boolean;
            poll: {
              multiple: boolean;
              options: Array<string>;
              question: string;
            } | null;
            text: string | null;
          }
        >;
        hide: FunctionReference<
          "mutation",
          "public",
          {
            classId: Id<"classes">;
            messageId: Id<"classroomMessages">;
            slug: string;
          },
          {
            attachments: Array<{
              address: string | null;
              byteSize: number;
              height: number | null;
              kind: "document" | "image";
              name: string;
              thumbnail: string | null;
              width: number | null;
            }>;
            author: {
              id: Id<"tenantPeople">;
              mascot: string;
              name: string;
              nina: boolean;
              photo: string | null;
            };
            clientKey: string;
            createdAt: number;
            discussion: {
              lastReplyAt: number | null;
              number: number;
              repliers: Array<{
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              }>;
              replies: number;
              title: string;
              unread: boolean;
            } | null;
            editedAt: number | null;
            id: Id<"classroomMessages">;
            mentions: Array<
              | { _tag: "person"; id: Id<"tenantPeople">; name: string }
              | { _tag: "everyone" }
              | { _tag: "nina" }
            >;
            mine: boolean;
            poll: {
              multiple: boolean;
              options: Array<string>;
              question: string;
            } | null;
            text: string | null;
          }
        >;
        page: FunctionReference<
          "query",
          "public",
          {
            channelId: Id<"classroomChannels">;
            classId: Id<"classes">;
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            slug: string;
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              attachments: Array<{
                address: string | null;
                byteSize: number;
                height: number | null;
                kind: "document" | "image";
                name: string;
                thumbnail: string | null;
                width: number | null;
              }>;
              author: {
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              };
              clientKey: string;
              createdAt: number;
              discussion: {
                lastReplyAt: number | null;
                number: number;
                repliers: Array<{
                  id: Id<"tenantPeople">;
                  mascot: string;
                  name: string;
                  nina: boolean;
                  photo: string | null;
                }>;
                replies: number;
                title: string;
                unread: boolean;
              } | null;
              editedAt: number | null;
              id: Id<"classroomMessages">;
              mentions: Array<
                | { _tag: "person"; id: Id<"tenantPeople">; name: string }
                | { _tag: "everyone" }
                | { _tag: "nina" }
              >;
              mine: boolean;
              poll: {
                multiple: boolean;
                options: Array<string>;
                question: string;
              } | null;
              text: string | null;
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          }
        >;
        send: FunctionReference<
          "mutation",
          "public",
          {
            attachments: Array<Id<"classroomUploads">>;
            channelId: Id<"classroomChannels">;
            classId: Id<"classes">;
            clientKey: string;
            mentions: Array<
              | { _tag: "person"; id: Id<"tenantPeople"> }
              | { _tag: "everyone" }
              | { _tag: "nina" }
            >;
            poll: {
              multiple: boolean;
              options: Array<string>;
              question: string;
            } | null;
            slug: string;
            text: string;
          },
          {
            attachments: Array<{
              address: string | null;
              byteSize: number;
              height: number | null;
              kind: "document" | "image";
              name: string;
              thumbnail: string | null;
              width: number | null;
            }>;
            author: {
              id: Id<"tenantPeople">;
              mascot: string;
              name: string;
              nina: boolean;
              photo: string | null;
            };
            clientKey: string;
            createdAt: number;
            discussion: {
              lastReplyAt: number | null;
              number: number;
              repliers: Array<{
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              }>;
              replies: number;
              title: string;
              unread: boolean;
            } | null;
            editedAt: number | null;
            id: Id<"classroomMessages">;
            mentions: Array<
              | { _tag: "person"; id: Id<"tenantPeople">; name: string }
              | { _tag: "everyone" }
              | { _tag: "nina" }
            >;
            mine: boolean;
            poll: {
              multiple: boolean;
              options: Array<string>;
              question: string;
            } | null;
            text: string | null;
          }
        >;
      };
      people: {
        list: FunctionReference<
          "query",
          "public",
          { classId: Id<"classes">; slug: string },
          Array<{ id: Id<"tenantPeople">; name: string }>
        >;
      };
      reads: {
        get: FunctionReference<
          "query",
          "public",
          {
            classId: Id<"classes">;
            place:
              | { _tag: "channel"; channelId: Id<"classroomChannels"> }
              | { _tag: "discussion"; number: number };
            slug: string;
          },
          { at: number | null }
        >;
        mark: FunctionReference<
          "mutation",
          "public",
          {
            at: number;
            classId: Id<"classes">;
            place:
              | { _tag: "channel"; channelId: Id<"classroomChannels"> }
              | { _tag: "discussion"; number: number };
            slug: string;
          },
          { at: number | null }
        >;
      };
      tallies: {
        react: FunctionReference<
          "mutation",
          "public",
          {
            classId: Id<"classes">;
            emoji: string;
            messageId: Id<"classroomMessages">;
            slug: string;
          },
          null
        >;
        since: FunctionReference<
          "query",
          "public",
          {
            classId: Id<"classes">;
            place:
              | { _tag: "channel"; channelId: Id<"classroomChannels"> }
              | { _tag: "discussion"; number: number };
            since: number;
            slug: string;
          },
          Array<{
            messageId: Id<"classroomMessages">;
            reactions: Array<{ count: number; emoji: string; mine: boolean }>;
            votes: Array<{ count: number; mine: boolean; option: number }>;
          }>
        >;
        vote: FunctionReference<
          "mutation",
          "public",
          {
            classId: Id<"classes">;
            messageId: Id<"classroomMessages">;
            options: Array<number>;
            slug: string;
          },
          null
        >;
      };
      threads: {
        archive: FunctionReference<
          "mutation",
          "public",
          { classId: Id<"classes">; number: number; slug: string },
          null
        >;
        get: FunctionReference<
          "query",
          "public",
          { classId: Id<"classes">; number: number; slug: string },
          {
            channelId: Id<"classroomChannels">;
            discussion: {
              lastReplyAt: number | null;
              number: number;
              repliers: Array<{
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              }>;
              replies: number;
              title: string;
              unread: boolean;
            };
            id: Id<"classroomThreads">;
            opening: {
              attachments: Array<{
                address: string | null;
                byteSize: number;
                height: number | null;
                kind: "document" | "image";
                name: string;
                thumbnail: string | null;
                width: number | null;
              }>;
              author: {
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              };
              clientKey: string;
              createdAt: number;
              discussion: {
                lastReplyAt: number | null;
                number: number;
                repliers: Array<{
                  id: Id<"tenantPeople">;
                  mascot: string;
                  name: string;
                  nina: boolean;
                  photo: string | null;
                }>;
                replies: number;
                title: string;
                unread: boolean;
              } | null;
              editedAt: number | null;
              id: Id<"classroomMessages">;
              mentions: Array<
                | { _tag: "person"; id: Id<"tenantPeople">; name: string }
                | { _tag: "everyone" }
                | { _tag: "nina" }
              >;
              mine: boolean;
              poll: {
                multiple: boolean;
                options: Array<string>;
                question: string;
              } | null;
              text: string | null;
            };
          }
        >;
        list: FunctionReference<
          "query",
          "public",
          {
            archived?: boolean;
            classId: Id<"classes">;
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            slug: string;
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              archived: boolean;
              channelId: Id<"classroomChannels">;
              discussion: {
                lastReplyAt: number | null;
                number: number;
                repliers: Array<{
                  id: Id<"tenantPeople">;
                  mascot: string;
                  name: string;
                  nina: boolean;
                  photo: string | null;
                }>;
                replies: number;
                title: string;
                unread: boolean;
              };
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          }
        >;
        open: FunctionReference<
          "mutation",
          "public",
          {
            channelId: Id<"classroomChannels">;
            classId: Id<"classes">;
            clientKey: string;
            mentions: Array<
              | { _tag: "person"; id: Id<"tenantPeople"> }
              | { _tag: "everyone" }
              | { _tag: "nina" }
            >;
            slug: string;
            text: string;
            title: string;
          },
          {
            channelId: Id<"classroomChannels">;
            discussion: {
              lastReplyAt: number | null;
              number: number;
              repliers: Array<{
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              }>;
              replies: number;
              title: string;
              unread: boolean;
            };
            id: Id<"classroomThreads">;
            opening: {
              attachments: Array<{
                address: string | null;
                byteSize: number;
                height: number | null;
                kind: "document" | "image";
                name: string;
                thumbnail: string | null;
                width: number | null;
              }>;
              author: {
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              };
              clientKey: string;
              createdAt: number;
              discussion: {
                lastReplyAt: number | null;
                number: number;
                repliers: Array<{
                  id: Id<"tenantPeople">;
                  mascot: string;
                  name: string;
                  nina: boolean;
                  photo: string | null;
                }>;
                replies: number;
                title: string;
                unread: boolean;
              } | null;
              editedAt: number | null;
              id: Id<"classroomMessages">;
              mentions: Array<
                | { _tag: "person"; id: Id<"tenantPeople">; name: string }
                | { _tag: "everyone" }
                | { _tag: "nina" }
              >;
              mine: boolean;
              poll: {
                multiple: boolean;
                options: Array<string>;
                question: string;
              } | null;
              text: string | null;
            };
          }
        >;
        rename: FunctionReference<
          "mutation",
          "public",
          {
            classId: Id<"classes">;
            number: number;
            slug: string;
            title: string;
          },
          null
        >;
        replies: FunctionReference<
          "query",
          "public",
          {
            classId: Id<"classes">;
            number: number;
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            slug: string;
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              attachments: Array<{
                address: string | null;
                byteSize: number;
                height: number | null;
                kind: "document" | "image";
                name: string;
                thumbnail: string | null;
                width: number | null;
              }>;
              author: {
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              };
              clientKey: string;
              createdAt: number;
              discussion: {
                lastReplyAt: number | null;
                number: number;
                repliers: Array<{
                  id: Id<"tenantPeople">;
                  mascot: string;
                  name: string;
                  nina: boolean;
                  photo: string | null;
                }>;
                replies: number;
                title: string;
                unread: boolean;
              } | null;
              editedAt: number | null;
              id: Id<"classroomMessages">;
              mentions: Array<
                | { _tag: "person"; id: Id<"tenantPeople">; name: string }
                | { _tag: "everyone" }
                | { _tag: "nina" }
              >;
              mine: boolean;
              poll: {
                multiple: boolean;
                options: Array<string>;
                question: string;
              } | null;
              text: string | null;
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          }
        >;
        reply: FunctionReference<
          "mutation",
          "public",
          {
            attachments: Array<Id<"classroomUploads">>;
            classId: Id<"classes">;
            clientKey: string;
            mentions: Array<
              | { _tag: "person"; id: Id<"tenantPeople"> }
              | { _tag: "everyone" }
              | { _tag: "nina" }
            >;
            number: number;
            slug: string;
            text: string;
          },
          {
            attachments: Array<{
              address: string | null;
              byteSize: number;
              height: number | null;
              kind: "document" | "image";
              name: string;
              thumbnail: string | null;
              width: number | null;
            }>;
            author: {
              id: Id<"tenantPeople">;
              mascot: string;
              name: string;
              nina: boolean;
              photo: string | null;
            };
            clientKey: string;
            createdAt: number;
            discussion: {
              lastReplyAt: number | null;
              number: number;
              repliers: Array<{
                id: Id<"tenantPeople">;
                mascot: string;
                name: string;
                nina: boolean;
                photo: string | null;
              }>;
              replies: number;
              title: string;
              unread: boolean;
            } | null;
            editedAt: number | null;
            id: Id<"classroomMessages">;
            mentions: Array<
              | { _tag: "person"; id: Id<"tenantPeople">; name: string }
              | { _tag: "everyone" }
              | { _tag: "nina" }
            >;
            mine: boolean;
            poll: {
              multiple: boolean;
              options: Array<string>;
              question: string;
            } | null;
            text: string | null;
          }
        >;
        restore: FunctionReference<
          "mutation",
          "public",
          { classId: Id<"classes">; number: number; slug: string },
          null
        >;
        start: FunctionReference<
          "mutation",
          "public",
          {
            classId: Id<"classes">;
            messageId: Id<"classroomMessages">;
            slug: string;
          },
          { number: number }
        >;
      };
    };
    library: {
      addLink: FunctionReference<
        "mutation",
        "public",
        {
          address: string;
          classId: Id<"classes">;
          clientKey: string;
          folderId: Id<"classroomFolders"> | null;
          slug: string;
          title: string;
        },
        {
          address: string | null;
          author: string;
          byteSize: number | null;
          clientKey: string;
          createdAt: number;
          folderId: Id<"classroomFolders"> | null;
          id: Id<"classroomLibrary">;
          kind: "link" | "pdf" | "image";
          starred: boolean;
          title: string;
          trashedAt: number | null;
        }
      >;
      canAdd: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        { authorId: Id<"tenantPeople"> }
      >;
      edit: FunctionReference<
        "mutation",
        "public",
        {
          address: string | null;
          classId: Id<"classes">;
          folderId: Id<"classroomFolders"> | null;
          itemId: Id<"classroomLibrary">;
          slug: string;
          title: string;
        },
        null
      >;
      importDrive: FunctionReference<
        "action",
        "public",
        {
          classId: Id<"classes">;
          clientKey: string;
          fileId: string;
          folderId: Id<"classroomFolders"> | null;
          slug: string;
          title: string;
        },
        { id: Id<"classroomLibrary"> }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          classId: Id<"classes">;
          folderId: Id<"classroomFolders"> | null;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            address: string | null;
            author: string;
            byteSize: number | null;
            clientKey: string;
            createdAt: number;
            folderId: Id<"classroomFolders"> | null;
            id: Id<"classroomLibrary">;
            kind: "link" | "pdf" | "image";
            starred: boolean;
            title: string;
            trashedAt: number | null;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      move: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          folderId: Id<"classroomFolders"> | null;
          itemId: Id<"classroomLibrary">;
          slug: string;
        },
        null
      >;
      open: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          download: boolean;
          itemId: Id<"classroomLibrary">;
          slug: string;
        },
        string
      >;
      purge: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          itemId: Id<"classroomLibrary">;
          slug: string;
        },
        null
      >;
      register: FunctionReference<
        "action",
        "public",
        {
          classId: Id<"classes">;
          slug: string;
          uploadId: Id<"classroomLibraryUploads">;
        },
        { id: Id<"classroomLibrary"> }
      >;
      reserve: FunctionReference<
        "mutation",
        "public",
        {
          byteSize: number;
          classId: Id<"classes">;
          clientKey: string;
          contentType:
            | "image/png"
            | "image/jpeg"
            | "image/webp"
            | "image/gif"
            | "application/pdf";
          folderId: Id<"classroomFolders"> | null;
          slug: string;
          title: string;
        },
        { address: string; uploadId: Id<"classroomLibraryUploads"> }
      >;
      restore: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          itemId: Id<"classroomLibrary">;
          slug: string;
        },
        null
      >;
      search: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string; text: string },
        Array<{
          address: string | null;
          author: string;
          byteSize: number | null;
          clientKey: string;
          createdAt: number;
          folderId: Id<"classroomFolders"> | null;
          id: Id<"classroomLibrary">;
          kind: "link" | "pdf" | "image";
          starred: boolean;
          title: string;
          trashedAt: number | null;
        }>
      >;
      star: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          slug: string;
          starred: boolean;
          target:
            | { itemId: Id<"classroomLibrary">; kind: "item" }
            | { folderId: Id<"classroomFolders">; kind: "folder" };
        },
        null
      >;
      starred: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        Array<{
          address: string | null;
          author: string;
          byteSize: number | null;
          clientKey: string;
          createdAt: number;
          folderId: Id<"classroomFolders"> | null;
          id: Id<"classroomLibrary">;
          kind: "link" | "pdf" | "image";
          starred: boolean;
          title: string;
          trashedAt: number | null;
        }>
      >;
      trash: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          itemId: Id<"classroomLibrary">;
          slug: string;
        },
        null
      >;
      trashed: FunctionReference<
        "query",
        "public",
        {
          classId: Id<"classes">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            address: string | null;
            author: string;
            byteSize: number | null;
            clientKey: string;
            createdAt: number;
            folderId: Id<"classroomFolders"> | null;
            id: Id<"classroomLibrary">;
            kind: "link" | "pdf" | "image";
            starred: boolean;
            title: string;
            trashedAt: number | null;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    people: {
      list: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        Array<{
          email: string | null;
          id: Id<"tenantPeople">;
          joined: boolean;
          kind: "student" | "teacher";
          name: string;
        }>
      >;
    };
    posts: {
      archive: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; postId: Id<"classroomPosts">; slug: string },
        null
      >;
      edit: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          postId: Id<"classroomPosts">;
          slug: string;
          text: string;
        },
        {
          archived: boolean;
          author: { id: Id<"tenantPeople">; name: string };
          clientKey: string;
          createdAt: number;
          editedAt: number | null;
          email: boolean;
          id: Id<"classroomPosts">;
          mine: boolean;
          pinned: boolean;
          poll: {
            multiple: boolean;
            options: Array<string>;
            question: string;
          } | null;
          text: string;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          archived?: boolean;
          classId: Id<"classes">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            archived: boolean;
            author: { id: Id<"tenantPeople">; name: string };
            clientKey: string;
            createdAt: number;
            editedAt: number | null;
            email: boolean;
            id: Id<"classroomPosts">;
            mine: boolean;
            pinned: boolean;
            poll: {
              multiple: boolean;
              options: Array<string>;
              question: string;
            } | null;
            text: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      pin: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          pinned: boolean;
          postId: Id<"classroomPosts">;
          slug: string;
        },
        null
      >;
      pinned: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        Array<{
          archived: boolean;
          author: { id: Id<"tenantPeople">; name: string };
          clientKey: string;
          createdAt: number;
          editedAt: number | null;
          email: boolean;
          id: Id<"classroomPosts">;
          mine: boolean;
          pinned: boolean;
          poll: {
            multiple: boolean;
            options: Array<string>;
            question: string;
          } | null;
          text: string;
        }>
      >;
      publish: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          clientKey: string;
          email: boolean;
          poll: {
            multiple: boolean;
            options: Array<string>;
            question: string;
          } | null;
          slug: string;
          text: string;
        },
        {
          archived: boolean;
          author: { id: Id<"tenantPeople">; name: string };
          clientKey: string;
          createdAt: number;
          editedAt: number | null;
          email: boolean;
          id: Id<"classroomPosts">;
          mine: boolean;
          pinned: boolean;
          poll: {
            multiple: boolean;
            options: Array<string>;
            question: string;
          } | null;
          text: string;
        }
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; postId: Id<"classroomPosts">; slug: string },
        null
      >;
      restore: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; postId: Id<"classroomPosts">; slug: string },
        null
      >;
      vote: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          options: Array<number>;
          postId: Id<"classroomPosts">;
          slug: string;
        },
        null
      >;
      votes: FunctionReference<
        "query",
        "public",
        {
          classId: Id<"classes">;
          postIds: Array<Id<"classroomPosts">>;
          slug: string;
        },
        Array<{
          postId: Id<"classroomPosts">;
          votes: Array<{ count: number; mine: boolean; option: number }>;
        }>
      >;
    };
    scheduled: {
      cancel: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          scheduledId: Id<"classroomScheduled">;
          slug: string;
        },
        null
      >;
      edit: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          publishAt: number;
          scheduledId: Id<"classroomScheduled">;
          slug: string;
          text: string;
        },
        {
          clientKey: string;
          email: boolean;
          id: Id<"classroomScheduled">;
          publishAt: number;
          text: string;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        Array<{
          clientKey: string;
          email: boolean;
          id: Id<"classroomScheduled">;
          publishAt: number;
          text: string;
        }>
      >;
      schedule: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          clientKey: string;
          email: boolean;
          publishAt: number;
          slug: string;
          text: string;
        },
        {
          clientKey: string;
          email: boolean;
          id: Id<"classroomScheduled">;
          publishAt: number;
          text: string;
        }
      >;
    };
    tasks: {
      archive: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; slug: string; task: string },
        null
      >;
      edit: FunctionReference<
        "mutation",
        "public",
        {
          category: string | null;
          classId: Id<"classes">;
          deadline: number;
          latePolicy: "accept" | "close";
          points: number;
          slug: string;
          targets: Array<Id<"tenantPeople">> | null;
          task: string;
          text: string;
          title: string;
        },
        {
          archived: boolean;
          category: string | null;
          deadline: number;
          exam: {
            examId: Id<"exams">;
            sittingId: Id<"examSittings">;
            token: string;
          } | null;
          handedIn: number;
          id: Id<"classroomTasks">;
          latePolicy: "accept" | "close";
          mine: {
            late: boolean;
            score: number | null;
            text: string;
            updatedAt: number;
          } | null;
          points: number;
          slug: string;
          targets: Array<Id<"tenantPeople">> | null;
          text: string;
          title: string;
        }
      >;
      get: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string; task: string },
        {
          archived: boolean;
          category: string | null;
          deadline: number;
          exam: {
            examId: Id<"exams">;
            sittingId: Id<"examSittings">;
            token: string;
          } | null;
          handedIn: number;
          id: Id<"classroomTasks">;
          latePolicy: "accept" | "close";
          mine: {
            late: boolean;
            score: number | null;
            text: string;
            updatedAt: number;
          } | null;
          points: number;
          slug: string;
          targets: Array<Id<"tenantPeople">> | null;
          text: string;
          title: string;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          archived?: boolean;
          classId: Id<"classes">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
          standing?: "open" | "handedIn" | "late" | "scored";
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            archived: boolean;
            category: string | null;
            deadline: number;
            exam: {
              examId: Id<"exams">;
              sittingId: Id<"examSittings">;
              token: string;
            } | null;
            handedIn: number;
            id: Id<"classroomTasks">;
            latePolicy: "accept" | "close";
            mine: {
              late: boolean;
              score: number | null;
              text: string;
              updatedAt: number;
            } | null;
            points: number;
            slug: string;
            targets: Array<Id<"tenantPeople">> | null;
            text: string;
            title: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      missing: FunctionReference<
        "query",
        "public",
        {
          classId: Id<"classes">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
          task: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{ id: Id<"tenantPeople">; name: string }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      publish: FunctionReference<
        "mutation",
        "public",
        {
          category: string | null;
          classId: Id<"classes">;
          clientKey: string;
          deadline: number;
          examId: Id<"exams"> | null;
          latePolicy: "accept" | "close";
          points: number;
          slug: string;
          targets: Array<Id<"tenantPeople">> | null;
          text: string;
          title: string;
        },
        {
          archived: boolean;
          category: string | null;
          deadline: number;
          exam: {
            examId: Id<"exams">;
            sittingId: Id<"examSittings">;
            token: string;
          } | null;
          handedIn: number;
          id: Id<"classroomTasks">;
          latePolicy: "accept" | "close";
          mine: {
            late: boolean;
            score: number | null;
            text: string;
            updatedAt: number;
          } | null;
          points: number;
          slug: string;
          targets: Array<Id<"tenantPeople">> | null;
          text: string;
          title: string;
        }
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; slug: string; task: string },
        null
      >;
      restore: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; slug: string; task: string },
        null
      >;
      score: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          points: number;
          slug: string;
          submissionId: Id<"classroomSubmissions">;
        },
        {
          id: Id<"classroomSubmissions">;
          late: boolean;
          person: { id: Id<"tenantPeople">; name: string };
          score: number | null;
          text: string;
          updatedAt: number;
        }
      >;
      submissions: FunctionReference<
        "query",
        "public",
        {
          classId: Id<"classes">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
          task: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            id: Id<"classroomSubmissions">;
            late: boolean;
            person: { id: Id<"tenantPeople">; name: string };
            score: number | null;
            text: string;
            updatedAt: number;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      submit: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; slug: string; task: string; text: string },
        {
          archived: boolean;
          category: string | null;
          deadline: number;
          exam: {
            examId: Id<"exams">;
            sittingId: Id<"examSittings">;
            token: string;
          } | null;
          handedIn: number;
          id: Id<"classroomTasks">;
          latePolicy: "accept" | "close";
          mine: {
            late: boolean;
            score: number | null;
            text: string;
            updatedAt: number;
          } | null;
          points: number;
          slug: string;
          targets: Array<Id<"tenantPeople">> | null;
          text: string;
          title: string;
        }
      >;
    };
    teachers: {
      assign: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; personId: Id<"tenantPeople">; slug: string },
        { id: Id<"tenantPeople">; name: string }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          classId: Id<"classes">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{ id: Id<"tenantPeople">; name: string }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; personId: Id<"tenantPeople">; slug: string },
        { id: Id<"tenantPeople"> }
      >;
    };
  };
  comments: {
    files: {
      register: FunctionReference<
        "action",
        "public",
        {
          fileId: Id<"bucketFiles">;
          height: number;
          thumbnailId: Id<"bucketFiles"> | null;
          width: number;
        },
        Id<"commentUploads">
      >;
      reserve: FunctionReference<
        "mutation",
        "public",
        {
          byteSize: number;
          contentType: "image/png" | "image/jpeg" | "image/webp" | "image/gif";
        },
        { address: string; fileId: Id<"bucketFiles"> }
      >;
      withdraw: FunctionReference<
        "mutation",
        "public",
        { uploadId: Id<"commentUploads"> },
        null
      >;
    };
    mutations: {
      addComment: FunctionReference<
        "mutation",
        "public",
        {
          parentId?: Id<"comments">;
          slug: string;
          text: string;
          uploads: Array<Id<"commentUploads">>;
        },
        Id<"comments">
      >;
      deleteComment: FunctionReference<
        "mutation",
        "public",
        { commentId: Id<"comments"> },
        null
      >;
      editComment: FunctionReference<
        "mutation",
        "public",
        {
          commentId: Id<"comments">;
          keep: Array<number>;
          text: string;
          uploads: Array<Id<"commentUploads">>;
        },
        null
      >;
      likeComment: FunctionReference<
        "mutation",
        "public",
        { commentId: Id<"comments"> },
        null
      >;
      reportComment: FunctionReference<
        "mutation",
        "public",
        {
          commentId: Id<"comments">;
          reason: "spam" | "harassment" | "misleading" | "other";
        },
        null
      >;
      unlikeComment: FunctionReference<
        "mutation",
        "public",
        { commentId: Id<"comments"> },
        null
      >;
    };
    queries: {
      getComment: FunctionReference<
        "query",
        "public",
        { commentId: Id<"comments"> },
        {
          _creationTime: number;
          _id: Id<"comments">;
          editedAt?: number;
          likeCount: number;
          liked: boolean;
          parentId?: Id<"comments">;
          photos: Array<{
            address: string | null;
            height: number;
            thumbnail: string | null;
            width: number;
          }>;
          replyCount: number;
          replyToUser: {
            _id: Id<"users">;
            image?: string | null;
            mascot: string;
            name: string;
            picture?: "animal" | "photo";
          } | null;
          replyToUserId?: Id<"users">;
          slug: string;
          text: string;
          threadId?: Id<"comments">;
          user: {
            _id: Id<"users">;
            image?: string | null;
            mascot: string;
            name: string;
            picture?: "animal" | "photo";
          } | null;
          userId: Id<"users">;
        } | null
      >;
      getCommentCount: FunctionReference<
        "query",
        "public",
        { slug: string },
        number
      >;
      getCommentPlace: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; commentId: string },
        { appLocale: "en" | "id" | "de" | "ms"; publicPath: string } | null
      >;
      getCommentReplies: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          threadId: Id<"comments">;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            _creationTime: number;
            _id: Id<"comments">;
            editedAt?: number;
            likeCount: number;
            liked: boolean;
            parentId?: Id<"comments">;
            photos: Array<{
              address: string | null;
              height: number;
              thumbnail: string | null;
              width: number;
            }>;
            replyCount: number;
            replyToUser: {
              _id: Id<"users">;
              image?: string | null;
              mascot: string;
              name: string;
              picture?: "animal" | "photo";
            } | null;
            replyToUserId?: Id<"users">;
            slug: string;
            text: string;
            threadId?: Id<"comments">;
            user: {
              _id: Id<"users">;
              image?: string | null;
              mascot: string;
              name: string;
              picture?: "animal" | "photo";
            } | null;
            userId: Id<"users">;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      getCommentsBySlug: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
          sort: "top" | "newest";
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            _creationTime: number;
            _id: Id<"comments">;
            editedAt?: number;
            likeCount: number;
            liked: boolean;
            parentId?: Id<"comments">;
            photos: Array<{
              address: string | null;
              height: number;
              thumbnail: string | null;
              width: number;
            }>;
            replyCount: number;
            replyToUser: {
              _id: Id<"users">;
              image?: string | null;
              mascot: string;
              name: string;
              picture?: "animal" | "photo";
            } | null;
            replyToUserId?: Id<"users">;
            slug: string;
            text: string;
            threadId?: Id<"comments">;
            user: {
              _id: Id<"users">;
              image?: string | null;
              mascot: string;
              name: string;
              picture?: "animal" | "photo";
            } | null;
            userId: Id<"users">;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      getCommentsByUserId: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          userId: Id<"users">;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            _creationTime: number;
            _id: Id<"comments">;
            editedAt?: number;
            likeCount: number;
            liked: boolean;
            parentId?: Id<"comments">;
            photos: Array<{
              address: string | null;
              height: number;
              thumbnail: string | null;
              width: number;
            }>;
            replyCount: number;
            replyToUserId?: Id<"users">;
            slug: string;
            text: string;
            threadId?: Id<"comments">;
            userId: Id<"users">;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
  };
  connectors: {
    classroom: {
      canImport: FunctionReference<"query", "public", { slug: string }, {}>;
      importRoster: FunctionReference<
        "action",
        "public",
        { courseId: string; slug: string },
        { added: number; changed: number; skipped: number }
      >;
      link: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes"> | null;
          connectionId: Id<"connectorConnections">;
          courseId: string;
          slug: string;
        },
        null
      >;
      preview: FunctionReference<
        "action",
        "public",
        { slug: string },
        {
          classes: Array<{ id: Id<"classes">; name: string }>;
          connectionId: Id<"connectorConnections">;
          courses: Array<{
            classId: Id<"classes"> | null;
            courseId: string;
            name: string;
            section: string | null;
            students: number;
          }>;
        } | null
      >;
    };
    connections: {
      disconnectOwn: FunctionReference<
        "mutation",
        "public",
        { connectionId: Id<"connectorConnections"> },
        null
      >;
      disconnectSchool: FunctionReference<
        "mutation",
        "public",
        { connectionId: Id<"connectorConnections">; slug: string },
        null
      >;
      listOwn: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            connector:
              | "drive"
              | "forms"
              | "classroom"
              | "calendar"
              | "gmail"
              | "dapodik";
            createdAt: number;
            id: Id<"connectorConnections">;
            lastSyncedAt: number | null;
            nextSyncAt: number | null;
            scopes: Array<string>;
            status: "active" | "reconnect" | "disconnected";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      listSchool: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            connector:
              | "drive"
              | "forms"
              | "classroom"
              | "calendar"
              | "gmail"
              | "dapodik";
            createdAt: number;
            id: Id<"connectorConnections">;
            lastSyncedAt: number | null;
            nextSyncAt: number | null;
            scopes: Array<string>;
            status: "active" | "reconnect" | "disconnected";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    drive: {
      pickerToken: FunctionReference<
        "action",
        "public",
        {},
        { accessToken: string; apiKey: string; appId: string } | null
      >;
    };
    forms: {
      questions: FunctionReference<
        "action",
        "public",
        { formId: string },
        Array<{
          answer: number | null;
          explanation: string;
          figures: Array<{ alt: string; asset: Id<"examAssets"> }>;
          number: number | null;
          options: Array<string>;
          prompt: string;
        }> | null
      >;
    };
    google: {
      finish: FunctionReference<
        "action",
        "public",
        { code: string | null; state: string },
        {
          connector: "drive" | "calendar" | "classroom";
          location: string;
          outcome: "connected" | "cancelled" | "refused" | "failed";
        }
      >;
      offered: FunctionReference<
        "query",
        "public",
        {},
        Array<"drive" | "calendar" | "classroom">
      >;
      startPersonal: FunctionReference<
        "mutation",
        "public",
        {
          connector: "drive" | "calendar" | "classroom";
          redirectUri: string;
          returnPath: string;
        },
        { url: string }
      >;
      startSchool: FunctionReference<
        "mutation",
        "public",
        {
          connector: "drive" | "calendar" | "classroom";
          redirectUri: string;
          returnPath: string;
          slug: string;
        },
        { url: string }
      >;
    };
  };
  contentRelease: {
    article: {
      bucket: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; bucket: string },
        {
          activeReleaseId: string | null;
          articles: Array<{
            articleSlug: string;
            authors: Array<{ name: string }>;
            category: string;
            categoryTitle: string;
            dateModified?: string;
            datePublished: string;
            description?: string;
            official: boolean;
            publicPath: string;
            route: { category: string; slug: string };
            title: string;
          }> | null;
          managed: boolean;
        }
      >;
      categories: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          expectedManifestHash: string | null;
          expectedReleaseId: string | null;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          managed: boolean;
          result: {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              category: string;
              rendererDomain:
                | "ai-ds"
                | "biology"
                | "chemistry"
                | "mathematics"
                | "physics"
                | "politics"
                | "site"
                | "snbt-general"
                | "snbt-math"
                | "snbt-plain"
                | "snbt-quant"
                | "tka-math";
              route: string;
              title: string;
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          };
          sourceRevision: string | null;
          stale: boolean;
        }
      >;
      delivery: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
        {
          delivery: {
            artifactHash: string;
            projectionHash: string;
            sourcePath: string;
          } | null;
          model: {
            activeAppLocales: Array<"en" | "id" | "de" | "ms">;
            activeReleaseId: string;
            alternateJson: Array<string>;
            projectionJson: string | null;
          };
        }
      >;
      latest: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; limit: number },
        {
          activeReleaseId: string | null;
          articles: Array<{
            articleSlug: string;
            authors: Array<{ name: string }>;
            category: string;
            categoryTitle: string;
            dateModified?: string;
            datePublished: string;
            description?: string;
            official: boolean;
            publicPath: string;
            route: { category: string; slug: string };
            title: string;
          }>;
          managed: boolean;
        }
      >;
      listing: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          category: string;
          limit: number;
        },
        {
          activeReleaseId: string | null;
          articles: Array<{
            articleSlug: string;
            authors: Array<{ name: string }>;
            category: string;
            categoryTitle: string;
            dateModified?: string;
            datePublished: string;
            description?: string;
            official: boolean;
            publicPath: string;
            route: { category: string; slug: string };
            title: string;
          }>;
          managed: boolean;
        }
      >;
      publications: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          category: string;
          expectedManifestHash: string | null;
          expectedReleaseId: string | null;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          managed: boolean;
          result: {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              appLocale: "en" | "id" | "de" | "ms";
              artifactLocale: "en" | "id" | "de" | "ms";
              contentKey: string;
              family: "article";
              projectionHash: string;
              projectionJson: string;
              publicPath: string;
              releaseId: string;
              rendererDomain:
                | "ai-ds"
                | "biology"
                | "chemistry"
                | "mathematics"
                | "physics"
                | "politics"
                | "site"
                | "snbt-general"
                | "snbt-math"
                | "snbt-plain"
                | "snbt-quant"
                | "tka-math";
              sequence: number;
              sourcePath: string;
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          };
          sourceRevision: string | null;
          stale: boolean;
        }
      >;
      route: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          expectedActiveReleaseId?: string | null;
          publicPath: string;
        },
        {
          activeAppLocales: Array<"en" | "id" | "de" | "ms">;
          activeReleaseId: string;
          alternateJson: Array<string>;
          projectionJson: string | null;
        }
      >;
      sitemapBuckets: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms" },
        {
          activeReleaseId: string | null;
          articleCount: number;
          buckets: Array<string>;
          managed: boolean;
        }
      >;
      sitemapPage: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; bucket: string },
        { routes: Array<{ lastModified?: string; publicPath: string }> } | null
      >;
    };
    material: {
      bucket: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; bucket: string },
        {
          activeReleaseId: string | null;
          managed: boolean;
          materials: Array<{
            authors: Array<{ name: string }>;
            dateModified?: string;
            datePublished: string;
            description?: string;
            publicPath: string;
            sourcePath: string;
            title: string;
          }> | null;
        }
      >;
      latest: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; limit: number },
        {
          activeReleaseId: string | null;
          managed: boolean;
          materials: Array<{
            authors: Array<{ name: string }>;
            dateModified?: string;
            datePublished: string;
            description?: string;
            publicPath: string;
            sourcePath: string;
            title: string;
          }>;
        }
      >;
      lesson: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
        {
          delivery: {
            artifactHash: string;
            projectionHash: string;
            sourcePath: string;
          } | null;
          materialKey: string | null;
          model: {
            activeAppLocales: Array<"en" | "id" | "de" | "ms">;
            activeManifestHash: string | null;
            activeReleaseId: string | null;
            alternateJson: Array<string>;
            projectionJson: string | null;
            rendererDomain:
              | "ai-ds"
              | "biology"
              | "chemistry"
              | "mathematics"
              | "physics"
              | "politics"
              | "site"
              | "snbt-general"
              | "snbt-math"
              | "snbt-plain"
              | "snbt-quant"
              | "tka-math"
              | null;
            sourcePath: string | null;
            sourceRevision: string | null;
          };
        }
      >;
      navigation: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          expectedActiveReleaseId: string;
          materialKey: string;
        },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          siblingJson: Array<string>;
        }
      >;
      publication: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          expectedActiveReleaseId?: string | null;
          publicPath: string;
        },
        {
          activeAppLocales: Array<"en" | "id" | "de" | "ms">;
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          alternateJson: Array<string>;
          projectionJson: string | null;
          rendererDomain:
            | "ai-ds"
            | "biology"
            | "chemistry"
            | "mathematics"
            | "physics"
            | "politics"
            | "site"
            | "snbt-general"
            | "snbt-math"
            | "snbt-plain"
            | "snbt-quant"
            | "tka-math"
            | null;
          siblingJson: Array<string>;
          sourcePath: string | null;
          sourceRevision: string | null;
        }
      >;
      publications: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          expectedManifestHash: string | null;
          expectedReleaseId: string | null;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          managed: boolean;
          result: {
            continueCursor: string;
            isDone: boolean;
            page: Array<string>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          };
          sourceRevision: string | null;
          stale: boolean;
        }
      >;
      sitemapBuckets: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms" },
        {
          activeReleaseId: string | null;
          buckets: Array<string>;
          managed: boolean;
          materialCount: number;
        }
      >;
      sitemapPage: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; bucket: Array<string> },
        null | {
          routes: Array<{
            contentKey: string;
            lastModified: string;
            publicPath: string;
          }>;
        }
      >;
    };
    ownership: {
      resolve: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          family: "article" | "material" | "page";
          publicPath: string;
        },
        | { activeReleaseId: string | null; kind: "unmanaged" }
        | { activeReleaseId: string; kind: "missing" }
        | { activeReleaseId: string; kind: "found"; projectionJson: string }
      >;
    };
    page: {
      catalog: FunctionReference<
        "query",
        "public",
        {},
        {
          activeReleaseId: string | null;
          managed: boolean;
          projectionJson: Array<string>;
        }
      >;
    };
    program: {
      catalog: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms" },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          managed: boolean;
          programJson: Array<string>;
          routeJson: Array<string>;
          snapshotId: string | null;
          sourceRevision: string | null;
        }
      >;
      path: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
        { managed: boolean; routeJson: string | null }
      >;
      placements: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          contentKey: string;
          expectedActiveReleaseId?: string | null;
          materialKey: string;
          parentPath: string;
          publicPath: string;
        },
        Array<{
          ancestorJson: Array<string>;
          groupJson: string;
          mappingJson: string;
          parentJson: string;
          resolvedCanonicalPath: string;
        }>
      >;
      route: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          alternateJson: Array<string>;
          ancestorJson: Array<string>;
          childJson: Array<string>;
          contextJson: Array<string>;
          groupJson: Array<string>;
          managed: boolean;
          materialJson: Array<string>;
          programJson: string | null;
          routeJson: string | null;
          snapshotId: string | null;
          sourceRevision: string | null;
        }
      >;
      sitemapBuckets: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms" },
        { buckets: Array<string>; managed: boolean; routeCount: number }
      >;
      sitemapPage: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; bucket: string },
        null | { routes: Array<{ publicPath: string }> }
      >;
      subjects: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms" },
        { managed: boolean; routeJson: Array<string> }
      >;
    };
    quran: {
      attribution: FunctionReference<
        "query",
        "public",
        {},
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          managed: boolean;
          rowJson: string | null;
          snapshotId: string | null;
          sourceOrigin:
            | { kind: "git"; sha: string }
            | { kind: "rollback"; releaseId: string }
            | null;
          sourceRevision: string | null;
        }
      >;
      page: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; surahNumber: number },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          appLocale: "en" | "id" | "de" | "ms";
          managed: boolean;
          nextSurah: {
            name: {
              arabic: string;
              sourceMeaning:
                | { de: string; en: string; id: string; ms: string }
                | { appLocale: "en"; text: string };
              transliteration: string;
            };
            number: number;
            numberOfVerses: number;
          } | null;
          preBismillah: {
            arabic: string;
            translation: {
              notes: Array<{
                number: number;
                referenceOffset: number;
                text: string;
              }>;
              segments: Array<
                | { kind: "text"; offset: number; value: string }
                | { kind: "note"; number: number; offset: number }
              >;
            };
          } | null;
          previousSurah: {
            name: {
              arabic: string;
              sourceMeaning:
                | { de: string; en: string; id: string; ms: string }
                | { appLocale: "en"; text: string };
              transliteration: string;
            };
            number: number;
            numberOfVerses: number;
          } | null;
          snapshotId: string | null;
          sourceOrigin:
            | { kind: "git"; sha: string }
            | { kind: "rollback"; releaseId: string }
            | null;
          sourceRevision: string | null;
          sources:
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-english";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-indonesian";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-german";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-malay";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | null;
          surah: {
            name: {
              arabic: string;
              sourceMeaning:
                | { de: string; en: string; id: string; ms: string }
                | { appLocale: "en"; text: string };
              transliteration: string;
            };
            number: number;
            numberOfVerses: number;
          } | null;
          tafsirAccess:
            | {
                appLocale: "id";
                kind: "embedded";
                notice: string;
                source: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-tafsir";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "en";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-english";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "de";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-german";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "ms";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-indonesian";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | null;
          verses: Array<{
            arabic: string;
            number: { inQuran: number; inSurah: number };
            translation: {
              notes: Array<{
                number: number;
                referenceOffset: number;
                text: string;
              }>;
              segments: Array<
                | { kind: "text"; offset: number; value: string }
                | { kind: "note"; number: number; offset: number }
              >;
            };
          }>;
        }
      >;
      passage: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          fromVerse: number;
          surahNumber: number;
          toVerse?: number;
        },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          chunkJson: Array<string>;
          fromVerse: number;
          managed: boolean;
          preBismillah: {
            arabic: string;
            translation: {
              notes: Array<{
                number: number;
                referenceOffset: number;
                text: string;
              }>;
              segments: Array<
                | { kind: "text"; offset: number; value: string }
                | { kind: "note"; number: number; offset: number }
              >;
            };
          } | null;
          searchJson: string | null;
          snapshotId: string | null;
          sourceOrigin:
            | { kind: "git"; sha: string }
            | { kind: "rollback"; releaseId: string }
            | null;
          sourceRevision: string | null;
          sources:
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-english";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-indonesian";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-german";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-malay";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | null;
          surahJson: string | null;
          tafsirAccess:
            | {
                appLocale: "id";
                kind: "embedded";
                notice: string;
                source: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-tafsir";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "en";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-english";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "de";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-german";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "ms";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-indonesian";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | null;
          toVerse: number;
        }
      >;
      prose: FunctionReference<
        "query",
        "public",
        {
          appLocale: "en" | "id" | "de" | "ms";
          surahNumber: number;
          verseLimit?: number;
        },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          appLocale: "en" | "id" | "de" | "ms";
          managed: boolean;
          preBismillah: {
            arabic: string;
            translation: {
              notes: Array<{
                number: number;
                referenceOffset: number;
                text: string;
              }>;
              segments: Array<
                | { kind: "text"; offset: number; value: string }
                | { kind: "note"; number: number; offset: number }
              >;
            };
          } | null;
          snapshotId: string | null;
          sourceOrigin:
            | { kind: "git"; sha: string }
            | { kind: "rollback"; releaseId: string }
            | null;
          sourceRevision: string | null;
          sources:
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-english";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-indonesian";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-german";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                arabic: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "tanzil-text";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
                translation: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-malay";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | null;
          surah: {
            name: {
              arabic: string;
              sourceMeaning:
                | { de: string; en: string; id: string; ms: string }
                | { appLocale: "en"; text: string };
              transliteration: string;
            };
            number: number;
            numberOfVerses: number;
            revelation: { place: "Meccan" | "Medinan" };
          } | null;
          tafsirAccess:
            | {
                appLocale: "id";
                kind: "embedded";
                notice: string;
                source: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-tafsir";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "en";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-english";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "de";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-german";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "ms";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-indonesian";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | null;
          toVerse: number;
          verses: Array<{
            arabic: string;
            number: { inSurah: number };
            translation: {
              notes: Array<{
                number: number;
                referenceOffset: number;
                text: string;
              }>;
              segments: Array<
                | { kind: "text"; offset: number; value: string }
                | { kind: "note"; number: number; offset: number }
              >;
            };
          }>;
        }
      >;
      surahs: FunctionReference<
        "query",
        "public",
        {},
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          managed: boolean;
          rowJson: Array<string>;
          snapshotId: string | null;
          sourceOrigin:
            | { kind: "git"; sha: string }
            | { kind: "rollback"; releaseId: string }
            | null;
          sourceRevision: string | null;
        }
      >;
      tafsir: FunctionReference<
        "query",
        "public",
        {
          appLocale: "id";
          expectedSnapshotId: string;
          surahNumber: number;
          verseNumber: number;
        },
        {
          activeManifestHash: string | null;
          activeReleaseId: string | null;
          appLocale: "id";
          interpretation: string | null;
          managed: boolean;
          snapshotId: string | null;
          sourceOrigin:
            | { kind: "git"; sha: string }
            | { kind: "rollback"; releaseId: string }
            | null;
          sourceRevision: string | null;
          surahNumber: number;
          tafsirAccess:
            | {
                appLocale: "id";
                kind: "embedded";
                notice: string;
                source: {
                  artifact: {
                    byteCount: number;
                    digest: string;
                    fileCount: number;
                  };
                  id: "quranenc-tafsir";
                  kind: "embedded";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: {
                    artifact: {
                      byteCount: number;
                      digest: string;
                      fileCount: number;
                    };
                    url: string;
                  };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "en";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-english";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "de";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-german";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | {
                appLocale: "ms";
                kind: "external";
                notice: string;
                source: {
                  id: "mokhtasar-indonesian";
                  kind: "external";
                  label: string;
                  notice: string;
                  publisher: string;
                  retrievedAt: string;
                  sourceUrl: string;
                  terms: { access: "link-only"; url: string };
                  updateUrl: string;
                  version: string;
                };
              }
            | null;
          verseNumber: number;
        }
      >;
    };
    reference: {
      read: FunctionReference<
        "query",
        "public",
        {
          input:
            | { contentId: string; kind: "content" }
            | {
                appLocale: "en" | "id" | "de" | "ms";
                kind: "route";
                publicPath: string;
              };
        },
        {
          alignmentId: string;
          assetId: string;
          conceptId: string;
          content_id: string;
          description: string;
          learningObjectId: string;
          lensId: string;
          locale: "en" | "id" | "de" | "ms";
          markdown_url?: string;
          route: string;
          section: "articles" | "material" | "tryout" | "quran";
          title: string;
          url: string;
        } | null
      >;
    };
    runtime: {
      active: {
        artifact: FunctionReference<
          "query",
          "public",
          {
            appLocale: "en" | "id" | "de" | "ms";
            artifactHash: string;
            family: "article" | "material" | "page";
            publicPath: string;
          },
          { artifactJson: string } | null
        >;
        dates: FunctionReference<
          "query",
          "public",
          {},
          { assessment: string | null; program: string | null }
        >;
        frame: FunctionReference<
          "query",
          "public",
          {},
          {
            activeManifestHash: string;
            activeReleaseId: string;
            releaseJson: string;
            rendererJson: string;
          } | null
        >;
        head: FunctionReference<
          "query",
          "public",
          { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
          {
            activeReleaseId: string;
            artifactHash: string;
            family: "article" | "material" | "page";
            projectionHash: string;
            projectionJson: string;
            sourcePath: string;
          } | null
        >;
        read: FunctionReference<
          "query",
          "public",
          {},
          null | {
            manifestHash: string;
            releaseId: string;
            sequence: number;
            snapshots: {
              assessment: string | null;
              program: string | null;
              quran: string | null;
            };
          }
        >;
      };
    };
    tryout: {
      sitemapCount: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms" },
        { pageCount: number; routeCount: number }
      >;
      sitemapPage: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms"; page: number },
        { paths: Array<string> } | null
      >;
      taxonomy: FunctionReference<
        "query",
        "public",
        { appLocale: "en" | "id" | "de" | "ms" },
        {
          countries: Array<{ id: string; label: string }>;
          exams: Array<{ id: string; label: string }>;
          routeCount: number;
        }
      >;
    };
  };
  contents: {
    mutations: {
      views: {
        finishLesson: FunctionReference<
          "mutation",
          "public",
          {
            contentId: string;
            locale: "en" | "id" | "de" | "ms";
            publicPath: string;
          },
          | {
              _tag: "granted";
              badges: Array<{ name: string; tier: number }>;
              stars: number;
            }
          | { _tag: "duplicate" }
          | { _tag: "capped" }
          | { _tag: "unread" }
        >;
        recordContentView: FunctionReference<
          "mutation",
          "public",
          {
            contentId: string;
            context?: {
              mode: "placement";
              nodeKey?: string;
              programKey?: string;
            };
            deviceId?: string;
            locale: "en" | "id" | "de" | "ms";
            publicPath: string;
            section: "articles" | "material";
          },
          { alreadyViewed: boolean; isNewView: boolean; success: boolean }
        >;
      };
    };
    queries: {
      recent: {
        getRecentlyViewed: FunctionReference<
          "query",
          "public",
          { limit?: number; locale: "en" | "id" | "de" | "ms" },
          Array<{
            alignmentId: string;
            assetId: string;
            conceptId: string;
            content_id: string;
            contextKey: string;
            description: string;
            href: string;
            lastViewedAt: number;
            learningObjectId: string;
            lensId: string;
            locale: "en" | "id" | "de" | "ms";
            markdown_url?: string;
            materialDomain: string;
            route: string;
            section: "articles" | "material" | "tryout" | "quran";
            title: string;
            url: string;
          }>
        >;
      };
      search: {
        search: FunctionReference<
          "query",
          "public",
          {
            limit: number;
            locale: "en" | "id" | "de" | "ms";
            offset: number;
            queries?: Array<string>;
            section?: "articles" | "material" | "tryout" | "quran";
          },
          {
            count: number;
            has_more: boolean;
            items: Array<{
              alignmentId: string;
              assetId: string;
              conceptId: string;
              content_id: string;
              description: string;
              excerpt: string;
              learningObjectId: string;
              lensId: string;
              locale: "en" | "id" | "de" | "ms";
              markdown_url?: string;
              route: string;
              section: "articles" | "material" | "tryout" | "quran";
              title: string;
              url: string;
            }>;
            limit: number;
            next_offset?: number;
            offset: number;
          }
        >;
      };
      trending: {
        getTrendingSubjects: FunctionReference<
          "query",
          "public",
          { locale: "en" | "id" | "de" | "ms" },
          Array<{
            alignmentId: string;
            assetId: string;
            conceptId: string;
            content_id: string;
            contextKey: string;
            description: string;
            href: string;
            learningObjectId: string;
            lensId: string;
            locale: "en" | "id" | "de" | "ms";
            markdown_url?: string;
            materialDomain: string;
            route: string;
            section: "articles" | "material" | "tryout" | "quran";
            title: string;
            url: string;
          }>
        >;
      };
    };
  };
  editor: {
    documents: {
      create: FunctionReference<
        "mutation",
        "public",
        {
          content: string;
          scope:
            { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
          slug: string;
        },
        { id: Id<"editorDocuments"> }
      >;
      open: FunctionReference<
        "query",
        "public",
        { clientId: string; documentId: Id<"editorDocuments">; slug: string },
        {
          client: { batch: string; version: number } | null;
          snapshot: { content: string; version: number };
          steps: Array<{ clientId: string; step: string; version: number }>;
        }
      >;
    };
    steps: {
      since: FunctionReference<
        "query",
        "public",
        {
          clientId: string;
          documentId: Id<"editorDocuments">;
          slug: string;
          version: number;
        },
        | {
            _tag: "steps";
            client: { batch: string; version: number } | null;
            steps: Array<{ clientId: string; step: string; version: number }>;
          }
        | { _tag: "behind"; client: { batch: string; version: number } | null }
      >;
      submit: FunctionReference<
        "mutation",
        "public",
        { batch: string; documentId: Id<"editorDocuments">; slug: string },
        | { _tag: "Accepted" }
        | { _tag: "VersionStale"; baseVersion: number; head: number }
        | { _tag: "DocumentInvalid" }
        | { _tag: "DocumentTooLarge"; bytes: number; limit: number }
        | { _tag: "FoldPending" }
      >;
    };
  };
  emails: {
    unsubscribe: {
      requests: {
        confirm: FunctionReference<
          "mutation",
          "public",
          { token: string },
          null
        >;
      };
    };
  };
  exams: {
    assets: {
      canAdd: FunctionReference<
        "query",
        "public",
        { examId: Id<"exams">; slug: string },
        {}
      >;
      media: FunctionReference<
        "query",
        "public",
        { examId: Id<"exams">; questionId: Id<"examQuestions">; slug: string },
        Array<
          | { alt: string; kind: "audio"; url: string }
          | { alt: string; kind: "video"; video: string }
        >
      >;
      register: FunctionReference<
        "action",
        "public",
        {
          examId: Id<"exams">;
          fileId: Id<"bucketFiles">;
          height: number;
          slug: string;
          width: number;
        },
        { id: Id<"examAssets"> }
      >;
      registerAudio: FunctionReference<
        "action",
        "public",
        { examId: Id<"exams">; fileId: Id<"bucketFiles">; slug: string },
        { id: Id<"examAudio"> }
      >;
      reserve: FunctionReference<
        "mutation",
        "public",
        {
          byteSize: number;
          contentType: string;
          examId: Id<"exams">;
          kind: "image" | "audio";
          slug: string;
        },
        { address: string; fileId: Id<"bucketFiles"> }
      >;
      urls: FunctionReference<
        "query",
        "public",
        { assets: Array<Id<"examAssets">>; examId: Id<"exams">; slug: string },
        Array<{ id: Id<"examAssets">; url: string }>
      >;
    };
    exams: {
      cohorts: FunctionReference<
        "query",
        "public",
        { slug: string; unitId: Id<"tenantUnits"> },
        Array<{ id: Id<"tenantCohorts">; name: string }>
      >;
      create: FunctionReference<
        "mutation",
        "public",
        {
          scope:
            { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
          slug: string;
          title: string;
        },
        {
          archived: boolean;
          frozenAt?: number;
          id: Id<"exams">;
          questions: Array<{
            answers: Array<
              | {
                  id: string;
                  kind: "choice";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                  options: Array<{ id: string; label: any }>;
                  shuffle: boolean;
                }
              | {
                  columns: Array<{ id: string; label: any }>;
                  id: string;
                  kind: "matrix";
                  label: string;
                  shuffle: boolean;
                  statements: Array<{ id: string; label: any }>;
                }
              | {
                  id: string;
                  kind: "match";
                  label: string;
                  shuffle: boolean;
                  sources: Array<{
                    id: string;
                    label: any;
                    maxMatches: number;
                  }>;
                  targets: Array<{
                    id: string;
                    label: any;
                    maxMatches: number;
                  }>;
                }
              | {
                  id: string;
                  items: Array<{ id: string; label: any }>;
                  kind: "order";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                  shuffle: boolean;
                }
              | {
                  id: string;
                  kind: "inlineChoice";
                  label: string;
                  options: Array<{
                    id: string;
                    label: Array<
                      | {
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          text: string;
                          type: "text";
                        }
                      | {
                          attrs: { latex: string };
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          type: "mathInline";
                        }
                    >;
                  }>;
                  shuffle: boolean;
                }
              | {
                  expectedLength?: number;
                  id: string;
                  kind: "textEntry";
                  label: string;
                }
              | {
                  acceptsFractions: boolean;
                  id: string;
                  kind: "numericEntry";
                  label: string;
                  unit?: string;
                }
              | { id: string; kind: "mathEntry"; label: string }
              | {
                  areas: Array<
                    | {
                        coords: Array<number | number | number | number>;
                        id: string;
                        label: string;
                        shape: "rect";
                      }
                    | {
                        coords: Array<number | number | number>;
                        id: string;
                        label: string;
                        shape: "circle";
                      }
                    | {
                        coords: Array<number | number | number | number>;
                        id: string;
                        label: string;
                        shape: "ellipse";
                      }
                    | {
                        coords: Array<
                          number | number | number | number | number | number
                        >;
                        id: string;
                        label: string;
                        shape: "poly";
                      }
                    | { id: string; label: string; shape: "default" }
                  >;
                  id: string;
                  image: {
                    alt: string;
                    asset: string;
                    height: number;
                    width: number;
                  };
                  kind: "hotspot";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                }
              | {
                  choices: Array<{
                    id: string;
                    label: Array<
                      | {
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          text: string;
                          type: "text";
                        }
                      | {
                          attrs: { latex: string };
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          type: "mathInline";
                        }
                    >;
                    maxMatches: number;
                  }>;
                  gaps: Array<{ id: string }>;
                  id: string;
                  kind: "gapMatch";
                  label: string;
                  shuffle: boolean;
                }
              | {
                  count: number;
                  frame: {
                    kind: "cartesian";
                    x: { max: number; min: number };
                    y: { max: number; min: number };
                  };
                  id: string;
                  kind: "graphPoint";
                  label: string;
                  placing: "points" | "lines";
                  snap?: number;
                }
              | {
                  expectedLines?: number;
                  id: string;
                  kind: "extendedText";
                  label: string;
                }
              | {
                  frame: {
                    kind: "cartesian";
                    x: { max: number; min: number };
                    y: { max: number; min: number };
                  };
                  grid?: number;
                  id: string;
                  kind: "sketch";
                  label: string;
                  marks: Array<"asymptote" | "point">;
                }
            >;
            explanation: Id<"editorDocuments">;
            id: Id<"examQuestions">;
            key: Array<
              | { correct: Array<string>; interaction: string; kind: "choice" }
              | {
                  answers: Array<{ column: string; statement: string }>;
                  interaction: string;
                  kind: "matrix";
                }
              | {
                  interaction: string;
                  kind: "match";
                  pairs: Array<{ source: string; target: string }>;
                }
              | { interaction: string; kind: "order"; sequence: Array<string> }
              | { correct: string; interaction: string; kind: "inlineChoice" }
              | {
                  accepted: {
                    acceptedAnswers: Array<string>;
                    collapseWhitespace: boolean;
                    ignoreCase: boolean;
                    kind: "text";
                  };
                  interaction: string;
                  kind: "textEntry";
                }
              | {
                  interaction: string;
                  kind: "numericEntry";
                  tolerance?: { kind: "absolute" | "relative"; value: string };
                  value: string;
                }
              | { expression: string; interaction: string; kind: "mathEntry" }
              | { correct: Array<string>; interaction: string; kind: "hotspot" }
              | {
                  interaction: string;
                  kind: "gapMatch";
                  pairs: Array<{ choice: string; gap: string }>;
                }
              | {
                  interaction: string;
                  kind: "graphPoint";
                  target:
                    | {
                        kind: "points";
                        points: Array<{ x: number; y: number }>;
                      }
                    | {
                        kind: "lines";
                        lines: Array<{
                          through: Array<
                            { x: number; y: number } | { x: number; y: number }
                          >;
                        }>;
                      };
                  tolerance: number;
                }
              | {
                  criteria: Array<{
                    criterion: string;
                    feedback?: { earned: string; missed: string };
                    levels: Array<{ descriptor: string; level: string }>;
                  }>;
                  interaction: string;
                  kind: "extendedText";
                }
              | {
                  criteria: Array<{
                    check: {
                      feature:
                        | {
                            contact: "cross" | "touch";
                            kind: "zero";
                            x: string;
                          }
                        | { kind: "yIntercept"; y: string }
                        | {
                            kind: "extremum";
                            turn: "maximum" | "minimum";
                            x: string;
                            y: string;
                          }
                        | {
                            kind: "asymptote";
                            line:
                              | { kind: "vertical"; x: string }
                              | {
                                  intercept: string;
                                  kind: "sloped";
                                  slope: string;
                                };
                          }
                        | {
                            direction: "falling" | "rising";
                            from: string | null;
                            kind: "interval";
                            to: string | null;
                          }
                        | {
                            kind: "end";
                            limit:
                              "negativeInfinity" | "positiveInfinity" | string;
                            side: "left" | "right";
                          }
                        | { kind: "inflection"; x: string; y: string }
                        | {
                            end?: "closed" | "open";
                            kind: "point";
                            x: string;
                            y: string;
                          };
                      kind: "feature";
                    };
                    criterion: string;
                    feedback: { earned: string; missed: string };
                    requires?: Array<string>;
                  }>;
                  interaction: string;
                  kind: "sketch";
                  tolerances: {
                    asymptote?: string;
                    end?: string;
                    extremum?: string;
                    inflection?: string;
                    interval?: string;
                    point?: string;
                    yIntercept?: string;
                    zero?: string;
                  };
                }
            > | null;
            media: Array<
              | { alt: string; asset: Id<"examAudio">; kind: "audio" }
              | { alt: string; kind: "video"; video: string }
            >;
            points: number;
            prompt: Id<"editorDocuments">;
            reading: Id<"editorDocuments"> | null;
            revision: number;
            rubric: Id<"editorDocuments">;
            scoring:
              | { kind: "allOrNothing" }
              | {
                  floor: number;
                  kind: "perPart";
                  penaltyPerWrongPart?: number;
                  pointsPerPart: number;
                }
              | {
                  bands: Array<{ points: number; wrong: number }>;
                  kind: "wrongParts";
                };
            template:
              | "choice"
              | "choices"
              | "truefalse"
              | "cause"
              | "short"
              | "numeric"
              | "essay"
              | "match"
              | "table"
              | "reason";
          }>;
          title: string;
        }
      >;
      duplicate: FunctionReference<
        "mutation",
        "public",
        { examId: Id<"exams">; slug: string; title: string },
        {
          archived: boolean;
          frozenAt?: number;
          id: Id<"exams">;
          questions: Array<{
            answers: Array<
              | {
                  id: string;
                  kind: "choice";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                  options: Array<{ id: string; label: any }>;
                  shuffle: boolean;
                }
              | {
                  columns: Array<{ id: string; label: any }>;
                  id: string;
                  kind: "matrix";
                  label: string;
                  shuffle: boolean;
                  statements: Array<{ id: string; label: any }>;
                }
              | {
                  id: string;
                  kind: "match";
                  label: string;
                  shuffle: boolean;
                  sources: Array<{
                    id: string;
                    label: any;
                    maxMatches: number;
                  }>;
                  targets: Array<{
                    id: string;
                    label: any;
                    maxMatches: number;
                  }>;
                }
              | {
                  id: string;
                  items: Array<{ id: string; label: any }>;
                  kind: "order";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                  shuffle: boolean;
                }
              | {
                  id: string;
                  kind: "inlineChoice";
                  label: string;
                  options: Array<{
                    id: string;
                    label: Array<
                      | {
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          text: string;
                          type: "text";
                        }
                      | {
                          attrs: { latex: string };
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          type: "mathInline";
                        }
                    >;
                  }>;
                  shuffle: boolean;
                }
              | {
                  expectedLength?: number;
                  id: string;
                  kind: "textEntry";
                  label: string;
                }
              | {
                  acceptsFractions: boolean;
                  id: string;
                  kind: "numericEntry";
                  label: string;
                  unit?: string;
                }
              | { id: string; kind: "mathEntry"; label: string }
              | {
                  areas: Array<
                    | {
                        coords: Array<number | number | number | number>;
                        id: string;
                        label: string;
                        shape: "rect";
                      }
                    | {
                        coords: Array<number | number | number>;
                        id: string;
                        label: string;
                        shape: "circle";
                      }
                    | {
                        coords: Array<number | number | number | number>;
                        id: string;
                        label: string;
                        shape: "ellipse";
                      }
                    | {
                        coords: Array<
                          number | number | number | number | number | number
                        >;
                        id: string;
                        label: string;
                        shape: "poly";
                      }
                    | { id: string; label: string; shape: "default" }
                  >;
                  id: string;
                  image: {
                    alt: string;
                    asset: string;
                    height: number;
                    width: number;
                  };
                  kind: "hotspot";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                }
              | {
                  choices: Array<{
                    id: string;
                    label: Array<
                      | {
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          text: string;
                          type: "text";
                        }
                      | {
                          attrs: { latex: string };
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          type: "mathInline";
                        }
                    >;
                    maxMatches: number;
                  }>;
                  gaps: Array<{ id: string }>;
                  id: string;
                  kind: "gapMatch";
                  label: string;
                  shuffle: boolean;
                }
              | {
                  count: number;
                  frame: {
                    kind: "cartesian";
                    x: { max: number; min: number };
                    y: { max: number; min: number };
                  };
                  id: string;
                  kind: "graphPoint";
                  label: string;
                  placing: "points" | "lines";
                  snap?: number;
                }
              | {
                  expectedLines?: number;
                  id: string;
                  kind: "extendedText";
                  label: string;
                }
              | {
                  frame: {
                    kind: "cartesian";
                    x: { max: number; min: number };
                    y: { max: number; min: number };
                  };
                  grid?: number;
                  id: string;
                  kind: "sketch";
                  label: string;
                  marks: Array<"asymptote" | "point">;
                }
            >;
            explanation: Id<"editorDocuments">;
            id: Id<"examQuestions">;
            key: Array<
              | { correct: Array<string>; interaction: string; kind: "choice" }
              | {
                  answers: Array<{ column: string; statement: string }>;
                  interaction: string;
                  kind: "matrix";
                }
              | {
                  interaction: string;
                  kind: "match";
                  pairs: Array<{ source: string; target: string }>;
                }
              | { interaction: string; kind: "order"; sequence: Array<string> }
              | { correct: string; interaction: string; kind: "inlineChoice" }
              | {
                  accepted: {
                    acceptedAnswers: Array<string>;
                    collapseWhitespace: boolean;
                    ignoreCase: boolean;
                    kind: "text";
                  };
                  interaction: string;
                  kind: "textEntry";
                }
              | {
                  interaction: string;
                  kind: "numericEntry";
                  tolerance?: { kind: "absolute" | "relative"; value: string };
                  value: string;
                }
              | { expression: string; interaction: string; kind: "mathEntry" }
              | { correct: Array<string>; interaction: string; kind: "hotspot" }
              | {
                  interaction: string;
                  kind: "gapMatch";
                  pairs: Array<{ choice: string; gap: string }>;
                }
              | {
                  interaction: string;
                  kind: "graphPoint";
                  target:
                    | {
                        kind: "points";
                        points: Array<{ x: number; y: number }>;
                      }
                    | {
                        kind: "lines";
                        lines: Array<{
                          through: Array<
                            { x: number; y: number } | { x: number; y: number }
                          >;
                        }>;
                      };
                  tolerance: number;
                }
              | {
                  criteria: Array<{
                    criterion: string;
                    feedback?: { earned: string; missed: string };
                    levels: Array<{ descriptor: string; level: string }>;
                  }>;
                  interaction: string;
                  kind: "extendedText";
                }
              | {
                  criteria: Array<{
                    check: {
                      feature:
                        | {
                            contact: "cross" | "touch";
                            kind: "zero";
                            x: string;
                          }
                        | { kind: "yIntercept"; y: string }
                        | {
                            kind: "extremum";
                            turn: "maximum" | "minimum";
                            x: string;
                            y: string;
                          }
                        | {
                            kind: "asymptote";
                            line:
                              | { kind: "vertical"; x: string }
                              | {
                                  intercept: string;
                                  kind: "sloped";
                                  slope: string;
                                };
                          }
                        | {
                            direction: "falling" | "rising";
                            from: string | null;
                            kind: "interval";
                            to: string | null;
                          }
                        | {
                            kind: "end";
                            limit:
                              "negativeInfinity" | "positiveInfinity" | string;
                            side: "left" | "right";
                          }
                        | { kind: "inflection"; x: string; y: string }
                        | {
                            end?: "closed" | "open";
                            kind: "point";
                            x: string;
                            y: string;
                          };
                      kind: "feature";
                    };
                    criterion: string;
                    feedback: { earned: string; missed: string };
                    requires?: Array<string>;
                  }>;
                  interaction: string;
                  kind: "sketch";
                  tolerances: {
                    asymptote?: string;
                    end?: string;
                    extremum?: string;
                    inflection?: string;
                    interval?: string;
                    point?: string;
                    yIntercept?: string;
                    zero?: string;
                  };
                }
            > | null;
            media: Array<
              | { alt: string; asset: Id<"examAudio">; kind: "audio" }
              | { alt: string; kind: "video"; video: string }
            >;
            points: number;
            prompt: Id<"editorDocuments">;
            reading: Id<"editorDocuments"> | null;
            revision: number;
            rubric: Id<"editorDocuments">;
            scoring:
              | { kind: "allOrNothing" }
              | {
                  floor: number;
                  kind: "perPart";
                  penaltyPerWrongPart?: number;
                  pointsPerPart: number;
                }
              | {
                  bands: Array<{ points: number; wrong: number }>;
                  kind: "wrongParts";
                };
            template:
              | "choice"
              | "choices"
              | "truefalse"
              | "cause"
              | "short"
              | "numeric"
              | "essay"
              | "match"
              | "table"
              | "reason";
          }>;
          title: string;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            canEdit: boolean;
            createdAt: number;
            id: Id<"exams">;
            questionCount: number;
            scope:
              { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
            title: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      open: FunctionReference<
        "query",
        "public",
        { examId: Id<"exams">; slug: string },
        {
          archived: boolean;
          frozenAt?: number;
          id: Id<"exams">;
          questions: Array<{
            answers: Array<
              | {
                  id: string;
                  kind: "choice";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                  options: Array<{ id: string; label: any }>;
                  shuffle: boolean;
                }
              | {
                  columns: Array<{ id: string; label: any }>;
                  id: string;
                  kind: "matrix";
                  label: string;
                  shuffle: boolean;
                  statements: Array<{ id: string; label: any }>;
                }
              | {
                  id: string;
                  kind: "match";
                  label: string;
                  shuffle: boolean;
                  sources: Array<{
                    id: string;
                    label: any;
                    maxMatches: number;
                  }>;
                  targets: Array<{
                    id: string;
                    label: any;
                    maxMatches: number;
                  }>;
                }
              | {
                  id: string;
                  items: Array<{ id: string; label: any }>;
                  kind: "order";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                  shuffle: boolean;
                }
              | {
                  id: string;
                  kind: "inlineChoice";
                  label: string;
                  options: Array<{
                    id: string;
                    label: Array<
                      | {
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          text: string;
                          type: "text";
                        }
                      | {
                          attrs: { latex: string };
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          type: "mathInline";
                        }
                    >;
                  }>;
                  shuffle: boolean;
                }
              | {
                  expectedLength?: number;
                  id: string;
                  kind: "textEntry";
                  label: string;
                }
              | {
                  acceptsFractions: boolean;
                  id: string;
                  kind: "numericEntry";
                  label: string;
                  unit?: string;
                }
              | { id: string; kind: "mathEntry"; label: string }
              | {
                  areas: Array<
                    | {
                        coords: Array<number | number | number | number>;
                        id: string;
                        label: string;
                        shape: "rect";
                      }
                    | {
                        coords: Array<number | number | number>;
                        id: string;
                        label: string;
                        shape: "circle";
                      }
                    | {
                        coords: Array<number | number | number | number>;
                        id: string;
                        label: string;
                        shape: "ellipse";
                      }
                    | {
                        coords: Array<
                          number | number | number | number | number | number
                        >;
                        id: string;
                        label: string;
                        shape: "poly";
                      }
                    | { id: string; label: string; shape: "default" }
                  >;
                  id: string;
                  image: {
                    alt: string;
                    asset: string;
                    height: number;
                    width: number;
                  };
                  kind: "hotspot";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                }
              | {
                  choices: Array<{
                    id: string;
                    label: Array<
                      | {
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          text: string;
                          type: "text";
                        }
                      | {
                          attrs: { latex: string };
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          type: "mathInline";
                        }
                    >;
                    maxMatches: number;
                  }>;
                  gaps: Array<{ id: string }>;
                  id: string;
                  kind: "gapMatch";
                  label: string;
                  shuffle: boolean;
                }
              | {
                  count: number;
                  frame: {
                    kind: "cartesian";
                    x: { max: number; min: number };
                    y: { max: number; min: number };
                  };
                  id: string;
                  kind: "graphPoint";
                  label: string;
                  placing: "points" | "lines";
                  snap?: number;
                }
              | {
                  expectedLines?: number;
                  id: string;
                  kind: "extendedText";
                  label: string;
                }
              | {
                  frame: {
                    kind: "cartesian";
                    x: { max: number; min: number };
                    y: { max: number; min: number };
                  };
                  grid?: number;
                  id: string;
                  kind: "sketch";
                  label: string;
                  marks: Array<"asymptote" | "point">;
                }
            >;
            explanation: Id<"editorDocuments">;
            id: Id<"examQuestions">;
            key: Array<
              | { correct: Array<string>; interaction: string; kind: "choice" }
              | {
                  answers: Array<{ column: string; statement: string }>;
                  interaction: string;
                  kind: "matrix";
                }
              | {
                  interaction: string;
                  kind: "match";
                  pairs: Array<{ source: string; target: string }>;
                }
              | { interaction: string; kind: "order"; sequence: Array<string> }
              | { correct: string; interaction: string; kind: "inlineChoice" }
              | {
                  accepted: {
                    acceptedAnswers: Array<string>;
                    collapseWhitespace: boolean;
                    ignoreCase: boolean;
                    kind: "text";
                  };
                  interaction: string;
                  kind: "textEntry";
                }
              | {
                  interaction: string;
                  kind: "numericEntry";
                  tolerance?: { kind: "absolute" | "relative"; value: string };
                  value: string;
                }
              | { expression: string; interaction: string; kind: "mathEntry" }
              | { correct: Array<string>; interaction: string; kind: "hotspot" }
              | {
                  interaction: string;
                  kind: "gapMatch";
                  pairs: Array<{ choice: string; gap: string }>;
                }
              | {
                  interaction: string;
                  kind: "graphPoint";
                  target:
                    | {
                        kind: "points";
                        points: Array<{ x: number; y: number }>;
                      }
                    | {
                        kind: "lines";
                        lines: Array<{
                          through: Array<
                            { x: number; y: number } | { x: number; y: number }
                          >;
                        }>;
                      };
                  tolerance: number;
                }
              | {
                  criteria: Array<{
                    criterion: string;
                    feedback?: { earned: string; missed: string };
                    levels: Array<{ descriptor: string; level: string }>;
                  }>;
                  interaction: string;
                  kind: "extendedText";
                }
              | {
                  criteria: Array<{
                    check: {
                      feature:
                        | {
                            contact: "cross" | "touch";
                            kind: "zero";
                            x: string;
                          }
                        | { kind: "yIntercept"; y: string }
                        | {
                            kind: "extremum";
                            turn: "maximum" | "minimum";
                            x: string;
                            y: string;
                          }
                        | {
                            kind: "asymptote";
                            line:
                              | { kind: "vertical"; x: string }
                              | {
                                  intercept: string;
                                  kind: "sloped";
                                  slope: string;
                                };
                          }
                        | {
                            direction: "falling" | "rising";
                            from: string | null;
                            kind: "interval";
                            to: string | null;
                          }
                        | {
                            kind: "end";
                            limit:
                              "negativeInfinity" | "positiveInfinity" | string;
                            side: "left" | "right";
                          }
                        | { kind: "inflection"; x: string; y: string }
                        | {
                            end?: "closed" | "open";
                            kind: "point";
                            x: string;
                            y: string;
                          };
                      kind: "feature";
                    };
                    criterion: string;
                    feedback: { earned: string; missed: string };
                    requires?: Array<string>;
                  }>;
                  interaction: string;
                  kind: "sketch";
                  tolerances: {
                    asymptote?: string;
                    end?: string;
                    extremum?: string;
                    inflection?: string;
                    interval?: string;
                    point?: string;
                    yIntercept?: string;
                    zero?: string;
                  };
                }
            > | null;
            media: Array<
              | { alt: string; asset: Id<"examAudio">; kind: "audio" }
              | { alt: string; kind: "video"; video: string }
            >;
            points: number;
            prompt: Id<"editorDocuments">;
            reading: Id<"editorDocuments"> | null;
            revision: number;
            rubric: Id<"editorDocuments">;
            scoring:
              | { kind: "allOrNothing" }
              | {
                  floor: number;
                  kind: "perPart";
                  penaltyPerWrongPart?: number;
                  pointsPerPart: number;
                }
              | {
                  bands: Array<{ points: number; wrong: number }>;
                  kind: "wrongParts";
                };
            template:
              | "choice"
              | "choices"
              | "truefalse"
              | "cause"
              | "short"
              | "numeric"
              | "essay"
              | "match"
              | "table"
              | "reason";
          }>;
          title: string;
        }
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { examId: Id<"exams">; slug: string },
        null
      >;
      rename: FunctionReference<
        "mutation",
        "public",
        { examId: Id<"exams">; slug: string; title: string },
        { id: Id<"exams">; title: string }
      >;
      schedule: FunctionReference<
        "mutation",
        "public",
        {
          closesAt: number;
          examId: Id<"exams">;
          group:
            | { kind: "unit"; unitId: Id<"tenantUnits"> }
            | { cohortId: Id<"tenantCohorts">; kind: "cohort" };
          opensAt: number;
          room: string;
          slug: string;
        },
        { id: Id<"examSittings">; token: string }
      >;
    };
    imports: {
      keys: FunctionReference<
        "mutation",
        "public",
        {
          examId: Id<"exams">;
          keys: Array<{ answer: number; questionId: Id<"examQuestions"> }>;
          slug: string;
        },
        { keyed: number }
      >;
      place: FunctionReference<
        "mutation",
        "public",
        {
          examId: Id<"exams">;
          questions: Array<{
            answer: number | null;
            explanation: string;
            figures: Array<{ alt: string; asset: Id<"examAssets"> }>;
            number: number | null;
            options: Array<string>;
            prompt: string;
          }>;
          slug: string;
        },
        {
          keyless: number;
          left: number;
          placed: Array<{ id: Id<"examQuestions">; number: number | null }>;
        }
      >;
    };
    joins: {
      join: FunctionReference<
        "mutation",
        "public",
        { sittingId?: Id<"examSittings">; slug: string; token: string },
        | { outcome: "joined"; sittingId: Id<"examSittings"> }
        | {
            outcome: "refused";
            reason:
              | "NotAdmitted"
              | "SeatLimit"
              | "SittingNotOpen"
              | "TokenRefused"
              | "TooManyTries";
          }
      >;
    };
    presence: {
      join: FunctionReference<
        "mutation",
        "public",
        { examId: Id<"exams">; session: string; slug: string },
        { token: string }
      >;
      leave: FunctionReference<"mutation", "public", { token: string }, null>;
      list: FunctionReference<
        "query",
        "public",
        { examId: Id<"exams">; slug: string },
        Array<{
          id: Id<"tenantPeople">;
          image?: string;
          mascot: string;
          name: string;
        }>
      >;
    };
    questions: {
      add: FunctionReference<
        "mutation",
        "public",
        {
          after: Id<"examQuestions"> | null;
          examId: Id<"exams">;
          slug: string;
        },
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          explanation: Id<"editorDocuments">;
          id: Id<"examQuestions">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          points: number;
          prompt: Id<"editorDocuments">;
          reading: Id<"editorDocuments"> | null;
          revision: number;
          rubric: Id<"editorDocuments">;
          scoring:
            | { kind: "allOrNothing" }
            | {
                floor: number;
                kind: "perPart";
                penaltyPerWrongPart?: number;
                pointsPerPart: number;
              }
            | {
                bands: Array<{ points: number; wrong: number }>;
                kind: "wrongParts";
              };
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        }
      >;
      answer: FunctionReference<
        "mutation",
        "public",
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          examId: Id<"exams">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          questionId: Id<"examQuestions">;
          revision: number;
          slug: string;
        },
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          explanation: Id<"editorDocuments">;
          id: Id<"examQuestions">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          points: number;
          prompt: Id<"editorDocuments">;
          reading: Id<"editorDocuments"> | null;
          revision: number;
          rubric: Id<"editorDocuments">;
          scoring:
            | { kind: "allOrNothing" }
            | {
                floor: number;
                kind: "perPart";
                penaltyPerWrongPart?: number;
                pointsPerPart: number;
              }
            | {
                bands: Array<{ points: number; wrong: number }>;
                kind: "wrongParts";
              };
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        }
      >;
      copy: FunctionReference<
        "mutation",
        "public",
        { examId: Id<"exams">; questionId: Id<"examQuestions">; slug: string },
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          explanation: Id<"editorDocuments">;
          id: Id<"examQuestions">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          points: number;
          prompt: Id<"editorDocuments">;
          reading: Id<"editorDocuments"> | null;
          revision: number;
          rubric: Id<"editorDocuments">;
          scoring:
            | { kind: "allOrNothing" }
            | {
                floor: number;
                kind: "perPart";
                penaltyPerWrongPart?: number;
                pointsPerPart: number;
              }
            | {
                bands: Array<{ points: number; wrong: number }>;
                kind: "wrongParts";
              };
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        }
      >;
      media: FunctionReference<
        "mutation",
        "public",
        {
          examId: Id<"exams">;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          questionId: Id<"examQuestions">;
          slug: string;
        },
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          explanation: Id<"editorDocuments">;
          id: Id<"examQuestions">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          points: number;
          prompt: Id<"editorDocuments">;
          reading: Id<"editorDocuments"> | null;
          revision: number;
          rubric: Id<"editorDocuments">;
          scoring:
            | { kind: "allOrNothing" }
            | {
                floor: number;
                kind: "perPart";
                penaltyPerWrongPart?: number;
                pointsPerPart: number;
              }
            | {
                bands: Array<{ points: number; wrong: number }>;
                kind: "wrongParts";
              };
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        }
      >;
      move: FunctionReference<
        "mutation",
        "public",
        {
          examId: Id<"exams">;
          index: number;
          questionId: Id<"examQuestions">;
          slug: string;
        },
        { questions: Array<Id<"examQuestions">> }
      >;
      points: FunctionReference<
        "mutation",
        "public",
        {
          examId: Id<"exams">;
          points: number;
          questionId: Id<"examQuestions">;
          slug: string;
        },
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          explanation: Id<"editorDocuments">;
          id: Id<"examQuestions">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          points: number;
          prompt: Id<"editorDocuments">;
          reading: Id<"editorDocuments"> | null;
          revision: number;
          rubric: Id<"editorDocuments">;
          scoring:
            | { kind: "allOrNothing" }
            | {
                floor: number;
                kind: "perPart";
                penaltyPerWrongPart?: number;
                pointsPerPart: number;
              }
            | {
                bands: Array<{ points: number; wrong: number }>;
                kind: "wrongParts";
              };
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        }
      >;
      reading: FunctionReference<
        "mutation",
        "public",
        {
          examId: Id<"exams">;
          questionId: Id<"examQuestions">;
          slug: string;
          source: "new" | "none" | Id<"examQuestions">;
        },
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          explanation: Id<"editorDocuments">;
          id: Id<"examQuestions">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          points: number;
          prompt: Id<"editorDocuments">;
          reading: Id<"editorDocuments"> | null;
          revision: number;
          rubric: Id<"editorDocuments">;
          scoring:
            | { kind: "allOrNothing" }
            | {
                floor: number;
                kind: "perPart";
                penaltyPerWrongPart?: number;
                pointsPerPart: number;
              }
            | {
                bands: Array<{ points: number; wrong: number }>;
                kind: "wrongParts";
              };
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        }
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { examId: Id<"exams">; questionId: Id<"examQuestions">; slug: string },
        { questions: Array<Id<"examQuestions">> }
      >;
      scoring: FunctionReference<
        "mutation",
        "public",
        {
          examId: Id<"exams">;
          questionId: Id<"examQuestions">;
          scoring: "allOrNothing" | "perPart" | "wrongParts";
          slug: string;
        },
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          explanation: Id<"editorDocuments">;
          id: Id<"examQuestions">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          points: number;
          prompt: Id<"editorDocuments">;
          reading: Id<"editorDocuments"> | null;
          revision: number;
          rubric: Id<"editorDocuments">;
          scoring:
            | { kind: "allOrNothing" }
            | {
                floor: number;
                kind: "perPart";
                penaltyPerWrongPart?: number;
                pointsPerPart: number;
              }
            | {
                bands: Array<{ points: number; wrong: number }>;
                kind: "wrongParts";
              };
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        }
      >;
      template: FunctionReference<
        "mutation",
        "public",
        {
          examId: Id<"exams">;
          labels: Array<string>;
          questionId: Id<"examQuestions">;
          revision: number;
          slug: string;
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        },
        {
          answers: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          explanation: Id<"editorDocuments">;
          id: Id<"examQuestions">;
          key: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          > | null;
          media: Array<
            | { alt: string; asset: Id<"examAudio">; kind: "audio" }
            | { alt: string; kind: "video"; video: string }
          >;
          points: number;
          prompt: Id<"editorDocuments">;
          reading: Id<"editorDocuments"> | null;
          revision: number;
          rubric: Id<"editorDocuments">;
          scoring:
            | { kind: "allOrNothing" }
            | {
                floor: number;
                kind: "perPart";
                penaltyPerWrongPart?: number;
                pointsPerPart: number;
              }
            | {
                bands: Array<{ points: number; wrong: number }>;
                kind: "wrongParts";
              };
          template:
            | "choice"
            | "choices"
            | "truefalse"
            | "cause"
            | "short"
            | "numeric"
            | "essay"
            | "match"
            | "table"
            | "reason";
        }
      >;
    };
    reads: {
      canRead: FunctionReference<
        "query",
        "public",
        { examId: Id<"exams">; slug: string },
        { tenantId: Id<"tenants"> }
      >;
      read: FunctionReference<
        "action",
        "public",
        {
          examId: Id<"exams">;
          slug: string;
          source:
            | {
                kind: "pages";
                pages: Array<{ image: Id<"bucketFiles">; text: string }>;
              }
            | { images: Array<Id<"examAssets">>; kind: "text"; text: string };
        },
        {
          keys: Array<{ answer: number; number: number }>;
          questions: Array<{
            answer: number | null;
            explanation: string;
            figures: Array<{
              alt: string;
              box: {
                bottom: number;
                left: number;
                right: number;
                top: number;
              } | null;
              image: number | null;
              page: number | null;
            }>;
            number: number | null;
            options: Array<string>;
            prompt: string;
          }>;
        }
      >;
    };
    results: {
      results: {
        attempt: FunctionReference<
          "query",
          "public",
          {
            attemptId: Id<"examAttempts">;
            sittingId: Id<"examSittings">;
            slug: string;
          },
          {
            name: string;
            points: number;
            questions: Array<{
              earned: number;
              id: Id<"examQuestions">;
              number: number;
              optionIds: Array<string>;
              optionScript: "arabic" | "latin";
              points: number;
              response:
                | Array<string>
                | { text: string }
                | { pairs: Array<{ source: string; target: string }> }
                | { cells: Array<{ column: string; statement: string }> };
              sourceIds: Array<string>;
              targetIds: Array<string>;
              targetScript: "arabic" | "latin";
              verdict: "correct" | "incorrect" | "partial" | "pending";
            }>;
          } | null
        >;
        byQuestion: FunctionReference<
          "query",
          "public",
          {
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            questionId: Id<"examQuestions">;
            search?: string;
            sittingId: Id<"examSittings">;
            slug: string;
            verdict?: "correct" | "incorrect" | "partial" | "pending";
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              attemptId: Id<"examAttempts">;
              name: string;
              points: number;
              response:
                | Array<string>
                | { text: string }
                | { pairs: Array<{ source: string; target: string }> }
                | { cells: Array<{ column: string; statement: string }> };
              verdict: "correct" | "incorrect" | "partial" | "pending";
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          }
        >;
        byStudent: FunctionReference<
          "query",
          "public",
          {
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            search?: string;
            sittingId: Id<"examSittings">;
            slug: string;
            state?: "inProgress" | "locked" | "closing" | "submitted";
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              answered: number | null;
              attemptId: Id<"examAttempts">;
              awaySeconds: number | null;
              exits: number | null;
              name: string;
              pending: number | null;
              points: number | null;
              state: "inProgress" | "locked" | "closing" | "submitted";
              submittedAt: number | null;
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          }
        >;
        grade: FunctionReference<
          "mutation",
          "public",
          {
            attemptId: Id<"examAttempts">;
            points: number;
            questionId: Id<"examQuestions">;
            sittingId: Id<"examSittings">;
            slug: string;
          },
          null
        >;
        integrity: FunctionReference<
          "query",
          "public",
          { sittingId: Id<"examSittings">; slug: string },
          {
            rows: Array<{
              attemptId: Id<"examAttempts">;
              awaySeconds: number;
              blur: number;
              copy: number;
              disconnect: number;
              exits: number;
              fullscreenExit: number;
              name: string;
              paste: number;
              secondTab: number;
            }>;
            students: number;
          }
        >;
        mine: FunctionReference<
          "query",
          "public",
          { sittingId: Id<"examSittings">; slug: string },
          {
            points: number;
            questions: Array<{
              earned: number;
              id: Id<"examQuestions">;
              number: number;
              optionIds: Array<string>;
              optionScript: "arabic" | "latin";
              points: number;
              response:
                | Array<string>
                | { text: string }
                | { pairs: Array<{ source: string; target: string }> }
                | { cells: Array<{ column: string; statement: string }> };
              sourceIds: Array<string>;
              targetIds: Array<string>;
              targetScript: "arabic" | "latin";
              verdict: "correct" | "incorrect" | "partial" | "pending";
            }>;
          } | null
        >;
        overview: FunctionReference<
          "query",
          "public",
          { sittingId: Id<"examSittings">; slug: string },
          {
            can: Array<"result.grade" | "result.release" | "result.view">;
            questions: Array<{
              id: Id<"examQuestions">;
              number: number;
              optionIds: Array<string>;
              optionScript: "arabic" | "latin";
              points: number;
              sourceIds: Array<string>;
              targetIds: Array<string>;
              targetScript: "arabic" | "latin";
            }>;
            releasedAt: number | null;
            sitting: {
              closesAt: number;
              cohortId: Id<"tenantCohorts"> | null;
              examId: Id<"exams">;
              examTitle: string;
              id: Id<"examSittings">;
              opensAt: number;
              room: string;
              state: "scheduled" | "open" | "closed";
              timeZone: string;
              unitId: Id<"tenantUnits">;
            };
          }
        >;
        questionStats: FunctionReference<
          "query",
          "public",
          {
            questionId: Id<"examQuestions">;
            sittingId: Id<"examSittings">;
            slug: string;
          },
          {
            answered: number;
            complete: boolean;
            correct: number;
            counted: number;
            incorrect: number;
            optionCounts: Array<{ count: number; optionId: string }>;
            partial: number;
            pending: number;
          }
        >;
        release: FunctionReference<
          "mutation",
          "public",
          { sittingId: Id<"examSittings">; slug: string },
          null
        >;
      };
    };
    rooms: {
      exam: FunctionReference<
        "query",
        "public",
        { examId: Id<"exams">; slug: string },
        { id: Id<"exams">; title: string }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          examId: Id<"exams">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
          state?: "scheduled" | "open" | "closed";
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            canChange: boolean;
            closesAt: number;
            group:
              | { kind: "unit"; unitId: Id<"tenantUnits"> }
              | { cohortId: Id<"tenantCohorts">; kind: "cohort" };
            groupName: string;
            id: Id<"examSittings">;
            opensAt: number;
            room: string;
            state: "scheduled" | "open" | "closed";
            timeZone: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    screens: {
      beat: FunctionReference<
        "mutation",
        "public",
        {
          attemptId: Id<"examAttempts">;
          deviceId: string;
          session: string;
          slug: string;
        },
        { token: string }
      >;
      look: FunctionReference<
        "mutation",
        "public",
        {
          attemptId: Id<"examAttempts">;
          deviceId: string;
          questionId: Id<"examQuestions">;
          slug: string;
        },
        null
      >;
      offline: FunctionReference<
        "query",
        "public",
        { sittingId: Id<"examSittings">; slug: string },
        Array<{ attemptId: Id<"examAttempts">; since: number }>
      >;
      screen: FunctionReference<
        "query",
        "public",
        {
          attemptId: Id<"examAttempts">;
          sittingId: Id<"examSittings">;
          slug: string;
        },
        {
          at: number;
          interactions: Array<
            | {
                id: string;
                kind: "choice";
                label: string;
                maxChoices: number;
                minChoices: number;
                options: Array<{ id: string; label: any }>;
                shuffle: boolean;
              }
            | {
                columns: Array<{ id: string; label: any }>;
                id: string;
                kind: "matrix";
                label: string;
                shuffle: boolean;
                statements: Array<{ id: string; label: any }>;
              }
            | {
                id: string;
                kind: "match";
                label: string;
                shuffle: boolean;
                sources: Array<{ id: string; label: any; maxMatches: number }>;
                targets: Array<{ id: string; label: any; maxMatches: number }>;
              }
            | {
                id: string;
                items: Array<{ id: string; label: any }>;
                kind: "order";
                label: string;
                maxChoices: number;
                minChoices: number;
                shuffle: boolean;
              }
            | {
                id: string;
                kind: "inlineChoice";
                label: string;
                options: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                }>;
                shuffle: boolean;
              }
            | {
                expectedLength?: number;
                id: string;
                kind: "textEntry";
                label: string;
              }
            | {
                acceptsFractions: boolean;
                id: string;
                kind: "numericEntry";
                label: string;
                unit?: string;
              }
            | { id: string; kind: "mathEntry"; label: string }
            | {
                areas: Array<
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "rect";
                    }
                  | {
                      coords: Array<number | number | number>;
                      id: string;
                      label: string;
                      shape: "circle";
                    }
                  | {
                      coords: Array<number | number | number | number>;
                      id: string;
                      label: string;
                      shape: "ellipse";
                    }
                  | {
                      coords: Array<
                        number | number | number | number | number | number
                      >;
                      id: string;
                      label: string;
                      shape: "poly";
                    }
                  | { id: string; label: string; shape: "default" }
                >;
                id: string;
                image: {
                  alt: string;
                  asset: string;
                  height: number;
                  width: number;
                };
                kind: "hotspot";
                label: string;
                maxChoices: number;
                minChoices: number;
              }
            | {
                choices: Array<{
                  id: string;
                  label: Array<
                    | {
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        text: string;
                        type: "text";
                      }
                    | {
                        attrs: { latex: string };
                        marks?: Array<
                          | {
                              type:
                                | "bold"
                                | "italic"
                                | "underline"
                                | "code"
                                | "subscript"
                                | "superscript";
                            }
                          | {
                              attrs: { variant: "success" | "warning" | null };
                              type: "highlight";
                            }
                          | { attrs: { href: string }; type: "link" }
                        >;
                        type: "mathInline";
                      }
                  >;
                  maxMatches: number;
                }>;
                gaps: Array<{ id: string }>;
                id: string;
                kind: "gapMatch";
                label: string;
                shuffle: boolean;
              }
            | {
                count: number;
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                id: string;
                kind: "graphPoint";
                label: string;
                placing: "points" | "lines";
                snap?: number;
              }
            | {
                expectedLines?: number;
                id: string;
                kind: "extendedText";
                label: string;
              }
            | {
                frame: {
                  kind: "cartesian";
                  x: { max: number; min: number };
                  y: { max: number; min: number };
                };
                grid?: number;
                id: string;
                kind: "sketch";
                label: string;
                marks: Array<"asymptote" | "point">;
              }
          >;
          number: number;
          prompt: string;
          response:
            | Array<string>
            | { text: string }
            | { pairs: Array<{ source: string; target: string }> }
            | { cells: Array<{ column: string; statement: string }> }
            | null;
        } | null
      >;
      seats: FunctionReference<
        "query",
        "public",
        { sittingId: Id<"examSittings">; slug: string },
        {
          away: number;
          finished: number;
          locked: number;
          offline: number;
          working: number;
        }
      >;
    };
    sittings: {
      addMinutes: FunctionReference<
        "mutation",
        "public",
        {
          attemptId: Id<"examAttempts">;
          minutes: number;
          reason:
            | "power-outage"
            | "device-problem"
            | "network-problem"
            | "health"
            | "rule-break"
            | "other";
          sittingId: Id<"examSittings">;
          slug: string;
        },
        null
      >;
      allowDevice: FunctionReference<
        "mutation",
        "public",
        {
          attemptId: Id<"examAttempts">;
          sittingId: Id<"examSittings">;
          slug: string;
        },
        null
      >;
      answer: FunctionReference<
        "mutation",
        "public",
        {
          deviceId: string;
          questionId: Id<"examQuestions">;
          response:
            | Array<string>
            | { text: string }
            | { pairs: Array<{ source: string; target: string }> }
            | { cells: Array<{ column: string; statement: string }> };
          sittingId: Id<"examSittings">;
          slug: string;
          version: number;
        },
        null
      >;
      cancel: FunctionReference<
        "mutation",
        "public",
        { sittingId: Id<"examSittings">; slug: string },
        null
      >;
      changeToken: FunctionReference<
        "mutation",
        "public",
        { sittingId: Id<"examSittings">; slug: string },
        { token: string }
      >;
      close: FunctionReference<
        "mutation",
        "public",
        { sittingId: Id<"examSittings">; slug: string },
        null
      >;
      dashboard: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          sittingId: Id<"examSittings">;
          slug: string;
        },
        {
          attempts: {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              away: boolean;
              deadline: number;
              id: Id<"examAttempts">;
              lastActiveAt: number;
              latestSignal: {
                at: number;
                kind:
                  | "exit"
                  | "blur"
                  | "fullscreenExit"
                  | "copy"
                  | "paste"
                  | "secondTab"
                  | "disconnect"
                  | "return";
              } | null;
              mascot: string | null;
              name: string;
              state: "inProgress" | "locked" | "closing" | "submitted";
            }>;
          };
          can: Array<"sitting.proctor" | "sitting.schedule" | "sitting.view">;
          canViewResults: boolean;
          sitting: {
            closesAt: number;
            cohortId: Id<"tenantCohorts"> | null;
            examId: Id<"exams">;
            examTitle: string;
            id: Id<"examSittings">;
            opensAt: number;
            room: string;
            state: "scheduled" | "open" | "closed";
            timeZone: string;
            unitId: Id<"tenantUnits">;
          };
          token: string | null;
        }
      >;
      enter: FunctionReference<
        "mutation",
        "public",
        {
          deviceId: string;
          sittingId: Id<"examSittings">;
          slug: string;
          token: string;
        },
        | {
            attempt: Id<"examAttempts">;
            deadline: number;
            outcome: "admitted";
            serverNow: number;
            state: "inProgress" | "locked" | "closing" | "submitted";
          }
        | { outcome: "refused"; reason: "TokenRefused" | "TooManyTries" }
      >;
      expected: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          sittingId: Id<"examSittings">;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            id: Id<"tenantPeople">;
            mascot: string | null;
            name: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      finish: FunctionReference<
        "mutation",
        "public",
        { deviceId: string; sittingId: Id<"examSittings">; slug: string },
        null
      >;
      flag: FunctionReference<
        "mutation",
        "public",
        {
          deviceId: string;
          flagged: boolean;
          questionId: Id<"examQuestions">;
          sittingId: Id<"examSittings">;
          slug: string;
        },
        null
      >;
      images: FunctionReference<
        "query",
        "public",
        {
          assets: Array<Id<"examAssets">>;
          deviceId: string;
          sittingId: Id<"examSittings">;
          slug: string;
        },
        Array<{ id: Id<"examAssets">; url: string }>
      >;
      lastAnswer: FunctionReference<
        "query",
        "public",
        {
          attemptId: Id<"examAttempts">;
          sittingId: Id<"examSittings">;
          slug: string;
        },
        number | null
      >;
      lock: FunctionReference<
        "mutation",
        "public",
        {
          attemptId: Id<"examAttempts">;
          reason:
            | "power-outage"
            | "device-problem"
            | "network-problem"
            | "health"
            | "rule-break"
            | "other";
          sittingId: Id<"examSittings">;
          slug: string;
        },
        null
      >;
      mine: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          attempt: "inProgress" | "locked" | "closing" | "submitted" | null;
          attemptId: Id<"examAttempts"> | null;
          closesAt: number;
          cohortId: Id<"tenantCohorts"> | null;
          examId: Id<"exams">;
          examTitle: string;
          id: Id<"examSittings">;
          opensAt: number;
          resultsReleased: boolean;
          room: string;
          score: { points: number; total: number } | null;
          state: "scheduled" | "open" | "closed";
          timeZone: string;
          unitId: Id<"tenantUnits">;
        }>
      >;
      paper: FunctionReference<
        "query",
        "public",
        { deviceId: string; sittingId: Id<"examSittings">; slug: string },
        {
          questions: Array<{
            id: Id<"examQuestions">;
            interactions: Array<
              | {
                  id: string;
                  kind: "choice";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                  options: Array<{ id: string; label: any }>;
                  shuffle: boolean;
                }
              | {
                  columns: Array<{ id: string; label: any }>;
                  id: string;
                  kind: "matrix";
                  label: string;
                  shuffle: boolean;
                  statements: Array<{ id: string; label: any }>;
                }
              | {
                  id: string;
                  kind: "match";
                  label: string;
                  shuffle: boolean;
                  sources: Array<{
                    id: string;
                    label: any;
                    maxMatches: number;
                  }>;
                  targets: Array<{
                    id: string;
                    label: any;
                    maxMatches: number;
                  }>;
                }
              | {
                  id: string;
                  items: Array<{ id: string; label: any }>;
                  kind: "order";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                  shuffle: boolean;
                }
              | {
                  id: string;
                  kind: "inlineChoice";
                  label: string;
                  options: Array<{
                    id: string;
                    label: Array<
                      | {
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          text: string;
                          type: "text";
                        }
                      | {
                          attrs: { latex: string };
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          type: "mathInline";
                        }
                    >;
                  }>;
                  shuffle: boolean;
                }
              | {
                  expectedLength?: number;
                  id: string;
                  kind: "textEntry";
                  label: string;
                }
              | {
                  acceptsFractions: boolean;
                  id: string;
                  kind: "numericEntry";
                  label: string;
                  unit?: string;
                }
              | { id: string; kind: "mathEntry"; label: string }
              | {
                  areas: Array<
                    | {
                        coords: Array<number | number | number | number>;
                        id: string;
                        label: string;
                        shape: "rect";
                      }
                    | {
                        coords: Array<number | number | number>;
                        id: string;
                        label: string;
                        shape: "circle";
                      }
                    | {
                        coords: Array<number | number | number | number>;
                        id: string;
                        label: string;
                        shape: "ellipse";
                      }
                    | {
                        coords: Array<
                          number | number | number | number | number | number
                        >;
                        id: string;
                        label: string;
                        shape: "poly";
                      }
                    | { id: string; label: string; shape: "default" }
                  >;
                  id: string;
                  image: {
                    alt: string;
                    asset: string;
                    height: number;
                    width: number;
                  };
                  kind: "hotspot";
                  label: string;
                  maxChoices: number;
                  minChoices: number;
                }
              | {
                  choices: Array<{
                    id: string;
                    label: Array<
                      | {
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          text: string;
                          type: "text";
                        }
                      | {
                          attrs: { latex: string };
                          marks?: Array<
                            | {
                                type:
                                  | "bold"
                                  | "italic"
                                  | "underline"
                                  | "code"
                                  | "subscript"
                                  | "superscript";
                              }
                            | {
                                attrs: {
                                  variant: "success" | "warning" | null;
                                };
                                type: "highlight";
                              }
                            | { attrs: { href: string }; type: "link" }
                          >;
                          type: "mathInline";
                        }
                    >;
                    maxMatches: number;
                  }>;
                  gaps: Array<{ id: string }>;
                  id: string;
                  kind: "gapMatch";
                  label: string;
                  shuffle: boolean;
                }
              | {
                  count: number;
                  frame: {
                    kind: "cartesian";
                    x: { max: number; min: number };
                    y: { max: number; min: number };
                  };
                  id: string;
                  kind: "graphPoint";
                  label: string;
                  placing: "points" | "lines";
                  snap?: number;
                }
              | {
                  expectedLines?: number;
                  id: string;
                  kind: "extendedText";
                  label: string;
                }
              | {
                  frame: {
                    kind: "cartesian";
                    x: { max: number; min: number };
                    y: { max: number; min: number };
                  };
                  grid?: number;
                  id: string;
                  kind: "sketch";
                  label: string;
                  marks: Array<"asymptote" | "point">;
                }
            >;
            number: number;
          }>;
        }
      >;
      prompt: FunctionReference<
        "query",
        "public",
        {
          deviceId: string;
          questionId: Id<"examQuestions">;
          sittingId: Id<"examSittings">;
          slug: string;
        },
        {
          media: Array<
            | { alt: string; kind: "audio"; url: string }
            | { alt: string; kind: "video"; video: string }
          >;
          prompt: string;
          reading: string | null;
        }
      >;
      reschedule: FunctionReference<
        "mutation",
        "public",
        {
          closesAt: number;
          opensAt: number;
          room: string;
          sittingId: Id<"examSittings">;
          slug: string;
        },
        null
      >;
      saved: FunctionReference<
        "query",
        "public",
        { deviceId: string; sittingId: Id<"examSittings">; slug: string },
        {
          answers: Array<{
            question: Id<"examQuestions">;
            response:
              | Array<string>
              | { text: string }
              | { pairs: Array<{ source: string; target: string }> }
              | { cells: Array<{ column: string; statement: string }> };
            version: number;
          }>;
          flagged: Array<string>;
        }
      >;
      signal: FunctionReference<
        "mutation",
        "public",
        {
          attemptId: Id<"examAttempts">;
          deviceId: string;
          kind:
            | "exit"
            | "blur"
            | "fullscreenExit"
            | "copy"
            | "paste"
            | "secondTab"
            | "disconnect"
            | "return";
          since?: number;
          slug: string;
        },
        null
      >;
      signals: FunctionReference<
        "query",
        "public",
        {
          attemptId: Id<"examAttempts">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          sittingId: Id<"examSittings">;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            at: number;
            kind:
              | "exit"
              | "blur"
              | "fullscreenExit"
              | "copy"
              | "paste"
              | "secondTab"
              | "disconnect"
              | "return";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      student: FunctionReference<
        "query",
        "public",
        { sittingId: Id<"examSittings">; slug: string },
        {
          attempt: {
            deadline: number;
            id: Id<"examAttempts">;
            startedAt: number;
            state: "inProgress" | "locked" | "closing" | "submitted";
          } | null;
          sitting: {
            closesAt: number;
            cohortId: Id<"tenantCohorts"> | null;
            examId: Id<"exams">;
            examTitle: string;
            id: Id<"examSittings">;
            opensAt: number;
            room: string;
            state: "scheduled" | "open" | "closed";
            timeZone: string;
            unitId: Id<"tenantUnits">;
          };
        }
      >;
      unlock: FunctionReference<
        "mutation",
        "public",
        {
          attemptId: Id<"examAttempts">;
          reason:
            | "power-outage"
            | "device-problem"
            | "network-problem"
            | "health"
            | "rule-break"
            | "other";
          sittingId: Id<"examSittings">;
          slug: string;
        },
        null
      >;
    };
  };
  guardians: {
    family: {
      children: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          linkId: Id<"guardianLinks">;
          staffCheck: boolean;
          status: "pending" | "verified" | "expired" | "revoked" | "withdrawn";
          student: {
            email: string | null;
            id: Id<"tenantPeople">;
            name: string;
          };
        }>
      >;
      confirm: FunctionReference<
        "mutation",
        "public",
        { linkId: Id<"guardianLinks">; nisn: string; slug: string },
        "verified" | "refused"
      >;
      grades: FunctionReference<
        "query",
        "public",
        { linkId: Id<"guardianLinks">; slug: string },
        Array<{
          band?: string;
          className: string;
          id: Id<"classGrades">;
          kktp: "reached" | "notReached";
          period: string;
          value: number;
        }>
      >;
      narratives: FunctionReference<
        "query",
        "public",
        { linkId: Id<"guardianLinks">; slug: string },
        Array<{ className: string; id: Id<"insightNarratives">; text: string }>
      >;
      withdraw: FunctionReference<
        "mutation",
        "public",
        { linkId: Id<"guardianLinks">; slug: string },
        {
          linkId: Id<"guardianLinks">;
          staffCheck: boolean;
          status: "pending" | "verified" | "expired" | "revoked" | "withdrawn";
          student: {
            email: string | null;
            id: Id<"tenantPeople">;
            name: string;
          };
        }
      >;
    };
    links: {
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            email: string;
            expiresAt: number;
            guardian: { id: Id<"tenantPeople">; name: string };
            id: Id<"guardianLinks">;
            mismatches: number;
            status:
              "pending" | "verified" | "expired" | "revoked" | "withdrawn";
            student: { id: Id<"tenantPeople">; name: string };
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      mine: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          email: string;
          guardianName: string;
          id: Id<"guardianLinks">;
          status: "pending" | "verified" | "expired" | "revoked" | "withdrawn";
        }>
      >;
      readdress: FunctionReference<
        "mutation",
        "public",
        { email: string; linkId: Id<"guardianLinks">; slug: string },
        {
          email: string;
          expiresAt: number;
          guardian: { id: Id<"tenantPeople">; name: string };
          id: Id<"guardianLinks">;
          mismatches: number;
          status: "pending" | "verified" | "expired" | "revoked" | "withdrawn";
          student: { id: Id<"tenantPeople">; name: string };
        }
      >;
      revoke: FunctionReference<
        "mutation",
        "public",
        { linkId: Id<"guardianLinks">; slug: string },
        {
          email: string;
          expiresAt: number;
          guardian: { id: Id<"tenantPeople">; name: string };
          id: Id<"guardianLinks">;
          mismatches: number;
          status: "pending" | "verified" | "expired" | "revoked" | "withdrawn";
          student: { id: Id<"tenantPeople">; name: string };
        }
      >;
      start: FunctionReference<
        "mutation",
        "public",
        {
          email: string;
          guardianName: string;
          slug: string;
          studentId: Id<"tenantPeople">;
        },
        {
          email: string;
          expiresAt: number;
          guardian: { id: Id<"tenantPeople">; name: string };
          id: Id<"guardianLinks">;
          mismatches: number;
          status: "pending" | "verified" | "expired" | "revoked" | "withdrawn";
          student: { id: Id<"tenantPeople">; name: string };
        }
      >;
      verify: FunctionReference<
        "mutation",
        "public",
        { linkId: Id<"guardianLinks">; slug: string },
        {
          email: string;
          expiresAt: number;
          guardian: { id: Id<"tenantPeople">; name: string };
          id: Id<"guardianLinks">;
          mismatches: number;
          status: "pending" | "verified" | "expired" | "revoked" | "withdrawn";
          student: { id: Id<"tenantPeople">; name: string };
        }
      >;
    };
    requests: {
      answer: FunctionReference<
        "mutation",
        "public",
        {
          decision: "approved" | "declined";
          linkId: Id<"guardianLinks">;
          requestId: Id<"guardianRequests">;
          slug: string;
        },
        null
      >;
      ask: FunctionReference<
        "mutation",
        "public",
        {
          kind: "reportCopy" | "dataCorrection";
          linkId: Id<"guardianLinks">;
          slug: string;
          text: string;
        },
        null
      >;
      ofLink: FunctionReference<
        "query",
        "public",
        { linkId: Id<"guardianLinks">; slug: string },
        Array<{
          createdAt: number;
          id: Id<"guardianRequests">;
          kind: "reportCopy" | "dataCorrection";
          state: "waiting" | "approved" | "declined";
          text: string;
        }>
      >;
      waiting: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            createdAt: number;
            id: Id<"guardianRequests">;
            kind: "reportCopy" | "dataCorrection";
            linkId: Id<"guardianLinks">;
            state: "waiting" | "approved" | "declined";
            student: string;
            text: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
  };
  identity: {
    cards: {
      enroll: FunctionReference<
        "mutation",
        "public",
        {
          loginName: string;
          name: string;
          slug: string;
          unitId: Id<"tenantUnits">;
        },
        {
          code: string;
          expiresAt: number;
          loginName: string;
          personId: Id<"tenantPeople">;
        }
      >;
      issue: FunctionReference<
        "mutation",
        "public",
        { loginName: string; personId: Id<"tenantPeople">; slug: string },
        {
          code: string;
          expiresAt: number;
          loginName: string;
          personId: Id<"tenantPeople">;
        }
      >;
      print: FunctionReference<
        "mutation",
        "public",
        { personId: Id<"tenantPeople">; slug: string },
        null
      >;
      redeem: FunctionReference<
        "mutation",
        "public",
        {
          code: string;
          deviceId: string;
          loginName: string;
          password: string;
          slug: string;
        },
        | { loginName: string; outcome: "redeemed" }
        | {
            outcome: "refused";
            reason:
              | "expired"
              | "invalid"
              | "passwordRejected"
              | "passwordTooLong"
              | "passwordTooShort"
              | "rateLimited"
              | "used";
          }
      >;
      reissue: FunctionReference<
        "mutation",
        "public",
        { personId: Id<"tenantPeople">; slug: string },
        {
          code: string;
          expiresAt: number;
          loginName: string;
          personId: Id<"tenantPeople">;
        }
      >;
    };
    logins: {
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            issuedAt: number;
            loginName: string;
            person: { id: Id<"tenantPeople">; name: string };
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      rename: FunctionReference<
        "mutation",
        "public",
        { loginName: string; personId: Id<"tenantPeople">; slug: string },
        string
      >;
    };
  };
  insight: {
    drafts: {
      ask: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; personId: Id<"tenantPeople">; slug: string },
        null
      >;
    };
    narratives: {
      share: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; personId: Id<"tenantPeople">; slug: string },
        null
      >;
      withdraw: FunctionReference<
        "mutation",
        "public",
        { classId: Id<"classes">; personId: Id<"tenantPeople">; slug: string },
        null
      >;
      write: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          personId: Id<"tenantPeople">;
          slug: string;
          text: string;
        },
        null
      >;
    };
    practice: {
      share: FunctionReference<
        "mutation",
        "public",
        { countryKey: string; examKey: string; slug: string; trackKey: string },
        null
      >;
      stop: FunctionReference<
        "mutation",
        "public",
        { countryKey: string; examKey: string; slug: string; trackKey: string },
        null
      >;
      topics: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          countryKey: string;
          examKey: string;
          mean: number;
          sets: number;
          shared: boolean;
          trackKey: string;
        }>
      >;
    };
    reads: {
      classes: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            cohortId: Id<"tenantCohorts">;
            id: Id<"classes">;
            name: string;
            periodId: Id<"tenantPeriods">;
            slug: string;
            status: "active" | "archived";
            subject?: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      mine: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          competency: string;
          earned: number;
          observations: number;
          possible: number;
          rating: number;
        }>
      >;
      ofClass: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        {
          forecasts: boolean;
          kktp: number;
          students: Array<{
            draft: { text: string | null } | null;
            email: string | null;
            id: Id<"tenantPeople">;
            name: string;
            narrative: { shared: boolean; text: string } | null;
            practice: Array<{
              countryKey: string;
              examKey: string;
              mean: number;
              sets: number;
              trackKey: string;
            }>;
            skills: Array<{
              chance: number | null;
              competency: string;
              earned: number;
              observations: number;
              possible: number;
              rating: number;
            }>;
          }>;
        }
      >;
    };
    tags: {
      list: FunctionReference<
        "query",
        "public",
        { examId: Id<"exams">; slug: string },
        Array<{
          competency: string | null;
          id: Id<"examQuestions">;
          number: number;
        }>
      >;
      set: FunctionReference<
        "mutation",
        "public",
        {
          competency: string | null;
          examId: Id<"exams">;
          questionId: Id<"examQuestions">;
          slug: string;
        },
        null
      >;
    };
  };
  integrations: {
    clients: {
      create: FunctionReference<
        "mutation",
        "public",
        {
          actions: Array<
            | "audit.view"
            | "tenant.manage"
            | "tenant.view"
            | "unit.manage"
            | "unit.view"
            | "card.issue"
            | "person.invite"
            | "person.manage"
            | "person.view"
            | "period.manage"
            | "period.view"
            | "cohort.manage"
            | "cohort.view"
            | "promotion.apply"
            | "promotion.approve"
            | "promotion.prepare"
            | "promotion.view"
            | "grant.revoke"
            | "grant.view"
            | "integration.manage"
            | "integration.view"
            | "connection.manage"
            | "connection.view"
            | "class.manage"
            | "class.view"
            | "forum.manage"
            | "forum.post"
            | "forum.read"
            | "library.manage"
            | "post.publish"
            | "task.manage"
            | "task.submit"
            | "grade.export"
            | "grade.release"
            | "grade.view"
            | "report.approve"
            | "report.complete"
            | "report.view"
            | "visit.end"
            | "document.edit"
            | "document.view"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "sitting.proctor"
            | "sitting.schedule"
            | "sitting.view"
            | "result.grade"
            | "result.release"
            | "result.view"
            | "guardian.answer"
            | "guardian.child"
            | "guardian.confirm"
            | "guardian.request"
            | "guardian.readdress"
            | "guardian.revoke"
            | "guardian.verify"
            | "guardian.view"
            | "guardian.withdraw"
            | "invite.view"
            | "person.manage"
            | "person.view"
            | "period.manage"
            | "period.view"
            | "cohort.manage"
            | "grant.manage"
            | "owner.manage"
            | "grant.manage"
            | "integration.manage"
            | "integration.view"
            | "integration.manage"
            | "connection.create"
            | "connection.view"
            | "class.create"
            | "class.list"
            | "grade.enter"
            | "grade.import"
            | "grade.list"
            | "scheme.manage"
            | "scheme.view"
            | "report.list"
            | "report.write"
            | "graduation.issue"
            | "graduation.view"
            | "report.export"
            | "graduation.decide"
            | "report.open"
            | "graduation.open"
            | "visit.approve"
            | "document.edit"
            | "document.edit"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "billing.manage"
            | "billing.view"
            | "guardian.link"
            | "guardian.list"
            | "insight.teach"
            | "insight.view"
            | "roster.manage"
            | "roster.view"
            | "roster.import"
          >;
          name: string;
          scope:
            { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
          slug: string;
        },
        { id: Id<"integrationClients">; secret: string }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            actions: Array<
              | "audit.view"
              | "tenant.manage"
              | "tenant.view"
              | "unit.manage"
              | "unit.view"
              | "card.issue"
              | "person.invite"
              | "person.manage"
              | "person.view"
              | "period.manage"
              | "period.view"
              | "cohort.manage"
              | "cohort.view"
              | "promotion.apply"
              | "promotion.approve"
              | "promotion.prepare"
              | "promotion.view"
              | "grant.revoke"
              | "grant.view"
              | "integration.manage"
              | "integration.view"
              | "connection.manage"
              | "connection.view"
              | "class.manage"
              | "class.view"
              | "forum.manage"
              | "forum.post"
              | "forum.read"
              | "library.manage"
              | "post.publish"
              | "task.manage"
              | "task.submit"
              | "grade.export"
              | "grade.release"
              | "grade.view"
              | "report.approve"
              | "report.complete"
              | "report.view"
              | "visit.end"
              | "document.edit"
              | "document.view"
              | "exam.edit"
              | "exam.rooms"
              | "exam.view"
              | "sitting.proctor"
              | "sitting.schedule"
              | "sitting.view"
              | "result.grade"
              | "result.release"
              | "result.view"
              | "guardian.answer"
              | "guardian.child"
              | "guardian.confirm"
              | "guardian.request"
              | "guardian.readdress"
              | "guardian.revoke"
              | "guardian.verify"
              | "guardian.view"
              | "guardian.withdraw"
              | "invite.view"
              | "person.manage"
              | "person.view"
              | "period.manage"
              | "period.view"
              | "cohort.manage"
              | "grant.manage"
              | "owner.manage"
              | "grant.manage"
              | "integration.manage"
              | "integration.view"
              | "integration.manage"
              | "connection.create"
              | "connection.view"
              | "class.create"
              | "class.list"
              | "grade.enter"
              | "grade.import"
              | "grade.list"
              | "scheme.manage"
              | "scheme.view"
              | "report.list"
              | "report.write"
              | "graduation.issue"
              | "graduation.view"
              | "report.export"
              | "graduation.decide"
              | "report.open"
              | "graduation.open"
              | "visit.approve"
              | "document.edit"
              | "document.edit"
              | "exam.edit"
              | "exam.rooms"
              | "exam.view"
              | "exam.edit"
              | "exam.rooms"
              | "exam.view"
              | "billing.manage"
              | "billing.view"
              | "guardian.link"
              | "guardian.list"
              | "insight.teach"
              | "insight.view"
              | "roster.manage"
              | "roster.view"
              | "roster.import"
            >;
            createdAt: number;
            id: Id<"integrationClients">;
            name: string;
            revokedAt: number | null;
            rotatedAt: number;
            scope:
              { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
            status: "active" | "revoked";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      revoke: FunctionReference<
        "mutation",
        "public",
        { clientId: Id<"integrationClients">; slug: string },
        null
      >;
      rotate: FunctionReference<
        "mutation",
        "public",
        { clientId: Id<"integrationClients">; slug: string },
        { id: Id<"integrationClients">; secret: string }
      >;
      update: FunctionReference<
        "mutation",
        "public",
        {
          actions: Array<
            | "audit.view"
            | "tenant.manage"
            | "tenant.view"
            | "unit.manage"
            | "unit.view"
            | "card.issue"
            | "person.invite"
            | "person.manage"
            | "person.view"
            | "period.manage"
            | "period.view"
            | "cohort.manage"
            | "cohort.view"
            | "promotion.apply"
            | "promotion.approve"
            | "promotion.prepare"
            | "promotion.view"
            | "grant.revoke"
            | "grant.view"
            | "integration.manage"
            | "integration.view"
            | "connection.manage"
            | "connection.view"
            | "class.manage"
            | "class.view"
            | "forum.manage"
            | "forum.post"
            | "forum.read"
            | "library.manage"
            | "post.publish"
            | "task.manage"
            | "task.submit"
            | "grade.export"
            | "grade.release"
            | "grade.view"
            | "report.approve"
            | "report.complete"
            | "report.view"
            | "visit.end"
            | "document.edit"
            | "document.view"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "sitting.proctor"
            | "sitting.schedule"
            | "sitting.view"
            | "result.grade"
            | "result.release"
            | "result.view"
            | "guardian.answer"
            | "guardian.child"
            | "guardian.confirm"
            | "guardian.request"
            | "guardian.readdress"
            | "guardian.revoke"
            | "guardian.verify"
            | "guardian.view"
            | "guardian.withdraw"
            | "invite.view"
            | "person.manage"
            | "person.view"
            | "period.manage"
            | "period.view"
            | "cohort.manage"
            | "grant.manage"
            | "owner.manage"
            | "grant.manage"
            | "integration.manage"
            | "integration.view"
            | "integration.manage"
            | "connection.create"
            | "connection.view"
            | "class.create"
            | "class.list"
            | "grade.enter"
            | "grade.import"
            | "grade.list"
            | "scheme.manage"
            | "scheme.view"
            | "report.list"
            | "report.write"
            | "graduation.issue"
            | "graduation.view"
            | "report.export"
            | "graduation.decide"
            | "report.open"
            | "graduation.open"
            | "visit.approve"
            | "document.edit"
            | "document.edit"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "billing.manage"
            | "billing.view"
            | "guardian.link"
            | "guardian.list"
            | "insight.teach"
            | "insight.view"
            | "roster.manage"
            | "roster.view"
            | "roster.import"
          >;
          clientId: Id<"integrationClients">;
          name: string;
          slug: string;
        },
        {
          actions: Array<
            | "audit.view"
            | "tenant.manage"
            | "tenant.view"
            | "unit.manage"
            | "unit.view"
            | "card.issue"
            | "person.invite"
            | "person.manage"
            | "person.view"
            | "period.manage"
            | "period.view"
            | "cohort.manage"
            | "cohort.view"
            | "promotion.apply"
            | "promotion.approve"
            | "promotion.prepare"
            | "promotion.view"
            | "grant.revoke"
            | "grant.view"
            | "integration.manage"
            | "integration.view"
            | "connection.manage"
            | "connection.view"
            | "class.manage"
            | "class.view"
            | "forum.manage"
            | "forum.post"
            | "forum.read"
            | "library.manage"
            | "post.publish"
            | "task.manage"
            | "task.submit"
            | "grade.export"
            | "grade.release"
            | "grade.view"
            | "report.approve"
            | "report.complete"
            | "report.view"
            | "visit.end"
            | "document.edit"
            | "document.view"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "sitting.proctor"
            | "sitting.schedule"
            | "sitting.view"
            | "result.grade"
            | "result.release"
            | "result.view"
            | "guardian.answer"
            | "guardian.child"
            | "guardian.confirm"
            | "guardian.request"
            | "guardian.readdress"
            | "guardian.revoke"
            | "guardian.verify"
            | "guardian.view"
            | "guardian.withdraw"
            | "invite.view"
            | "person.manage"
            | "person.view"
            | "period.manage"
            | "period.view"
            | "cohort.manage"
            | "grant.manage"
            | "owner.manage"
            | "grant.manage"
            | "integration.manage"
            | "integration.view"
            | "integration.manage"
            | "connection.create"
            | "connection.view"
            | "class.create"
            | "class.list"
            | "grade.enter"
            | "grade.import"
            | "grade.list"
            | "scheme.manage"
            | "scheme.view"
            | "report.list"
            | "report.write"
            | "graduation.issue"
            | "graduation.view"
            | "report.export"
            | "graduation.decide"
            | "report.open"
            | "graduation.open"
            | "visit.approve"
            | "document.edit"
            | "document.edit"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "exam.edit"
            | "exam.rooms"
            | "exam.view"
            | "billing.manage"
            | "billing.view"
            | "guardian.link"
            | "guardian.list"
            | "insight.teach"
            | "insight.view"
            | "roster.manage"
            | "roster.view"
            | "roster.import"
          >;
          createdAt: number;
          id: Id<"integrationClients">;
          name: string;
          revokedAt: number | null;
          rotatedAt: number;
          scope:
            { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
          status: "active" | "revoked";
        }
      >;
    };
    devices: {
      authorize: FunctionReference<
        "mutation",
        "public",
        { clientId: Id<"integrationClients">; slug: string; userCode: string },
        {}
      >;
      deny: FunctionReference<
        "mutation",
        "public",
        { slug: string; userCode: string },
        {}
      >;
    };
    webhooks: {
      change: FunctionReference<
        "mutation",
        "public",
        {
          changes: Array<
            | "grade.released"
            | "grant.created"
            | "grant.ended"
            | "guardian.linked"
            | "guardian.withdrawn"
            | "unit.created"
          >;
          clientId: Id<"integrationClients">;
          slug: string;
          url: string;
          webhookId: Id<"integrationWebhooks">;
        },
        null
      >;
      create: FunctionReference<
        "mutation",
        "public",
        {
          changes: Array<
            | "grade.released"
            | "grant.created"
            | "grant.ended"
            | "guardian.linked"
            | "guardian.withdrawn"
            | "unit.created"
          >;
          clientId: Id<"integrationClients">;
          slug: string;
          url: string;
        },
        { id: Id<"integrationWebhooks">; secret: string }
      >;
      deliveries: FunctionReference<
        "query",
        "public",
        {
          clientId: Id<"integrationClients">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
          webhookId: Id<"integrationWebhooks">;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            attempt: number;
            change:
              | "grade.released"
              | "grant.created"
              | "grant.ended"
              | "guardian.linked"
              | "guardian.withdrawn"
              | "unit.created";
            createdAt: number;
            dueAt: number;
            entryId: Id<"journalEntries">;
            id: Id<"integrationDeliveries">;
            state:
              | { status: "due" }
              | { at: number; code: number; ms: number; status: "delivered" }
              | {
                  at: number;
                  code: number | null;
                  ms: number;
                  reason: "address" | "deadline" | "network" | "status";
                  status: "failed";
                }
              | { at: number; reason: "access" | "revoked"; status: "dropped" };
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            changes: Array<
              | "grade.released"
              | "grant.created"
              | "grant.ended"
              | "guardian.linked"
              | "guardian.withdrawn"
              | "unit.created"
            >;
            clientActions: Array<
              | "audit.view"
              | "tenant.manage"
              | "tenant.view"
              | "unit.manage"
              | "unit.view"
              | "card.issue"
              | "person.invite"
              | "person.manage"
              | "person.view"
              | "period.manage"
              | "period.view"
              | "cohort.manage"
              | "cohort.view"
              | "promotion.apply"
              | "promotion.approve"
              | "promotion.prepare"
              | "promotion.view"
              | "grant.revoke"
              | "grant.view"
              | "integration.manage"
              | "integration.view"
              | "connection.manage"
              | "connection.view"
              | "class.manage"
              | "class.view"
              | "forum.manage"
              | "forum.post"
              | "forum.read"
              | "library.manage"
              | "post.publish"
              | "task.manage"
              | "task.submit"
              | "grade.export"
              | "grade.release"
              | "grade.view"
              | "report.approve"
              | "report.complete"
              | "report.view"
              | "visit.end"
              | "document.edit"
              | "document.view"
              | "exam.edit"
              | "exam.rooms"
              | "exam.view"
              | "sitting.proctor"
              | "sitting.schedule"
              | "sitting.view"
              | "result.grade"
              | "result.release"
              | "result.view"
              | "guardian.answer"
              | "guardian.child"
              | "guardian.confirm"
              | "guardian.request"
              | "guardian.readdress"
              | "guardian.revoke"
              | "guardian.verify"
              | "guardian.view"
              | "guardian.withdraw"
              | "invite.view"
              | "person.manage"
              | "person.view"
              | "period.manage"
              | "period.view"
              | "cohort.manage"
              | "grant.manage"
              | "owner.manage"
              | "grant.manage"
              | "integration.manage"
              | "integration.view"
              | "integration.manage"
              | "connection.create"
              | "connection.view"
              | "class.create"
              | "class.list"
              | "grade.enter"
              | "grade.import"
              | "grade.list"
              | "scheme.manage"
              | "scheme.view"
              | "report.list"
              | "report.write"
              | "graduation.issue"
              | "graduation.view"
              | "report.export"
              | "graduation.decide"
              | "report.open"
              | "graduation.open"
              | "visit.approve"
              | "document.edit"
              | "document.edit"
              | "exam.edit"
              | "exam.rooms"
              | "exam.view"
              | "exam.edit"
              | "exam.rooms"
              | "exam.view"
              | "billing.manage"
              | "billing.view"
              | "guardian.link"
              | "guardian.list"
              | "insight.teach"
              | "insight.view"
              | "roster.manage"
              | "roster.view"
              | "roster.import"
            >;
            clientId: Id<"integrationClients">;
            clientName: string;
            createdAt: number;
            id: Id<"integrationWebhooks">;
            rotatedAt: number;
            status: "active" | "revoked";
            url: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      resend: FunctionReference<
        "mutation",
        "public",
        {
          clientId: Id<"integrationClients">;
          deliveryId: Id<"integrationDeliveries">;
          slug: string;
          webhookId: Id<"integrationWebhooks">;
        },
        null
      >;
      revoke: FunctionReference<
        "mutation",
        "public",
        {
          clientId: Id<"integrationClients">;
          slug: string;
          webhookId: Id<"integrationWebhooks">;
        },
        null
      >;
      rotate: FunctionReference<
        "mutation",
        "public",
        {
          clientId: Id<"integrationClients">;
          slug: string;
          webhookId: Id<"integrationWebhooks">;
        },
        { id: Id<"integrationWebhooks">; secret: string }
      >;
    };
  };
  journal: {
    audit: {
      actors: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{ id: Id<"tenantPeople">; name: string }>
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            actor:
              | { id: Id<"tenantPeople">; kind: "person"; name: string }
              | { kind: "client" }
              | { kind: "operator" }
              | { kind: "system" };
            at: number;
            change:
              | { type: "class.created" }
              | { type: "class.renamed" }
              | { type: "class.archived" }
              | { type: "class.restored" }
              | { teacher: Id<"tenantPeople">; type: "class.teacherAssigned" }
              | { teacher: Id<"tenantPeople">; type: "class.teacherRemoved" }
              | { message: Id<"classroomMessages">; type: "message.hidden" }
              | { post: Id<"classroomPosts">; type: "announcement.posted" }
              | { task: Id<"classroomTasks">; type: "assignment.published" }
              | {
                  task: Id<"classroomTasks">;
                  type: "assignment.deadlineChanged";
                }
              | { task: Id<"classroomTasks">; type: "assignment.edited" }
              | { type: "insight.narrative.shared" }
              | { type: "insight.narrative.withdrawn" }
              | { type: "cohort.created" }
              | { type: "cohort.renamed" }
              | { grade: number; type: "cohort.grade.set" }
              | { type: "cohort.archived" }
              | { type: "cohort.restored" }
              | { type: "cohort.removed" }
              | {
                  assignment: "homeroom";
                  person: Id<"tenantPeople">;
                  type: "assignment.created";
                }
              | {
                  assignment: "homeroom";
                  person: Id<"tenantPeople">;
                  type: "assignment.removed";
                }
              | {
                  hash: string;
                  letter: Id<"graduationLetters">;
                  type: "letter.locked";
                }
              | {
                  connection: Id<"connectorConnections">;
                  connector:
                    | "drive"
                    | "forms"
                    | "classroom"
                    | "calendar"
                    | "gmail"
                    | "dapodik";
                  type: "connection.connected";
                }
              | {
                  connection: Id<"connectorConnections">;
                  connector:
                    | "drive"
                    | "forms"
                    | "classroom"
                    | "calendar"
                    | "gmail"
                    | "dapodik";
                  type: "connection.disconnected";
                }
              | {
                  connection: Id<"connectorConnections">;
                  connector:
                    | "drive"
                    | "forms"
                    | "classroom"
                    | "calendar"
                    | "gmail"
                    | "dapodik";
                  type: "connection.reconnect";
                }
              | {
                  classId: Id<"classes">;
                  periodId: Id<"tenantPeriods">;
                  personId: Id<"tenantPeople">;
                  state: "released";
                  type: "grade.released";
                }
              | {
                  classId: Id<"classes">;
                  periodId: Id<"tenantPeriods">;
                  personId: Id<"tenantPeople">;
                  type: "grade.corrected";
                }
              | {
                  guardian: Id<"tenantPeople">;
                  student: Id<"tenantPeople">;
                  type: "guardian.started";
                }
              | {
                  method: "address_nisn" | "staff";
                  student: Id<"tenantPeople">;
                  type: "guardian.linked";
                }
              | { student: Id<"tenantPeople">; type: "guardian.withdrawn" }
              | { student: Id<"tenantPeople">; type: "guardian.revoked" }
              | {
                  guardian: Id<"tenantPeople">;
                  student: Id<"tenantPeople">;
                  type: "guardian.readdressed";
                }
              | {
                  decision: "approved" | "declined";
                  student: Id<"tenantPeople">;
                  type: "guardian.request.answered";
                }
              | {
                  client: Id<"integrationClients">;
                  scope:
                    | { kind: "tenant" }
                    | { kind: "unit"; unitId: Id<"tenantUnits"> };
                  type: "integration.created";
                }
              | {
                  client: Id<"integrationClients">;
                  type: "integration.changed";
                }
              | {
                  client: Id<"integrationClients">;
                  type: "integration.rotated";
                }
              | {
                  client: Id<"integrationClients">;
                  type: "integration.revoked";
                }
              | {
                  client: Id<"integrationClients">;
                  type: "integration.authorized";
                }
              | {
                  client: Id<"integrationClients">;
                  type: "integration.webhook.created";
                  webhook: Id<"integrationWebhooks">;
                }
              | {
                  client: Id<"integrationClients">;
                  type: "integration.webhook.changed";
                  webhook: Id<"integrationWebhooks">;
                }
              | {
                  client: Id<"integrationClients">;
                  type: "integration.webhook.rotated";
                  webhook: Id<"integrationWebhooks">;
                }
              | {
                  client: Id<"integrationClients">;
                  type: "integration.webhook.revoked";
                  webhook: Id<"integrationWebhooks">;
                }
              | { type: "period.created" }
              | { type: "period.opened" }
              | { type: "period.archived" }
              | { type: "period.restored" }
              | { type: "period.removed" }
              | { type: "period.rename" }
              | { type: "period.rescheduled" }
              | { type: "graduation.decided" }
              | {
                  added: number;
                  changed: number;
                  skipped: number;
                  source: "classroom" | "dapodik" | "oneroster";
                  type: "roster.imported";
                }
              | { type: "person.created" }
              | {
                  invite: Id<"tenantInvites">;
                  reason?: "break-glass";
                  type: "person.invited";
                }
              | {
                  method:
                    | "address"
                    | "card"
                    | "invite"
                    | "operator"
                    | "founder"
                    | "room";
                  type: "person.claimed";
                }
              | { type: "person.released" }
              | { reason?: "break-glass"; type: "person.removed" }
              | { type: "person.renamed" }
              | { type: "login.renamed" }
              | { cohort: Id<"tenantCohorts">; type: "person.placed" }
              | {
                  from: Id<"tenantCohorts">;
                  to: Id<"tenantCohorts">;
                  type: "person.moved";
                }
              | { promotion: Id<"tenantPromotions">; type: "person.graduated" }
              | { invite: Id<"tenantInvites">; type: "invite.expired" }
              | { invite: Id<"tenantInvites">; type: "invite.resent" }
              | { invite: Id<"tenantInvites">; type: "invite.revoked" }
              | { card: Id<"loginCards">; type: "card.issued" }
              | { card: Id<"loginCards">; type: "card.reissued" }
              | { card: Id<"loginCards">; type: "card.redeemed" }
              | { card: Id<"loginCards">; type: "card.printed" }
              | {
                  grant: Id<"tenantGrants">;
                  role: {
                    key:
                      | "owner"
                      | "admin"
                      | "principal"
                      | "deputy"
                      | "teacher"
                      | "counselor"
                      | "staff"
                      | "student"
                      | "guardian"
                      | "proctor"
                      | "auditor"
                      | "integration";
                    kind: "builtin";
                  };
                  scope:
                    | { kind: "tenant" }
                    | { kind: "unit"; unitId: Id<"tenantUnits"> };
                  term:
                    | { kind: "standing" }
                    | { expiresAt: number; kind: "temporary" };
                  type: "grant.created";
                }
              | {
                  grant: Id<"tenantGrants">;
                  reason: "revoked" | "expired" | "replaced" | "left";
                  type: "grant.ended";
                }
              | { type: "person.reactivated" }
              | { type: "person.suspended" }
              | { type: "roster.set" }
              | { type: "promotion.applied" }
              | { type: "promotion.approved" }
              | { type: "promotion.cancelled" }
              | { type: "promotion.created" }
              | { type: "promotion.opened" }
              | { type: "promotion.planned" }
              | { person: Id<"tenantPeople">; type: "promotion.studentPlanned" }
              | { type: "promotion.submitted" }
              | {
                  reason: "cohorts" | "students" | "homeroom" | "other";
                  type: "promotion.returned";
                }
              | {
                  step: "archive" | "cohorts" | "place" | "homeroom";
                  type: "promotion.undone";
                }
              | { hash: string; type: "report.locked" }
              | { type: "exam.results.released" }
              | {
                  attempt: Id<"examAttempts">;
                  points: number;
                  question: Id<"examQuestions">;
                  type: "exam.results.graded";
                }
              | { type: "sitting.schedule" }
              | {
                  attempt: Id<"examAttempts">;
                  reason:
                    | "power-outage"
                    | "device-problem"
                    | "network-problem"
                    | "health"
                    | "rule-break"
                    | "other";
                  type: "sitting.lock";
                }
              | {
                  attempt: Id<"examAttempts">;
                  reason:
                    | "power-outage"
                    | "device-problem"
                    | "network-problem"
                    | "health"
                    | "rule-break"
                    | "other";
                  type: "sitting.unlock";
                }
              | {
                  attempt: Id<"examAttempts">;
                  minutes: number;
                  reason:
                    | "power-outage"
                    | "device-problem"
                    | "network-problem"
                    | "health"
                    | "rule-break"
                    | "other";
                  type: "sitting.addMinutes";
                }
              | { type: "sitting.changeToken" }
              | { attempt: Id<"examAttempts">; type: "sitting.allowDevice" }
              | { attempt: Id<"examAttempts">; type: "sitting.finish" }
              | { type: "sitting.close" }
              | { type: "sitting.cancel" }
              | { type: "sitting.reschedule" }
              | { person: Id<"tenantPeople">; type: "sitting.join" }
              | {
                  contract: {
                    contentLicense: string;
                    dpaVersion: string;
                    modules: Array<
                      "classes" | "exams" | "bank" | "grades" | "reports"
                    >;
                    plan: "tenant" | "unit";
                  };
                  type: "tenant.provisioned";
                }
              | { size: "s" | "m" | "l" | "xl"; type: "tenant.founded" }
              | { dpaVersion: string; type: "tenant.dpa.accepted" }
              | { country: string; currency: string; type: "tenant.locale.set" }
              | { type: "tenant.logo.removed" }
              | { type: "tenant.logo.set" }
              | {
                  key:
                    | "emailDomains"
                    | "nina"
                    | "ninaDailyCredits"
                    | "studentThreads";
                  type: "tenant.policy.set";
                }
              | { name: string; type: "tenant.name.set" }
              | { type: "tenant.setup.finished" }
              | { scheme: Id<"gradingSchemes">; type: "scheme.amended" }
              | { scheme: Id<"gradingSchemes">; type: "scheme.removed" }
              | { scheme: Id<"gradingSchemes">; type: "scheme.stored" }
              | { type: "tenant.suspended" }
              | { type: "tenant.reactivated" }
              | {
                  currency: "EUR" | "IDR" | "MYR" | "USD";
                  number: string;
                  total: number;
                  type: "billing.invoice.issued";
                }
              | {
                  method: "session" | "transfer";
                  number: string;
                  type: "billing.invoice.paid";
                }
              | { type: "unit.created" }
              | {
                  contentLanguage: "en" | "id" | "de" | "ms";
                  timeZone: string;
                  type: "unit.locale.set";
                }
              | { type: "unit.archived" }
              | { type: "unit.unarchived" }
              | { npsn: string; type: "unit.npsn.set" }
              | { name: string; type: "unit.name.set" }
              | {
                  level:
                    | "paud"
                    | "sd"
                    | "mi"
                    | "smp"
                    | "mts"
                    | "sma"
                    | "ma"
                    | "smk"
                    | "slb"
                    | "my-sk"
                    | "my-smk"
                    | "my-smka"
                    | "my-form6"
                    | "other";
                  type: "unit.level.set";
                }
              | {
                  minutes: number;
                  reason: "support" | "onboarding" | "incident";
                  type: "visit.requested";
                }
              | {
                  grant: Id<"tenantGrants">;
                  person: Id<"tenantPeople">;
                  type: "visit.approved";
                }
              | { type: "visit.declined" }
              | { reason: "expired" | "left" | "revoked"; type: "visit.ended" }
              | { type: string };
            id: Id<"journalEntries">;
            subject:
              | { id: Id<"tenants">; kind: "tenant" }
              | { id: Id<"tenantUnits">; kind: "unit" }
              | { id: Id<"tenantPeople">; kind: "person" }
              | { id: Id<"tenantPeriods">; kind: "period" }
              | { id: Id<"tenantCohorts">; kind: "cohort" }
              | { id: Id<"tenantPromotions">; kind: "promotion" }
              | { id: Id<"tenantGrants">; kind: "grant" }
              | { id: Id<"integrationClients">; kind: "integration" }
              | { id: Id<"connectorConnections">; kind: "connection" }
              | { id: Id<"classes">; kind: "class" }
              | { id: Id<"classGrades">; kind: "grade" }
              | { id: Id<"reportCards">; kind: "report" }
              | { id: Id<"tenantVisits">; kind: "visit" }
              | { id: Id<"editorDocuments">; kind: "document" }
              | { id: Id<"exams">; kind: "exam" }
              | { id: Id<"examSittings">; kind: "sitting" }
              | { id: Id<"examSittings">; kind: "result" }
              | { id: Id<"guardianLinks">; kind: "guardianLink" }
              | { kind: string };
            subjectName: string | null;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
  };
  learningPreferences: {
    mutations: {
      setPreferredCurriculum: FunctionReference<
        "mutation",
        "public",
        {
          locale: "en" | "id" | "de" | "ms";
          preferredCurriculumProgramKey: string;
        },
        null | {
          preferredCurriculumProgramKey: string;
          program: {
            countryCode?: string;
            key: string;
            publicSlug: string;
            title: string;
          };
        }
      >;
      setPreferredTryoutCountry: FunctionReference<
        "mutation",
        "public",
        {
          locale: "en" | "id" | "de" | "ms";
          preferredTryoutCountryKey: string;
        },
        null | {
          country: {
            countryCode: string;
            key: string;
            publicPath: string;
            title: string;
          };
          preferredTryoutCountryKey: string;
        }
      >;
    };
    queries: {
      getCurrent: FunctionReference<
        "query",
        "public",
        { locale: "en" | "id" | "de" | "ms" },
        null | {
          preferredCurriculumProgramKey: string;
          program: {
            countryCode?: string;
            key: string;
            publicSlug: string;
            title: string;
          };
        }
      >;
      getCurrentTryout: FunctionReference<
        "query",
        "public",
        { locale: "en" | "id" | "de" | "ms" },
        null | {
          country: {
            countryCode: string;
            key: string;
            publicPath: string;
            title: string;
          };
          preferredTryoutCountryKey: string;
        }
      >;
      listCurriculumPrograms: FunctionReference<
        "query",
        "public",
        { locale: "en" | "id" | "de" | "ms" },
        Array<{
          countryCode?: string;
          key: string;
          publicSlug: string;
          title: string;
        }>
      >;
    };
  };
  nina: {
    conversation: {
      get: FunctionReference<
        "query",
        "public",
        { chatId: Id<"chats">; shareToken?: string },
        {
          chat: {
            _creationTime: number;
            _id: Id<"chats">;
            activeTurnId?: Id<"ninaTurns">;
            threadId: string;
            title?: string;
            type: "study";
            updatedAt: number;
            userId?: Id<"users">;
            visibility: "private" | "public";
          };
          turn: {
            credits?: number;
            order: number;
            promptMessageId: string;
            promptedAt?: number;
            remembered?: number;
            state:
              | { status: "queued" }
              | { startedAt: number; status: "running" }
              | { finishedAt: number; status: "complete" }
              | {
                  finishedAt: number;
                  reason?:
                    | "provider-busy"
                    | "provider-unavailable"
                    | "service-configuration"
                    | "request-rejected"
                    | "input-too-large"
                    | "response-timeout"
                    | "content-blocked"
                    | "response-limit"
                    | "interrupted"
                    | "unknown";
                  status: "failed";
                }
              | { finishedAt: number; status: "cancelled" };
            suggestions?: Array<string>;
            tokens?: { input?: number; output?: number; total?: number };
            usage: Array<{
              agent:
                | "nina"
                | "nakafa"
                | "research"
                | "math"
                | "math-repair"
                | "suggestions"
                | "title"
                | "nina-repair"
                | "memory";
              cached?: number;
              calls: number;
              cost?: number;
              input: number;
              model: string;
              output: number;
              provider: string;
              reasoning?: number;
            }>;
          } | null;
        }
      >;
      turns: FunctionReference<
        "query",
        "public",
        {
          chatId: Id<"chats">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          shareToken?: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            credits?: number;
            order: number;
            promptMessageId: string;
            promptedAt?: number;
            remembered?: number;
            state:
              | { status: "queued" }
              | { startedAt: number; status: "running" }
              | { finishedAt: number; status: "complete" }
              | {
                  finishedAt: number;
                  reason?:
                    | "provider-busy"
                    | "provider-unavailable"
                    | "service-configuration"
                    | "request-rejected"
                    | "input-too-large"
                    | "response-timeout"
                    | "content-blocked"
                    | "response-limit"
                    | "interrupted"
                    | "unknown";
                  status: "failed";
                }
              | { finishedAt: number; status: "cancelled" };
            suggestions?: Array<string>;
            tokens?: { input?: number; output?: number; total?: number };
            usage: Array<{
              agent:
                | "nina"
                | "nakafa"
                | "research"
                | "math"
                | "math-repair"
                | "suggestions"
                | "title"
                | "nina-repair"
                | "memory";
              cached?: number;
              calls: number;
              cost?: number;
              input: number;
              model: string;
              output: number;
              provider: string;
              reasoning?: number;
            }>;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    lifecycle: {
      cancel: FunctionReference<
        "mutation",
        "public",
        { chatId: Id<"chats"> },
        null
      >;
    };
    memory: {
      add: FunctionReference<
        "mutation",
        "public",
        { text: string; title?: string },
        Id<"ninaMemories">
      >;
      clear: FunctionReference<"mutation", "public", {}, null>;
      edit: FunctionReference<
        "mutation",
        "public",
        { id: Id<"ninaMemories">; text: string; title?: string },
        null
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            author: "nina" | "learner";
            confirmedAt: number;
            createdAt: number;
            id: Id<"ninaMemories">;
            text: string;
            title?: string;
            validUntil?: number;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      pause: FunctionReference<"mutation", "public", { paused: boolean }, null>;
      remove: FunctionReference<
        "mutation",
        "public",
        { id: Id<"ninaMemories"> },
        null
      >;
      restore: FunctionReference<
        "mutation",
        "public",
        { id: Id<"ninaMemories"> },
        {
          author: "nina" | "learner";
          confirmedAt: number;
          createdAt: number;
          id: Id<"ninaMemories">;
          text: string;
          title?: string;
          validUntil?: number;
        }
      >;
      state: FunctionReference<
        "query",
        "public",
        {},
        { paused: boolean } | null
      >;
    };
    messages: {
      page: FunctionReference<
        "query",
        "public",
        {
          chatId: Id<"chats">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          shareToken?: string;
          streamArgs?:
            | { kind: "list"; startOrder?: number }
            | {
                cursors: Array<{ cursor: number; streamId: string }>;
                kind: "deltas";
              };
          threadId: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            _creationTime: number;
            agentName?: string;
            id: string;
            key: string;
            order: number;
            parts: Array<any>;
            role: "user" | "assistant" | "system";
            status: "streaming" | "pending" | "success" | "failed";
            stepOrder: number;
            text: string;
            userId?: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
          streams:
            | {
                kind: "list";
                messages: Array<{
                  agentName?: string;
                  format?: "UIMessageChunk" | "TextStreamPart";
                  model?: string;
                  order: number;
                  provider?: string;
                  providerOptions?: Record<string, Record<string, any>>;
                  status: "streaming" | "finished" | "aborted";
                  stepOrder: number;
                  streamId: string;
                  userId?: string;
                }>;
              }
            | {
                deltas: Array<{
                  end: number;
                  parts: Array<any>;
                  start: number;
                  streamId: string;
                }>;
                kind: "deltas";
              };
        }
      >;
    };
    turns: {
      start: FunctionReference<
        "mutation",
        "public",
        {
          chatId?: Id<"chats">;
          input:
            | {
                kind: "message";
                page: {
                  focus?: {
                    attemptId: Id<"tryoutAttempts">;
                    kind: "tryout-question";
                    placementId: Id<"tryoutAttemptPlacements">;
                  };
                  locale: "en" | "id" | "de" | "ms";
                  materialContextHint?: string;
                  slug: string;
                };
                prompt: { text: string; uploadIds?: Array<Id<"ninaUploads">> };
              }
            | {
                kind: "retry";
                order: number;
                page?: {
                  focus?: {
                    attemptId: Id<"tryoutAttempts">;
                    kind: "tryout-question";
                    placementId: Id<"tryoutAttemptPlacements">;
                  };
                  locale: "en" | "id" | "de" | "ms";
                  materialContextHint?: string;
                  slug: string;
                };
              };
          requestId: string;
        },
        {
          chatId: Id<"chats">;
          order: number;
          prompt: {
            files: Array<{
              filename?: string;
              mediaType: string;
              type: "file";
              url: string;
            }>;
            text: string;
          };
          promptMessageId: string;
          threadId: string;
          turnId: Id<"ninaTurns">;
        }
      >;
    };
    uploads: {
      release: FunctionReference<
        "mutation",
        "public",
        { uploadId: Id<"ninaUploads"> },
        null
      >;
      save: FunctionReference<
        "action",
        "public",
        {
          bytes: ArrayBuffer;
          filename: string;
          mediaType:
            | "image/jpeg"
            | "image/png"
            | "image/webp"
            | "image/gif"
            | "application/pdf"
            | "text/plain";
        },
        Id<"ninaUploads">
      >;
    };
  };
  notifications: {
    inbox: {
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          personal?: boolean;
          slug?: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<
            | {
                changeType:
                  | "person.invited"
                  | "forum.mentioned"
                  | "announcement.posted"
                  | "assignment.published"
                  | "assignment.deadline"
                  | "assignment.missed"
                  | "exam.starting"
                  | "exam.reminder"
                  | "grade.released";
                createdAt: number;
                detail: {
                  actor: string;
                  channelId: Id<"classroomChannels"> | null;
                  className: string;
                  classSlug: string;
                  discussion: number | null;
                  messageId: Id<"classroomMessages"> | null;
                  task: string | null;
                } | null;
                exam: {
                  examTitle: string;
                  opensAt: number;
                  room: string;
                  sittingId: Id<"examSittings">;
                  student: string | null;
                } | null;
                grade: { className: string; student: string | null } | null;
                id: Id<"notifications">;
                missed: { className: string; student: string } | null;
                readAt?: number;
                subject:
                  | { id: Id<"tenants">; kind: "tenant" }
                  | { id: Id<"tenantUnits">; kind: "unit" }
                  | { id: Id<"tenantPeople">; kind: "person" }
                  | { id: Id<"tenantPeriods">; kind: "period" }
                  | { id: Id<"tenantCohorts">; kind: "cohort" }
                  | { id: Id<"tenantPromotions">; kind: "promotion" }
                  | { id: Id<"tenantGrants">; kind: "grant" }
                  | { id: Id<"integrationClients">; kind: "integration" }
                  | { id: Id<"connectorConnections">; kind: "connection" }
                  | { id: Id<"classes">; kind: "class" }
                  | { id: Id<"classGrades">; kind: "grade" }
                  | { id: Id<"reportCards">; kind: "report" }
                  | { id: Id<"tenantVisits">; kind: "visit" }
                  | { id: Id<"editorDocuments">; kind: "document" }
                  | { id: Id<"exams">; kind: "exam" }
                  | { id: Id<"examSittings">; kind: "sitting" }
                  | { id: Id<"examSittings">; kind: "result" }
                  | { id: Id<"guardianLinks">; kind: "guardianLink" }
                  | { kind: string };
                tenant: {
                  kind: "school" | "foundation";
                  logo?: string;
                  mascot: string;
                  name: string;
                  slug: string;
                  status: "active" | "suspended";
                };
              }
            | {
                actor: {
                  image?: string;
                  mascot: string;
                  name: string;
                  picture?: "animal" | "photo";
                } | null;
                changeType: "comment.replied";
                commentId: Id<"comments">;
                createdAt: number;
                id: Id<"notifications">;
                readAt?: number;
              }
            | {
                attemptId: Id<"tryoutAttempts">;
                changeType: "tryout.reminder";
                createdAt: number;
                id: Id<"notifications">;
                readAt?: number;
                set: {
                  locale: "en" | "id" | "de" | "ms";
                  publicPath: string;
                } | null;
              }
          >;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      read: FunctionReference<
        "mutation",
        "public",
        { notificationId: Id<"notifications"> },
        | {
            changeType:
              | "person.invited"
              | "forum.mentioned"
              | "announcement.posted"
              | "assignment.published"
              | "assignment.deadline"
              | "assignment.missed"
              | "exam.starting"
              | "exam.reminder"
              | "grade.released";
            createdAt: number;
            detail: {
              actor: string;
              channelId: Id<"classroomChannels"> | null;
              className: string;
              classSlug: string;
              discussion: number | null;
              messageId: Id<"classroomMessages"> | null;
              task: string | null;
            } | null;
            exam: {
              examTitle: string;
              opensAt: number;
              room: string;
              sittingId: Id<"examSittings">;
              student: string | null;
            } | null;
            grade: { className: string; student: string | null } | null;
            id: Id<"notifications">;
            missed: { className: string; student: string } | null;
            readAt?: number;
            subject:
              | { id: Id<"tenants">; kind: "tenant" }
              | { id: Id<"tenantUnits">; kind: "unit" }
              | { id: Id<"tenantPeople">; kind: "person" }
              | { id: Id<"tenantPeriods">; kind: "period" }
              | { id: Id<"tenantCohorts">; kind: "cohort" }
              | { id: Id<"tenantPromotions">; kind: "promotion" }
              | { id: Id<"tenantGrants">; kind: "grant" }
              | { id: Id<"integrationClients">; kind: "integration" }
              | { id: Id<"connectorConnections">; kind: "connection" }
              | { id: Id<"classes">; kind: "class" }
              | { id: Id<"classGrades">; kind: "grade" }
              | { id: Id<"reportCards">; kind: "report" }
              | { id: Id<"tenantVisits">; kind: "visit" }
              | { id: Id<"editorDocuments">; kind: "document" }
              | { id: Id<"exams">; kind: "exam" }
              | { id: Id<"examSittings">; kind: "sitting" }
              | { id: Id<"examSittings">; kind: "result" }
              | { id: Id<"guardianLinks">; kind: "guardianLink" }
              | { kind: string };
            tenant: {
              kind: "school" | "foundation";
              logo?: string;
              mascot: string;
              name: string;
              slug: string;
              status: "active" | "suspended";
            };
          }
        | {
            actor: {
              image?: string;
              mascot: string;
              name: string;
              picture?: "animal" | "photo";
            } | null;
            changeType: "comment.replied";
            commentId: Id<"comments">;
            createdAt: number;
            id: Id<"notifications">;
            readAt?: number;
          }
        | {
            attemptId: Id<"tryoutAttempts">;
            changeType: "tryout.reminder";
            createdAt: number;
            id: Id<"notifications">;
            readAt?: number;
            set: {
              locale: "en" | "id" | "de" | "ms";
              publicPath: string;
            } | null;
          }
      >;
      readAll: FunctionReference<
        "mutation",
        "public",
        { personal?: boolean; slug?: string },
        null
      >;
    };
    personal: {
      list: FunctionReference<
        "query",
        "public",
        {},
        Array<{
          channel: "push" | "email";
          kind:
            | "forumMention"
            | "classAnnouncement"
            | "taskPublished"
            | "taskDeadline"
            | "gradeReleased"
            | "taskMissed"
            | "examStart"
            | "examGuardianReminder"
            | "invitation"
            | "commentReply"
            | "tryoutReminder";
        }>
      >;
      set: FunctionReference<
        "mutation",
        "public",
        {
          channel: "push" | "email";
          kind:
            | "forumMention"
            | "classAnnouncement"
            | "taskPublished"
            | "taskDeadline"
            | "gradeReleased"
            | "taskMissed"
            | "examStart"
            | "examGuardianReminder"
            | "invitation"
            | "commentReply"
            | "tryoutReminder";
          on: boolean;
        },
        null
      >;
    };
    preferences: {
      list: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          channel: "push" | "email";
          kind:
            | "forumMention"
            | "classAnnouncement"
            | "taskPublished"
            | "taskDeadline"
            | "gradeReleased"
            | "taskMissed"
            | "examStart"
            | "examGuardianReminder"
            | "invitation"
            | "commentReply"
            | "tryoutReminder";
        }>
      >;
      set: FunctionReference<
        "mutation",
        "public",
        {
          channel: "push" | "email";
          kind:
            | "forumMention"
            | "classAnnouncement"
            | "taskPublished"
            | "taskDeadline"
            | "gradeReleased"
            | "taskMissed"
            | "examStart"
            | "examGuardianReminder"
            | "invitation"
            | "commentReply"
            | "tryoutReminder";
          on: boolean;
          slug: string;
        },
        null
      >;
    };
    push: {
      publicKey: FunctionReference<"query", "public", {}, string | null>;
      subscribe: FunctionReference<
        "mutation",
        "public",
        { auth: string; endpoint: string; p256dh: string },
        null
      >;
      unsubscribe: FunctionReference<
        "mutation",
        "public",
        { endpoint: string },
        null
      >;
    };
  };
  onboarding: {
    mutations: {
      admit: FunctionReference<
        "mutation",
        "public",
        {},
        | { isAuthenticated: false; isRequired: false; profile: null }
        | {
            isAuthenticated: true;
            isRequired: boolean;
            profile: null | {
              completedAt?: number;
              focus?: "learning" | "tryout";
              region?:
                | "indonesia"
                | "malaysia"
                | "singapore"
                | "united-kingdom"
                | "germany"
                | "united-states"
                | "international";
              role?: "teacher" | "student" | "parent";
              updatedAt: number;
            };
          }
      >;
      finish: FunctionReference<
        "mutation",
        "public",
        {
          answers: {
            focus: "learning" | "tryout";
            region:
              | "indonesia"
              | "malaysia"
              | "singapore"
              | "united-kingdom"
              | "germany"
              | "united-states"
              | "international";
            role: "teacher" | "student" | "parent";
          };
        },
        {
          destination:
            | { kind: "curriculum-program"; publicSlug: string }
            | { kind: "tryout" };
          locale: "en" | "id" | "de" | "ms";
        }
      >;
      saveAnswer: FunctionReference<
        "mutation",
        "public",
        {
          answer:
            | { kind: "role"; value: "teacher" | "student" | "parent" }
            | {
                kind: "region";
                value:
                  | "indonesia"
                  | "malaysia"
                  | "singapore"
                  | "united-kingdom"
                  | "germany"
                  | "united-states"
                  | "international";
              }
            | { kind: "focus"; value: "learning" | "tryout" };
        },
        {
          completedAt?: number;
          focus?: "learning" | "tryout";
          region?:
            | "indonesia"
            | "malaysia"
            | "singapore"
            | "united-kingdom"
            | "germany"
            | "united-states"
            | "international";
          role?: "teacher" | "student" | "parent";
          updatedAt: number;
        }
      >;
    };
    queries: {
      getStatus: FunctionReference<
        "query",
        "public",
        {},
        | { isAuthenticated: false; isRequired: false; profile: null }
        | {
            isAuthenticated: true;
            isRequired: boolean;
            profile: null | {
              completedAt?: number;
              focus?: "learning" | "tryout";
              region?:
                | "indonesia"
                | "malaysia"
                | "singapore"
                | "united-kingdom"
                | "germany"
                | "united-states"
                | "international";
              role?: "teacher" | "student" | "parent";
              updatedAt: number;
            };
          }
      >;
    };
  };
  operators: {
    tenants: {
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            id: Id<"tenants">;
            kind: "school" | "foundation";
            name: string;
            slug: string;
            status: "active" | "suspended";
            unitCount: number;
            visit: {
              id: Id<"tenantVisits">;
              minutes: number;
              note: string;
              reason: "support" | "onboarding" | "incident";
              requestedAt: number;
              state:
                | { status: "pending" }
                | { at: number; status: "declined" }
                | { at: number; expiresAt: number; status: "approved" }
                | {
                    at: number;
                    reason: "expired" | "left" | "revoked";
                    status: "ended";
                  };
            } | null;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      open: FunctionReference<
        "mutation",
        "public",
        {
          contract: {
            contentLicense: string;
            dpaVersion: string;
            modules: Array<"classes" | "exams" | "bank" | "grades" | "reports">;
            plan: "tenant" | "unit";
          };
          country: string;
          currency: string;
          kind: "school" | "foundation";
          name: string;
          owner: { email: string; name: string };
          slug: string;
          units: Array<{
            contentLanguage: "en" | "id" | "de" | "ms";
            level:
              | "paud"
              | "sd"
              | "mi"
              | "smp"
              | "mts"
              | "sma"
              | "ma"
              | "smk"
              | "slb"
              | "my-sk"
              | "my-smk"
              | "my-smka"
              | "my-form6"
              | "other";
            name: string;
            npsn?: string;
            timeZone: string;
          }>;
        },
        {
          invite: Id<"tenantInvites">;
          owner: Id<"tenantPeople">;
          tenant: Id<"tenants">;
          units: Array<Id<"tenantUnits">>;
        }
      >;
      reactivate: FunctionReference<
        "mutation",
        "public",
        { tenantId: Id<"tenants"> },
        {
          id: Id<"tenants">;
          kind: "school" | "foundation";
          name: string;
          slug: string;
          status: "active" | "suspended";
          unitCount: number;
          visit: {
            id: Id<"tenantVisits">;
            minutes: number;
            note: string;
            reason: "support" | "onboarding" | "incident";
            requestedAt: number;
            state:
              | { status: "pending" }
              | { at: number; status: "declined" }
              | { at: number; expiresAt: number; status: "approved" }
              | {
                  at: number;
                  reason: "expired" | "left" | "revoked";
                  status: "ended";
                };
          } | null;
        }
      >;
      replaceOwner: FunctionReference<
        "mutation",
        "public",
        {
          locale: "en" | "id" | "de" | "ms";
          owner: { email: string; name: string };
          tenantId: Id<"tenants">;
        },
        {
          id: Id<"tenants">;
          kind: "school" | "foundation";
          name: string;
          slug: string;
          status: "active" | "suspended";
          unitCount: number;
          visit: {
            id: Id<"tenantVisits">;
            minutes: number;
            note: string;
            reason: "support" | "onboarding" | "incident";
            requestedAt: number;
            state:
              | { status: "pending" }
              | { at: number; status: "declined" }
              | { at: number; expiresAt: number; status: "approved" }
              | {
                  at: number;
                  reason: "expired" | "left" | "revoked";
                  status: "ended";
                };
          } | null;
        }
      >;
      suspend: FunctionReference<
        "mutation",
        "public",
        { tenantId: Id<"tenants"> },
        {
          id: Id<"tenants">;
          kind: "school" | "foundation";
          name: string;
          slug: string;
          status: "active" | "suspended";
          unitCount: number;
          visit: {
            id: Id<"tenantVisits">;
            minutes: number;
            note: string;
            reason: "support" | "onboarding" | "incident";
            requestedAt: number;
            state:
              | { status: "pending" }
              | { at: number; status: "declined" }
              | { at: number; expiresAt: number; status: "approved" }
              | {
                  at: number;
                  reason: "expired" | "left" | "revoked";
                  status: "ended";
                };
          } | null;
        }
      >;
    };
    visits: {
      approve: FunctionReference<
        "mutation",
        "public",
        { slug: string; visitId: Id<"tenantVisits"> },
        {
          id: Id<"tenantVisits">;
          minutes: number;
          note: string;
          reason: "support" | "onboarding" | "incident";
          requestedAt: number;
          state:
            | { status: "pending" }
            | { at: number; status: "declined" }
            | { at: number; expiresAt: number; status: "approved" }
            | {
                at: number;
                reason: "expired" | "left" | "revoked";
                status: "ended";
              };
        }
      >;
      decline: FunctionReference<
        "mutation",
        "public",
        { slug: string; visitId: Id<"tenantVisits"> },
        {
          id: Id<"tenantVisits">;
          minutes: number;
          note: string;
          reason: "support" | "onboarding" | "incident";
          requestedAt: number;
          state:
            | { status: "pending" }
            | { at: number; status: "declined" }
            | { at: number; expiresAt: number; status: "approved" }
            | {
                at: number;
                reason: "expired" | "left" | "revoked";
                status: "ended";
              };
        }
      >;
      end: FunctionReference<
        "mutation",
        "public",
        { slug: string; visitId: Id<"tenantVisits"> },
        {
          id: Id<"tenantVisits">;
          minutes: number;
          note: string;
          reason: "support" | "onboarding" | "incident";
          requestedAt: number;
          state:
            | { status: "pending" }
            | { at: number; status: "declined" }
            | { at: number; expiresAt: number; status: "approved" }
            | {
                at: number;
                reason: "expired" | "left" | "revoked";
                status: "ended";
              };
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            id: Id<"tenantVisits">;
            minutes: number;
            note: string;
            reason: "support" | "onboarding" | "incident";
            requestedAt: number;
            state:
              | { status: "pending" }
              | { at: number; status: "declined" }
              | { at: number; expiresAt: number; status: "approved" }
              | {
                  at: number;
                  reason: "expired" | "left" | "revoked";
                  status: "ended";
                };
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      request: FunctionReference<
        "mutation",
        "public",
        {
          minutes: number;
          note: string;
          reason: "support" | "onboarding" | "incident";
          tenantId: Id<"tenants">;
        },
        {
          id: Id<"tenantVisits">;
          minutes: number;
          note: string;
          reason: "support" | "onboarding" | "incident";
          requestedAt: number;
          state:
            | { status: "pending" }
            | { at: number; status: "declined" }
            | { at: number; expiresAt: number; status: "approved" }
            | {
                at: number;
                reason: "expired" | "left" | "revoked";
                status: "ended";
              };
        }
      >;
    };
  };
  posts: {
    mutations: {
      create: FunctionReference<
        "mutation",
        "public",
        { text: string },
        Id<"posts">
      >;
      like: FunctionReference<
        "mutation",
        "public",
        { postId: Id<"posts"> },
        null
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { postId: Id<"posts"> },
        null
      >;
      unlike: FunctionReference<
        "mutation",
        "public",
        { postId: Id<"posts"> },
        null
      >;
    };
    queries: {
      list: FunctionReference<
        "query",
        "public",
        {
          authorId: Id<"users">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            _creationTime: number;
            _id: Id<"posts">;
            likeCount: number;
            liked: boolean;
            text: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
  };
  practice: {
    sessions: {
      check: FunctionReference<
        "mutation",
        "public",
        {
          questionId: Id<"practiceQuestions">;
          response:
            | Array<string>
            | { text: string }
            | { pairs: Array<{ source: string; target: string }> }
            | { cells: Array<{ column: string; statement: string }> }
            | {
                parts: Array<{
                  interaction: string;
                  response:
                    | Array<string>
                    | { text: string }
                    | { pairs: Array<{ source: string; target: string }> }
                    | { cells: Array<{ column: string; statement: string }> };
                }>;
              };
        },
        { verdict: "correct" | "incorrect" | "partial" | "pending" }
      >;
      content: FunctionReference<
        "query",
        "public",
        {
          locale: "en" | "id" | "de" | "ms";
          sessionId: Id<"practiceSessions">;
        },
        Array<{
          body: string;
          questionId: Id<"practiceQuestions">;
          versionHash: string;
        }>
      >;
      explain: FunctionReference<
        "query",
        "public",
        {
          locale: "en" | "id" | "de" | "ms";
          questionId: Id<"practiceQuestions">;
        },
        {
          explanation?: any;
          keys: Array<
            | { correct: Array<string>; interaction: string; kind: "choice" }
            | {
                answers: Array<{ column: string; statement: string }>;
                interaction: string;
                kind: "matrix";
              }
            | {
                interaction: string;
                kind: "match";
                pairs: Array<{ source: string; target: string }>;
              }
            | { interaction: string; kind: "order"; sequence: Array<string> }
            | { correct: string; interaction: string; kind: "inlineChoice" }
            | {
                accepted: {
                  acceptedAnswers: Array<string>;
                  collapseWhitespace: boolean;
                  ignoreCase: boolean;
                  kind: "text";
                };
                interaction: string;
                kind: "textEntry";
              }
            | {
                interaction: string;
                kind: "numericEntry";
                tolerance?: { kind: "absolute" | "relative"; value: string };
                value: string;
              }
            | { expression: string; interaction: string; kind: "mathEntry" }
            | { correct: Array<string>; interaction: string; kind: "hotspot" }
            | {
                interaction: string;
                kind: "gapMatch";
                pairs: Array<{ choice: string; gap: string }>;
              }
            | {
                interaction: string;
                kind: "graphPoint";
                target:
                  | { kind: "points"; points: Array<{ x: number; y: number }> }
                  | {
                      kind: "lines";
                      lines: Array<{
                        through: Array<
                          { x: number; y: number } | { x: number; y: number }
                        >;
                      }>;
                    };
                tolerance: number;
              }
            | {
                criteria: Array<{
                  criterion: string;
                  feedback?: { earned: string; missed: string };
                  levels: Array<{ descriptor: string; level: string }>;
                }>;
                interaction: string;
                kind: "extendedText";
              }
            | {
                criteria: Array<{
                  check: {
                    feature:
                      | { contact: "cross" | "touch"; kind: "zero"; x: string }
                      | { kind: "yIntercept"; y: string }
                      | {
                          kind: "extremum";
                          turn: "maximum" | "minimum";
                          x: string;
                          y: string;
                        }
                      | {
                          kind: "asymptote";
                          line:
                            | { kind: "vertical"; x: string }
                            | {
                                intercept: string;
                                kind: "sloped";
                                slope: string;
                              };
                        }
                      | {
                          direction: "falling" | "rising";
                          from: string | null;
                          kind: "interval";
                          to: string | null;
                        }
                      | {
                          kind: "end";
                          limit:
                            "negativeInfinity" | "positiveInfinity" | string;
                          side: "left" | "right";
                        }
                      | { kind: "inflection"; x: string; y: string }
                      | {
                          end?: "closed" | "open";
                          kind: "point";
                          x: string;
                          y: string;
                        };
                    kind: "feature";
                  };
                  criterion: string;
                  feedback: { earned: string; missed: string };
                  requires?: Array<string>;
                }>;
                interaction: string;
                kind: "sketch";
                tolerances: {
                  asymptote?: string;
                  end?: string;
                  extremum?: string;
                  inflection?: string;
                  interval?: string;
                  point?: string;
                  yIntercept?: string;
                  zero?: string;
                };
              }
          >;
        } | null
      >;
      open: FunctionReference<
        "mutation",
        "public",
        {
          countryKey: string;
          examKey: string;
          locale: "en" | "id" | "de" | "ms";
          sectionKey: string;
          setKey: string;
          trackKey: string;
        },
        { sessionId: Id<"practiceSessions"> }
      >;
      restart: FunctionReference<
        "mutation",
        "public",
        { sessionId: Id<"practiceSessions"> },
        { sessionId: Id<"practiceSessions"> }
      >;
      state: FunctionReference<
        "query",
        "public",
        {
          countryKey: string;
          examKey: string;
          locale: "en" | "id" | "de" | "ms";
          sectionKey: string;
          setKey: string;
          trackKey: string;
        },
        {
          questions: Array<{
            answer: {
              checkedAt: number;
              grade:
                | {
                    category: number;
                    ceiling: number;
                    parts?: Array<{
                      grade:
                        | {
                            category: number;
                            ceiling: number;
                            status: "scored";
                          }
                        | { ceiling: number; status: "pending" };
                      interaction: string;
                    }>;
                    status: "scored";
                  }
                | {
                    ceiling: number;
                    parts?: Array<{
                      grade:
                        | {
                            category: number;
                            ceiling: number;
                            status: "scored";
                          }
                        | { ceiling: number; status: "pending" };
                      interaction: string;
                    }>;
                    status: "pending";
                  };
              response:
                | Array<string>
                | { text: string }
                | { pairs: Array<{ source: string; target: string }> }
                | { cells: Array<{ column: string; statement: string }> }
                | {
                    parts: Array<{
                      interaction: string;
                      response:
                        | Array<string>
                        | { text: string }
                        | { pairs: Array<{ source: string; target: string }> }
                        | {
                            cells: Array<{ column: string; statement: string }>;
                          };
                    }>;
                  };
            } | null;
            questionId: Id<"practiceQuestions">;
            questionOrder: number;
          }>;
          sessionId: Id<"practiceSessions">;
        } | null
      >;
      summary: FunctionReference<
        "query",
        "public",
        {
          countryKey: string;
          examKey: string;
          setKey: string;
          trackKey: string;
        },
        Array<{
          checkedCount: number;
          questionCount: number;
          sectionKey: string;
        }>
      >;
    };
  };
  progress: {
    queries: {
      claims: FunctionReference<
        "query",
        "public",
        {
          countryKey: string;
          examKey: string;
          locale: "en" | "id" | "de" | "ms";
          setKey: string;
          trackKey: string;
        },
        { sections: Array<string>; set: boolean; stars: number } | null
      >;
      growth: FunctionReference<
        "query",
        "public",
        {},
        {
          lifetime: number;
          tally: {
            days: number;
            lessons: number;
            sections: number;
            sets: number;
            streak: number;
            subjects: Record<string, number>;
          };
        } | null
      >;
      leaders: FunctionReference<
        "query",
        "public",
        {},
        Array<{
          level: number;
          lifetime: number;
          mascot: string;
          name: string;
          own: boolean;
          place: number;
          username: string | null;
        }>
      >;
      medals: FunctionReference<
        "query",
        "public",
        { username: string },
        {
          level: number;
          tally: {
            days: number;
            lessons: number;
            sections: number;
            sets: number;
            streak: number;
            subjects: Record<string, number>;
          };
        } | null
      >;
      week: FunctionReference<
        "query",
        "public",
        {},
        {
          days: Array<{
            day: string;
            lessons: number;
            sections: number;
            sets: number;
            stars: number;
          }>;
          streak: number;
          today: string;
        } | null
      >;
    };
  };
  records: {
    checks: {
      report: FunctionReference<
        "mutation",
        "public",
        { hash: string },
        | {
            approvedAt: number;
            kind: "report" | "letter";
            outcome: "locked";
            period: string;
            school: string;
          }
        | { outcome: "unknown" }
      >;
    };
    exports: {
      ledger: FunctionReference<
        "query",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            name: string;
            nisn: string | null;
            subjects: Array<{
              band?: string;
              className: string;
              kktp: "reached" | "notReached";
              subject?: string;
              value: number;
            }> | null;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    grades: {
      correct: FunctionReference<
        "mutation",
        "public",
        { gradeId: Id<"classGrades">; slug: string; value: number },
        {
          band?: string;
          classId: Id<"classes">;
          id: Id<"classGrades">;
          kktp: "reached" | "notReached";
          personId: Id<"tenantPeople">;
          state: "draft" | "released";
          value: number;
        }
      >;
      enter: FunctionReference<
        "mutation",
        "public",
        {
          classId: Id<"classes">;
          personId: Id<"tenantPeople">;
          slug: string;
          value: number;
        },
        {
          band?: string;
          classId: Id<"classes">;
          id: Id<"classGrades">;
          kktp: "reached" | "notReached";
          personId: Id<"tenantPeople">;
          state: "draft" | "released";
          value: number;
        }
      >;
      own: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          band?: string;
          className: string;
          id: Id<"classGrades">;
          kktp: "reached" | "notReached";
          period: string;
          value: number;
        }>
      >;
      release: FunctionReference<
        "mutation",
        "public",
        { gradeId: Id<"classGrades">; slug: string },
        {
          band?: string;
          classId: Id<"classes">;
          id: Id<"classGrades">;
          kktp: "reached" | "notReached";
          personId: Id<"tenantPeople">;
          state: "draft" | "released";
          value: number;
        }
      >;
      scheme: FunctionReference<
        "query",
        "public",
        { classId: Id<"classes">; slug: string },
        { bands: Array<{ label: string; minimum: number }>; kktp: number }
      >;
      sheet: FunctionReference<
        "query",
        "public",
        {
          classId: Id<"classes">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            grade: {
              band?: string;
              classId: Id<"classes">;
              id: Id<"classGrades">;
              kktp: "reached" | "notReached";
              personId: Id<"tenantPeople">;
              state: "draft" | "released";
              value: number;
            } | null;
            student: {
              email: string | null;
              id: Id<"tenantPeople">;
              name: string;
            };
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    graduations: {
      cohorts: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          id: Id<"tenantCohorts">;
          name: string;
          period: string;
          unit: string;
        }>
      >;
      decide: FunctionReference<
        "mutation",
        "public",
        {
          date: string;
          decision: string;
          head: string;
          nip?: string;
          periodId: Id<"tenantPeriods">;
          place: string;
          slug: string;
        },
        {
          date: string;
          decision: string;
          head: string;
          issued: number;
          nip?: string;
          place: string;
        }
      >;
      get: FunctionReference<
        "query",
        "public",
        { cohortId: Id<"tenantCohorts">; slug: string },
        | {
            _tag: "Graduating";
            can: Array<"graduation.decide" | "graduation.issue">;
            cohort: {
              id: Id<"tenantCohorts">;
              name: string;
              period: string;
              periodId: Id<"tenantPeriods">;
            };
            decision: {
              date: string;
              decision: string;
              head: string;
              issued: number;
              nip?: string;
              place: string;
            } | null;
            suggested: string;
            unit: { name: string; npsn: string | null };
          }
        | {
            _tag: "NotGraduating";
            cohort: { grade: number; id: Id<"tenantCohorts">; name: string };
            unit: { last: number | null; name: string };
          }
      >;
      issue: FunctionReference<
        "mutation",
        "public",
        { cohortId: Id<"tenantCohorts">; cursor: string | null; slug: string },
        {
          continueCursor: string;
          isDone: boolean;
          issued: number;
          skipped: number;
        }
      >;
      readiness: FunctionReference<
        "query",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            hasNisn: boolean;
            letter: {
              file: string | null;
              hash: string;
              id: Id<"graduationLetters">;
              number: string;
              state: "issued" | "locked";
            } | null;
            missing: Array<"npsn" | "decision" | "nisn" | "report">;
            nisn: string | null;
            student: {
              email: string | null;
              id: Id<"tenantPeople">;
              name: string;
            };
            transcript: {
              average: number;
              subjects: Array<{ subject: string; value: number }>;
            } | null;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      sheet: FunctionReference<
        "query",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            hasNisn: boolean;
            letter: {
              file: string | null;
              hash: string;
              id: Id<"graduationLetters">;
              number: string;
              state: "issued" | "locked";
            } | null;
            missing: Array<"npsn" | "decision" | "nisn" | "report">;
            student: {
              email: string | null;
              id: Id<"tenantPeople">;
              name: string;
            };
            transcript: {
              average: number;
              subjects: Array<{ subject: string; value: number }>;
            } | null;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    reports: {
      approve: FunctionReference<
        "mutation",
        "public",
        { reportId: Id<"reportCards">; slug: string },
        {
          approvedAt: number | null;
          hash: string | null;
          id: Id<"reportCards">;
          note: string;
          state: "draft" | "completed" | "approved" | "locked";
        }
      >;
      cohorts: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          id: Id<"tenantCohorts">;
          name: string;
          period: string;
          unit: string;
        }>
      >;
      complete: FunctionReference<
        "mutation",
        "public",
        { reportId: Id<"reportCards">; slug: string },
        {
          approvedAt: number | null;
          hash: string | null;
          id: Id<"reportCards">;
          note: string;
          state: "draft" | "completed" | "approved" | "locked";
        }
      >;
      get: FunctionReference<
        "query",
        "public",
        { reportId: Id<"reportCards">; slug: string },
        {
          approvedAt: number | null;
          file: string | null;
          hash: string | null;
          id: Id<"reportCards">;
          note: string;
          state: "draft" | "completed" | "approved" | "locked";
          student: { id: Id<"tenantPeople">; name: string };
          subjects: Array<{
            band?: string;
            className: string;
            kktp: "reached" | "notReached";
            subject?: string;
            value: number;
          }>;
        }
      >;
      own: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          approvedAt: number;
          cohort: string;
          file: string;
          hash: string;
          id: Id<"reportCards">;
          period: string;
        }>
      >;
      reopen: FunctionReference<
        "mutation",
        "public",
        { reportId: Id<"reportCards">; slug: string },
        {
          approvedAt: number | null;
          hash: string | null;
          id: Id<"reportCards">;
          note: string;
          state: "draft" | "completed" | "approved" | "locked";
        }
      >;
      sheet: FunctionReference<
        "query",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            can: Array<"report.approve" | "report.complete" | "report.write">;
            report: {
              approvedAt: number | null;
              hash: string | null;
              id: Id<"reportCards">;
              note: string;
              state: "draft" | "completed" | "approved" | "locked";
            } | null;
            student: {
              email: string | null;
              id: Id<"tenantPeople">;
              name: string;
            };
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      write: FunctionReference<
        "mutation",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          note: string;
          personId: Id<"tenantPeople">;
          slug: string;
        },
        {
          approvedAt: number | null;
          hash: string | null;
          id: Id<"reportCards">;
          note: string;
          state: "draft" | "completed" | "approved" | "locked";
        }
      >;
    };
    schemes: {
      amend: FunctionReference<
        "mutation",
        "public",
        {
          bands: Array<{ label: string; minimum: number }>;
          kktp: number;
          schemeId: Id<"gradingSchemes">;
          slug: string;
        },
        {
          bands: Array<{ label: string; minimum: number }>;
          effectiveFrom: number;
          id: Id<"gradingSchemes">;
          kktp: number;
          used: boolean;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            bands: Array<{ label: string; minimum: number }>;
            effectiveFrom: number;
            id: Id<"gradingSchemes">;
            kktp: number;
            used: boolean;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { schemeId: Id<"gradingSchemes">; slug: string },
        null
      >;
      store: FunctionReference<
        "mutation",
        "public",
        {
          bands: Array<{ label: string; minimum: number }>;
          effectiveFrom: number;
          kktp: number;
          slug: string;
        },
        {
          bands: Array<{ label: string; minimum: number }>;
          effectiveFrom: number;
          id: Id<"gradingSchemes">;
          kktp: number;
          used: boolean;
        }
      >;
    };
  };
  roster: {
    entries: {
      get: FunctionReference<
        "query",
        "public",
        { personId: Id<"tenantPeople">; slug: string },
        { hasNisn: boolean; personId: Id<"tenantPeople"> }
      >;
      set: FunctionReference<
        "mutation",
        "public",
        { nisn: string; personId: Id<"tenantPeople">; slug: string },
        { hasNisn: boolean; personId: Id<"tenantPeople"> }
      >;
    };
    exports: {
      lines: FunctionReference<
        "action",
        "public",
        { periodId: Id<"tenantPeriods">; slug: string },
        Array<{ cohortName: string; name: string; nisn: string | null }>
      >;
    };
    imports: {
      apply: FunctionReference<
        "mutation",
        "public",
        {
          periodId: Id<"tenantPeriods">;
          rows: Array<{ cohortName?: string; name: string; nisn: string }>;
          slug: string;
        },
        { added: number; changed: number; skipped: number }
      >;
      applySourced: FunctionReference<
        "mutation",
        "public",
        {
          periodId: Id<"tenantPeriods">;
          rows: Array<{ cohortName?: string; name: string; sourcedId: string }>;
          slug: string;
          source: "classroom" | "oneroster";
        },
        { added: number; changed: number; skipped: number }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          periodId: Id<"tenantPeriods">;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            cohortName: string;
            name: string;
            nisn: string | null;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
  };
  tenancy: {
    assignments: {
      assign: FunctionReference<
        "mutation",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          personId: Id<"tenantPeople">;
          slug: string;
        },
        {
          cohortId: Id<"tenantCohorts">;
          id: Id<"tenantAssignments">;
          kind: "homeroom";
          personId: Id<"tenantPeople">;
        }
      >;
      unassign: FunctionReference<
        "mutation",
        "public",
        { cohortId: Id<"tenantCohorts">; slug: string },
        {
          cohortId: Id<"tenantCohorts">;
          id: Id<"tenantAssignments">;
          kind: "homeroom";
          personId: Id<"tenantPeople">;
        } | null
      >;
    };
    cohorts: {
      activePeriod: FunctionReference<
        "query",
        "public",
        { slug: string; unitId: Id<"tenantUnits"> },
        Id<"tenantPeriods"> | null
      >;
      archive: FunctionReference<
        "mutation",
        "public",
        { cohortId: Id<"tenantCohorts">; slug: string },
        {
          grade: number;
          id: Id<"tenantCohorts">;
          name: string;
          status: "active" | "archived";
        }
      >;
      create: FunctionReference<
        "mutation",
        "public",
        {
          grade: number;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
        },
        {
          grade: number;
          id: Id<"tenantCohorts">;
          name: string;
          status: "active" | "archived";
        }
      >;
      edit: FunctionReference<
        "mutation",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          grade: number;
          name: string;
          slug: string;
        },
        {
          grade: number;
          id: Id<"tenantCohorts">;
          name: string;
          status: "active" | "archived";
        }
      >;
      get: FunctionReference<
        "query",
        "public",
        { cohortId: Id<"tenantCohorts">; slug: string },
        {
          grade: number;
          homeroom: { id: Id<"tenantPeople">; name: string } | null;
          id: Id<"tenantCohorts">;
          name: string;
          periodId: Id<"tenantPeriods">;
          status: "active" | "archived";
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        { periodId: Id<"tenantPeriods">; slug: string },
        Array<{
          grade: number;
          id: Id<"tenantCohorts">;
          name: string;
          status: "active" | "archived";
        }>
      >;
      members: FunctionReference<
        "query",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            email: string | null;
            id: Id<"tenantPeople">;
            login: string | null;
            name: string;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      overview: FunctionReference<
        "query",
        "public",
        { periodId: Id<"tenantPeriods">; slug: string },
        Array<{
          classes: number;
          hold:
            | "classes"
            | "homeroom"
            | "letters"
            | "members"
            | "promotions"
            | "reports"
            | "sittings"
            | null;
          homeroom: string | null;
          id: Id<"tenantCohorts">;
          name: string;
          students: number;
        }>
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { cohortId: Id<"tenantCohorts">; slug: string },
        null
      >;
      restore: FunctionReference<
        "mutation",
        "public",
        { cohortId: Id<"tenantCohorts">; slug: string },
        {
          grade: number;
          id: Id<"tenantCohorts">;
          name: string;
          status: "active" | "archived";
        }
      >;
    };
    invites: {
      invite: FunctionReference<
        "mutation",
        "public",
        {
          email: string;
          locale: "en" | "id" | "de" | "ms";
          personId: Id<"tenantPeople">;
          slug: string;
        },
        {
          email: string;
          expiresAt: number;
          id: Id<"tenantInvites">;
          name: string;
          personId: Id<"tenantPeople">;
          roles: Array<
            | "owner"
            | "admin"
            | "principal"
            | "deputy"
            | "teacher"
            | "counselor"
            | "staff"
            | "student"
            | "guardian"
            | "proctor"
            | "auditor"
            | "integration"
          >;
          status: "expired" | "pending";
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            email: string;
            expiresAt: number;
            id: Id<"tenantInvites">;
            name: string;
            personId: Id<"tenantPeople">;
            roles: Array<
              | "owner"
              | "admin"
              | "principal"
              | "deputy"
              | "teacher"
              | "counselor"
              | "staff"
              | "student"
              | "guardian"
              | "proctor"
              | "auditor"
              | "integration"
            >;
            status: "expired" | "pending";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      readdress: FunctionReference<
        "mutation",
        "public",
        {
          email: string;
          inviteId: Id<"tenantInvites">;
          locale: "en" | "id" | "de" | "ms";
          slug: string;
        },
        {
          email: string;
          expiresAt: number;
          id: Id<"tenantInvites">;
          name: string;
          personId: Id<"tenantPeople">;
          roles: Array<
            | "owner"
            | "admin"
            | "principal"
            | "deputy"
            | "teacher"
            | "counselor"
            | "staff"
            | "student"
            | "guardian"
            | "proctor"
            | "auditor"
            | "integration"
          >;
          status: "expired" | "pending";
        }
      >;
      resend: FunctionReference<
        "mutation",
        "public",
        {
          inviteId: Id<"tenantInvites">;
          locale: "en" | "id" | "de" | "ms";
          slug: string;
        },
        {
          email: string;
          expiresAt: number;
          id: Id<"tenantInvites">;
          name: string;
          personId: Id<"tenantPeople">;
          roles: Array<
            | "owner"
            | "admin"
            | "principal"
            | "deputy"
            | "teacher"
            | "counselor"
            | "staff"
            | "student"
            | "guardian"
            | "proctor"
            | "auditor"
            | "integration"
          >;
          status: "expired" | "pending";
        }
      >;
      revoke: FunctionReference<
        "mutation",
        "public",
        { inviteId: Id<"tenantInvites">; slug: string },
        null
      >;
    };
    logo: {
      remove: FunctionReference<"mutation", "public", { slug: string }, {}>;
      reserve: FunctionReference<
        "mutation",
        "public",
        {
          byteSize: number;
          contentType: "image/png" | "image/svg+xml";
          slug: string;
        },
        | { _tag: "LogoReserved"; address: string; fileId: Id<"bucketFiles"> }
        | { _tag: "LogoRefused"; reason: "size" | "file" }
      >;
      set: FunctionReference<
        "mutation",
        "public",
        { fileId: Id<"bucketFiles">; slug: string },
        | { _tag: "LogoSet"; logo: string }
        | { _tag: "LogoRefused"; reason: "size" | "file" }
      >;
    };
    memberships: {
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            person: { id: Id<"tenantPeople">; name: string };
            tenant: {
              kind: "school" | "foundation";
              logo?: string;
              mascot: string;
              name: string;
              slug: string;
              status: "active" | "suspended";
            };
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    people: {
      create: FunctionReference<
        "mutation",
        "public",
        { name: string; slug: string },
        {
          account: "claimed" | "unclaimed";
          id: Id<"tenantPeople">;
          kind: "member" | "operator";
          name: string;
          status: "active" | "suspended" | "removed";
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          account?: "unclaimed";
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
          status: "active" | "suspended" | "removed";
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            account: "claimed" | "unclaimed";
            id: Id<"tenantPeople">;
            kind: "member" | "operator";
            name: string;
            status: "active" | "suspended" | "removed";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { personId: Id<"tenantPeople">; slug: string },
        {
          account: "claimed" | "unclaimed";
          id: Id<"tenantPeople">;
          kind: "member" | "operator";
          name: string;
          status: "active" | "suspended" | "removed";
        }
      >;
      rename: FunctionReference<
        "mutation",
        "public",
        { name: string; personId: Id<"tenantPeople">; slug: string },
        {
          account: "claimed" | "unclaimed";
          id: Id<"tenantPeople">;
          kind: "member" | "operator";
          name: string;
          status: "active" | "suspended" | "removed";
        }
      >;
      students: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            account: "claimed" | "unclaimed";
            id: Id<"tenantPeople">;
            kind: "member" | "operator";
            name: string;
            status: "active" | "suspended" | "removed";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      teachers: FunctionReference<
        "query",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            account: "claimed" | "unclaimed";
            id: Id<"tenantPeople">;
            kind: "member" | "operator";
            name: string;
            status: "active" | "suspended" | "removed";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      unplaced: FunctionReference<
        "query",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            account: "claimed" | "unclaimed";
            id: Id<"tenantPeople">;
            kind: "member" | "operator";
            name: string;
            status: "active" | "suspended" | "removed";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    periods: {
      archive: FunctionReference<
        "mutation",
        "public",
        { periodId: Id<"tenantPeriods">; slug: string },
        {
          end: string;
          id: Id<"tenantPeriods">;
          name: string;
          start: string;
          status: "planned" | "active" | "archived";
        }
      >;
      create: FunctionReference<
        "mutation",
        "public",
        {
          end: string;
          name: string;
          slug: string;
          start: string;
          unitId: Id<"tenantUnits">;
        },
        {
          end: string;
          id: Id<"tenantPeriods">;
          name: string;
          start: string;
          status: "planned" | "active" | "archived";
        }
      >;
      edit: FunctionReference<
        "mutation",
        "public",
        {
          end: string;
          name: string;
          periodId: Id<"tenantPeriods">;
          slug: string;
          start: string;
        },
        {
          end: string;
          id: Id<"tenantPeriods">;
          name: string;
          start: string;
          status: "planned" | "active" | "archived";
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          slug: string;
          unitId: Id<"tenantUnits">;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            end: string;
            hold:
              | "active"
              | "classes"
              | "cohorts"
              | "grades"
              | "graduations"
              | "insight"
              | "promotions"
              | null;
            id: Id<"tenantPeriods">;
            name: string;
            start: string;
            status: "planned" | "active" | "archived";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      open: FunctionReference<
        "mutation",
        "public",
        { periodId: Id<"tenantPeriods">; slug: string },
        {
          end: string;
          id: Id<"tenantPeriods">;
          name: string;
          start: string;
          status: "planned" | "active" | "archived";
        }
      >;
      remove: FunctionReference<
        "mutation",
        "public",
        { periodId: Id<"tenantPeriods">; slug: string },
        null
      >;
      restore: FunctionReference<
        "mutation",
        "public",
        { periodId: Id<"tenantPeriods">; slug: string },
        {
          end: string;
          id: Id<"tenantPeriods">;
          name: string;
          start: string;
          status: "planned" | "active" | "archived";
        }
      >;
    };
    placements: {
      move: FunctionReference<
        "mutation",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          personId: Id<"tenantPeople">;
          slug: string;
        },
        {
          cohortId: Id<"tenantCohorts">;
          periodId: Id<"tenantPeriods">;
          personId: Id<"tenantPeople">;
        }
      >;
      place: FunctionReference<
        "mutation",
        "public",
        {
          cohortId: Id<"tenantCohorts">;
          personId: Id<"tenantPeople">;
          slug: string;
        },
        {
          cohortId: Id<"tenantCohorts">;
          periodId: Id<"tenantPeriods">;
          personId: Id<"tenantPeople">;
        }
      >;
    };
    profile: {
      get: FunctionReference<
        "query",
        "public",
        { slug: string },
        {
          kind: "school" | "foundation";
          logo?: string;
          mascot: string;
          name: string;
          slug: string;
          status: "active" | "suspended";
        } | null
      >;
      refusal: FunctionReference<"query", "public", { slug: string }, boolean>;
    };
    promotion: {
      apply: {
        apply: FunctionReference<
          "mutation",
          "public",
          { promotionId: Id<"tenantPromotions">; slug: string },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
      };
      draft: {
        create: FunctionReference<
          "mutation",
          "public",
          {
            periodId: Id<"tenantPeriods">;
            slug: string;
            targetPeriodId: Id<"tenantPeriods">;
          },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
        get: FunctionReference<
          "query",
          "public",
          { periodId: Id<"tenantPeriods">; slug: string },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          } | null
        >;
        plan: FunctionReference<
          "mutation",
          "public",
          {
            promotionId: Id<"tenantPromotions">;
            slug: string;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            targets: Array<{ grade: number; name: string }>;
          },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
      };
      moves: {
        moves: FunctionReference<
          "query",
          "public",
          {
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            promotionId: Id<"tenantPromotions">;
            slug: string;
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              personId: Id<"tenantPeople">;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          }
        >;
        setMove: FunctionReference<
          "mutation",
          "public",
          {
            personId: Id<"tenantPeople">;
            promotionId: Id<"tenantPromotions">;
            slug: string;
            to:
              | { kind: "cohort"; name: string }
              | { kind: "graduate" }
              | { kind: "stay" }
              | null;
          },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
      };
      review: {
        approve: FunctionReference<
          "mutation",
          "public",
          { promotionId: Id<"tenantPromotions">; slug: string },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
        cancel: FunctionReference<
          "mutation",
          "public",
          { promotionId: Id<"tenantPromotions">; slug: string },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
        returnToDraft: FunctionReference<
          "mutation",
          "public",
          {
            promotionId: Id<"tenantPromotions">;
            reason: "cohorts" | "students" | "homeroom" | "other";
            slug: string;
          },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
        submit: FunctionReference<
          "mutation",
          "public",
          { promotionId: Id<"tenantPromotions">; slug: string },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
      };
      undo: {
        undo: FunctionReference<
          "mutation",
          "public",
          { promotionId: Id<"tenantPromotions">; slug: string },
          {
            id: Id<"tenantPromotions">;
            progress: {
              cursor: string | null;
              direction: "apply" | "undo" | null;
              done: Array<"archive" | "cohorts" | "place" | "homeroom">;
              failure:
                | "AccessDenied"
                | "CohortHasHomeroom"
                | "CohortLimit"
                | "CohortNameTaken"
                | "PeriodActive"
                | "PersonAlreadyPlaced"
                | "PersonGraduated"
                | "PersonNotStudent"
                | "PersonNotTeacher"
                | "PersonPlacementLimit"
                | "PromotionCohortOccupied"
                | "PromotionPlanInvalid"
                | "SourcePeriodInvalid"
                | "TeacherHasHomeroom"
                | null;
              movedAt: number;
              running: boolean;
              step: "archive" | "cohorts" | "place" | "homeroom" | null;
            };
            returnReason: "cohorts" | "students" | "homeroom" | "other" | null;
            sourcePeriodId: Id<"tenantPeriods">;
            sources: Array<{
              cohortId: Id<"tenantCohorts">;
              homeroom: boolean;
              to:
                | { kind: "cohort"; name: string }
                | { kind: "graduate" }
                | { kind: "stay" };
            }>;
            state:
              | "draft"
              | "submitted"
              | "approved"
              | "applied"
              | "opened"
              | "cancelled";
            targetPeriodId: Id<"tenantPeriods">;
            targets: Array<{ grade: number; name: string }>;
          }
        >;
      };
    };
    roster: {
      invite: FunctionReference<
        "mutation",
        "public",
        {
          email: string;
          locale: "en" | "id" | "de" | "ms";
          name: string;
          role: "admin" | "teacher";
          slug: string;
        },
        { invite: Id<"tenantInvites">; person: Id<"tenantPeople"> }
      >;
      members: FunctionReference<
        "query",
        "public",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          search?: string;
          slug: string;
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            email: string | null;
            id: Id<"tenantPeople">;
            name: string;
            removable: boolean;
            roles: Array<
              | "owner"
              | "admin"
              | "principal"
              | "deputy"
              | "teacher"
              | "counselor"
              | "staff"
              | "student"
              | "guardian"
              | "proctor"
              | "auditor"
              | "integration"
            >;
            status: "cardIssued" | "invited" | "joined" | "notInvited";
            units: Array<Id<"tenantUnits">>;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
    };
    settings: {
      setLocale: FunctionReference<
        "mutation",
        "public",
        { country: string; currency: string; slug: string },
        { country: string; currency: string }
      >;
      setName: FunctionReference<
        "mutation",
        "public",
        { name: string; slug: string },
        string
      >;
      setPolicy: FunctionReference<
        "mutation",
        "public",
        {
          policy:
            | { key: "emailDomains"; value: Array<string> }
            | { key: "nina"; value: boolean }
            | { key: "ninaDailyCredits"; value: number }
            | { key: "studentThreads"; value: boolean };
          slug: string;
        },
        {
          emailDomains: Array<string>;
          nina: boolean;
          ninaDailyCredits?: number;
          studentThreads: boolean;
        }
      >;
    };
    setup: {
      finish: FunctionReference<"mutation", "public", { slug: string }, null>;
      state: FunctionReference<
        "query",
        "public",
        { slug: string },
        {
          classroom: boolean;
          cohort: boolean;
          exam: boolean;
          parent: boolean;
          period: boolean;
          placed: boolean;
          student: boolean;
          teacher: boolean;
        }
      >;
    };
    start: {
      address: FunctionReference<
        "query",
        "public",
        { slug: string },
        "free" | "taken" | "reserved" | "invalid"
      >;
      draft: FunctionReference<
        "query",
        "public",
        {},
        {
          country?: "ID" | "MY" | "SG" | "GB" | "DE" | "US";
          levels?: Array<
            | "paud"
            | "sd"
            | "mi"
            | "smp"
            | "mts"
            | "sma"
            | "ma"
            | "smk"
            | "slb"
            | "my-sk"
            | "my-smk"
            | "my-smka"
            | "my-form6"
            | "other"
          >;
          name?: string;
          role?: "principal" | "teacher" | "admin" | "foundation";
          size?: "s" | "m" | "l" | "xl";
          slug?: string;
          updatedAt: number;
        } | null
      >;
      open: FunctionReference<
        "mutation",
        "public",
        {
          country: "ID" | "MY" | "SG" | "GB" | "DE" | "US";
          name: string;
          role: "principal" | "teacher" | "admin" | "foundation";
          size: "s" | "m" | "l" | "xl";
          slug: string;
          timeZone: string;
          units: Array<{
            level:
              | "paud"
              | "sd"
              | "mi"
              | "smp"
              | "mts"
              | "sma"
              | "ma"
              | "smk"
              | "slb"
              | "my-sk"
              | "my-smk"
              | "my-smka"
              | "my-form6"
              | "other";
            name: string;
          }>;
        },
        { address: string; slug: string }
      >;
      save: FunctionReference<
        "mutation",
        "public",
        {
          answer:
            | { kind: "name"; name: string; slug: string }
            | {
                kind: "country";
                value: "ID" | "MY" | "SG" | "GB" | "DE" | "US";
              }
            | {
                kind: "levels";
                value: Array<
                  | "paud"
                  | "sd"
                  | "mi"
                  | "smp"
                  | "mts"
                  | "sma"
                  | "ma"
                  | "smk"
                  | "slb"
                  | "my-sk"
                  | "my-smk"
                  | "my-smka"
                  | "my-form6"
                  | "other"
                >;
              }
            | {
                kind: "role";
                value: "principal" | "teacher" | "admin" | "foundation";
              }
            | { kind: "size"; value: "s" | "m" | "l" | "xl" };
        },
        {
          country?: "ID" | "MY" | "SG" | "GB" | "DE" | "US";
          levels?: Array<
            | "paud"
            | "sd"
            | "mi"
            | "smp"
            | "mts"
            | "sma"
            | "ma"
            | "smk"
            | "slb"
            | "my-sk"
            | "my-smk"
            | "my-smka"
            | "my-form6"
            | "other"
          >;
          name?: string;
          role?: "principal" | "teacher" | "admin" | "foundation";
          size?: "s" | "m" | "l" | "xl";
          slug?: string;
          updatedAt: number;
        }
      >;
    };
    units: {
      archive: FunctionReference<
        "mutation",
        "public",
        { slug: string; unitId: Id<"tenantUnits"> },
        "active" | "archived"
      >;
      create: FunctionReference<
        "mutation",
        "public",
        {
          contentLanguage: "en" | "id" | "de" | "ms";
          level:
            | "paud"
            | "sd"
            | "mi"
            | "smp"
            | "mts"
            | "sma"
            | "ma"
            | "smk"
            | "slb"
            | "my-sk"
            | "my-smk"
            | "my-smka"
            | "my-form6"
            | "other";
          name: string;
          slug: string;
          timeZone: string;
        },
        {
          contentLanguage: "en" | "id" | "de" | "ms";
          id: Id<"tenantUnits">;
          level:
            | "paud"
            | "sd"
            | "mi"
            | "smp"
            | "mts"
            | "sma"
            | "ma"
            | "smk"
            | "slb"
            | "my-sk"
            | "my-smk"
            | "my-smka"
            | "my-form6"
            | "other";
          name: string;
          npsn: string | null;
          status: "active" | "archived";
          timeZone: string;
        }
      >;
      edit: FunctionReference<
        "mutation",
        "public",
        {
          level:
            | "paud"
            | "sd"
            | "mi"
            | "smp"
            | "mts"
            | "sma"
            | "ma"
            | "smk"
            | "slb"
            | "my-sk"
            | "my-smk"
            | "my-smka"
            | "my-form6"
            | "other";
          name: string;
          slug: string;
          unitId: Id<"tenantUnits">;
        },
        {
          level:
            | "paud"
            | "sd"
            | "mi"
            | "smp"
            | "mts"
            | "sma"
            | "ma"
            | "smk"
            | "slb"
            | "my-sk"
            | "my-smk"
            | "my-smka"
            | "my-form6"
            | "other";
          name: string;
        }
      >;
      list: FunctionReference<
        "query",
        "public",
        { slug: string },
        Array<{
          contentLanguage: "en" | "id" | "de" | "ms";
          id: Id<"tenantUnits">;
          level:
            | "paud"
            | "sd"
            | "mi"
            | "smp"
            | "mts"
            | "sma"
            | "ma"
            | "smk"
            | "slb"
            | "my-sk"
            | "my-smk"
            | "my-smka"
            | "my-form6"
            | "other";
          name: string;
          npsn: string | null;
          status: "active" | "archived";
          timeZone: string;
        }>
      >;
      setLocale: FunctionReference<
        "mutation",
        "public",
        {
          contentLanguage: "en" | "id" | "de" | "ms";
          slug: string;
          timeZone: string;
          unitId: Id<"tenantUnits">;
        },
        { contentLanguage: "en" | "id" | "de" | "ms"; timeZone: string }
      >;
      setNpsn: FunctionReference<
        "mutation",
        "public",
        { npsn: string; slug: string; unitId: Id<"tenantUnits"> },
        string
      >;
      unarchive: FunctionReference<
        "mutation",
        "public",
        { slug: string; unitId: Id<"tenantUnits"> },
        "active" | "archived"
      >;
    };
    viewer: {
      get: FunctionReference<
        "query",
        "public",
        { slug: string },
        {
          account: {
            image?: string;
            mascot: string;
            name: string;
            username?: string;
          };
          can: Array<string>;
          grants: Array<{
            id: Id<"tenantGrants">;
            role: {
              key:
                | "owner"
                | "admin"
                | "principal"
                | "deputy"
                | "teacher"
                | "counselor"
                | "staff"
                | "student"
                | "guardian"
                | "proctor"
                | "auditor"
                | "integration";
              kind: "builtin";
            };
            scope:
              { kind: "tenant" } | { kind: "unit"; unitId: Id<"tenantUnits"> };
            term:
              { kind: "standing" } | { expiresAt: number; kind: "temporary" };
          }>;
          person: {
            id: Id<"tenantPeople">;
            kind: "member" | "operator";
            name: string;
          };
          reach: Array<string>;
          tenant: {
            country: string;
            currency: string;
            id: Id<"tenants">;
            kind: "school" | "foundation";
            logo?: string;
            mascot: string;
            name: string;
            policies: {
              emailDomains: Array<string>;
              nina: boolean;
              ninaDailyCredits?: number;
              studentThreads: boolean;
            };
            setupDone: boolean;
            slug: string;
            status: "active" | "suspended";
          };
          units: Array<{
            can: Array<string>;
            contentLanguage: "en" | "id" | "de" | "ms";
            id: Id<"tenantUnits">;
            level:
              | "paud"
              | "sd"
              | "mi"
              | "smp"
              | "mts"
              | "sma"
              | "ma"
              | "smk"
              | "slb"
              | "my-sk"
              | "my-smk"
              | "my-smka"
              | "my-form6"
              | "other";
            name: string;
            status: "active" | "archived";
            timeZone: string;
          }>;
        }
      >;
    };
  };
  tryouts: {
    mutations: {
      access: {
        trackPaywallView: FunctionReference<
          "mutation",
          "public",
          { source: "review" },
          null
        >;
      };
      attempts: {
        discardAttempt: FunctionReference<
          "mutation",
          "public",
          { attemptId: Id<"tryoutAttempts"> },
          { discarded: true }
        >;
        startAttempt: FunctionReference<
          "mutation",
          "public",
          {
            countryKey: string;
            destinationSectionKey?: string;
            entryLanguage?: string;
            entrySectionKey?: string;
            examKey: string;
            locale: "en" | "id" | "de" | "ms";
            setKey: string;
            trackKey: string;
          },
          {
            attemptId: Id<"tryoutAttempts">;
            navigation: { publicPath: string };
          }
        >;
      };
      responses: {
        flag: FunctionReference<
          "mutation",
          "public",
          { flagged: boolean; placementId: Id<"tryoutAttemptPlacements"> },
          null
        >;
        save: FunctionReference<
          "mutation",
          "public",
          {
            placementId: Id<"tryoutAttemptPlacements">;
            response:
              | Array<string>
              | { text: string }
              | { pairs: Array<{ source: string; target: string }> }
              | { cells: Array<{ column: string; statement: string }> }
              | {
                  parts: Array<{
                    interaction: string;
                    response:
                      | Array<string>
                      | { text: string }
                      | { pairs: Array<{ source: string; target: string }> }
                      | { cells: Array<{ column: string; statement: string }> };
                  }>;
                }
              | null;
            version: number;
          },
          null
        >;
      };
      sections: {
        chooseQuestionLanguage: FunctionReference<
          "mutation",
          "public",
          {
            attemptId: Id<"tryoutAttempts">;
            language: string;
            sectionKey: string;
          },
          null
        >;
        complete: FunctionReference<
          "mutation",
          "public",
          { attemptId: Id<"tryoutAttempts">; sectionKey: string },
          { kind: "completed" }
        >;
        countQuestionLook: FunctionReference<
          "mutation",
          "public",
          {
            from: string;
            placementId: Id<"tryoutAttemptPlacements">;
            to: string;
          },
          null
        >;
        start: FunctionReference<
          "mutation",
          "public",
          {
            attemptId: Id<"tryoutAttempts">;
            questionLanguage?: string;
            sectionKey: string;
          },
          { kind: "started" }
        >;
      };
    };
    queries: {
      access: {
        getStartAccess: FunctionReference<
          "query",
          "public",
          {},
          { kind: "free-attempt" } | { kind: "included" }
        >;
      };
      attemptPage: {
        getSection: FunctionReference<
          "query",
          "public",
          {
            request:
              | {
                  countryKey: string;
                  examKey: string;
                  kind: "current";
                  locale: "en" | "id" | "de" | "ms";
                  sectionKey: string;
                  setKey: string;
                  trackKey: string;
                }
              | {
                  attemptId: string;
                  kind: "retained";
                  locale: "en" | "id" | "de" | "ms";
                  publicPath: string;
                };
          },
          | null
          | {
              attemptId: Id<"tryoutAttempts">;
              kind: "redirect";
              publicPath: string;
            }
          | {
              activeSectionPublicPath: string | null;
              activeSetPublicPath: string | null;
              attemptId: Id<"tryoutAttempts">;
              content: Array<{
                placementId: Id<"tryoutAttemptPlacements">;
                versions: Array<{
                  body: string;
                  hash: string;
                  language: string;
                }>;
              }>;
              initialState: {
                attempt: {
                  activeSectionExpiresAt: number | null;
                  activeSectionKey: string | null;
                  attemptId: Id<"tryoutAttempts">;
                  attemptNumber: number;
                  completedSectionKeys: Array<string>;
                  expiresAt: number;
                  resumeSectionKey: string | null;
                  resumeSectionPublicPath: string | null;
                  score: {
                    publishedScore: number;
                    rawScore: number;
                    scoreStatus: "provisional" | "official";
                    scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                    theta?: number;
                    thetaSE?: number;
                    totalCorrect: number;
                    totalQuestions: number;
                  } | null;
                  section: {
                    answeredCount: number;
                    completedAt: number | null;
                    endReason: "submitted" | "time-expired" | null;
                    expiresAt: number;
                    languages: Array<string>;
                    questionLanguage: string;
                    score: {
                      publishedScore: number;
                      rawScore: number;
                      scoreStatus: "provisional" | "official";
                      scoringStrategy:
                        "irt" | "raw" | "penalized" | "composite";
                      theta?: number;
                      thetaSE?: number;
                      totalCorrect: number;
                      totalQuestions: number;
                    } | null;
                    sectionKey: string;
                    startedAt: number;
                    status: "in-progress" | "completed" | "expired";
                    totalQuestions: number;
                  } | null;
                  sectionScores: Array<{
                    completedAt: number | null;
                    publishedScore: number;
                    scoreStatus: "provisional" | "official";
                    sectionKey: string;
                    startedAt: number;
                    totalCorrect: number;
                    totalQuestions: number;
                  }>;
                  startedAt: number;
                  startedSectionCount: number;
                  status: "in-progress" | "completed" | "expired";
                };
                runtime: null | {
                  attemptId: Id<"tryoutAttempts">;
                  expiresAt: number;
                  questions: Array<{
                    flagged: boolean;
                    placementId: Id<"tryoutAttemptPlacements">;
                    questionOrder: number;
                    response: {
                      answeredAt: number;
                      grade?:
                        | {
                            category: number;
                            ceiling: number;
                            parts?: Array<{
                              grade:
                                | {
                                    category: number;
                                    ceiling: number;
                                    status: "scored";
                                  }
                                | { ceiling: number; status: "pending" };
                              interaction: string;
                            }>;
                            status: "scored";
                          }
                        | {
                            ceiling: number;
                            parts?: Array<{
                              grade:
                                | {
                                    category: number;
                                    ceiling: number;
                                    status: "scored";
                                  }
                                | { ceiling: number; status: "pending" };
                              interaction: string;
                            }>;
                            status: "pending";
                          };
                      response:
                        | Array<string>
                        | { text: string }
                        | { pairs: Array<{ source: string; target: string }> }
                        | {
                            cells: Array<{ column: string; statement: string }>;
                          }
                        | {
                            parts: Array<{
                              interaction: string;
                              response:
                                | Array<string>
                                | { text: string }
                                | {
                                    pairs: Array<{
                                      source: string;
                                      target: string;
                                    }>;
                                  }
                                | {
                                    cells: Array<{
                                      column: string;
                                      statement: string;
                                    }>;
                                  };
                            }>;
                          };
                      updatedAt: number;
                    } | null;
                    version?: number;
                  }>;
                  section: {
                    answeredCount: number;
                    completedAt: number | null;
                    endReason: "submitted" | "time-expired" | null;
                    expiresAt: number;
                    languages: Array<string>;
                    questionLanguage: string;
                    score: {
                      publishedScore: number;
                      rawScore: number;
                      scoreStatus: "provisional" | "official";
                      scoringStrategy:
                        "irt" | "raw" | "penalized" | "composite";
                      theta?: number;
                      thetaSE?: number;
                      totalCorrect: number;
                      totalQuestions: number;
                    } | null;
                    sectionKey: string;
                    startedAt: number;
                    status: "in-progress" | "completed" | "expired";
                    totalQuestions: number;
                  };
                };
              };
              kind: "retained";
              page: {
                exam: {
                  description?: string;
                  examKey: string;
                  groupAxis: "grade" | "institution" | "year";
                  publicPath: string;
                  title: string;
                };
                group: {
                  description?: string;
                  groupKey: string;
                  publicPath: string;
                  title: string;
                };
                section: {
                  description?: string;
                  languages: Array<string>;
                  publicPath?: string;
                  questionCount: number;
                  sectionKey: string;
                  timeLimitSeconds: number;
                  title: string;
                  visibility: "internal-entry" | "visible";
                };
                set: {
                  countryKey: string;
                  description?: string;
                  examKey: string;
                  level: "easy" | "medium" | "hard" | "cooked";
                  publicPath: string;
                  questionCount: number;
                  scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                  sectionCount: number;
                  setKey: string;
                  title: string;
                  trackKey: string;
                  visibleSectionCount: number;
                };
                track: {
                  description?: string;
                  groupKey: string;
                  publicPath: string;
                  title: string;
                  trackKey: string;
                };
              };
            }
        >;
        getSet: FunctionReference<
          "query",
          "public",
          {
            request:
              | {
                  countryKey: string;
                  examKey: string;
                  kind: "current";
                  locale: "en" | "id" | "de" | "ms";
                  setKey: string;
                  trackKey: string;
                }
              | {
                  attemptId: string;
                  kind: "retained";
                  locale: "en" | "id" | "de" | "ms";
                  publicPath: string;
                };
          },
          | null
          | {
              attemptId: Id<"tryoutAttempts">;
              kind: "redirect";
              publicPath: string;
            }
          | {
              attemptId: Id<"tryoutAttempts">;
              content: Array<{
                placementId: Id<"tryoutAttemptPlacements">;
                versions: Array<{
                  body: string;
                  hash: string;
                  language: string;
                }>;
              }>;
              initialState: {
                attempt: {
                  activeSectionExpiresAt: number | null;
                  activeSectionKey: string | null;
                  attemptId: Id<"tryoutAttempts">;
                  attemptNumber: number;
                  completedSectionKeys: Array<string>;
                  expiresAt: number;
                  resumeSectionKey: string | null;
                  resumeSectionPublicPath: string | null;
                  score: {
                    publishedScore: number;
                    rawScore: number;
                    scoreStatus: "provisional" | "official";
                    scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                    theta?: number;
                    thetaSE?: number;
                    totalCorrect: number;
                    totalQuestions: number;
                  } | null;
                  section: {
                    answeredCount: number;
                    completedAt: number | null;
                    endReason: "submitted" | "time-expired" | null;
                    expiresAt: number;
                    languages: Array<string>;
                    questionLanguage: string;
                    score: {
                      publishedScore: number;
                      rawScore: number;
                      scoreStatus: "provisional" | "official";
                      scoringStrategy:
                        "irt" | "raw" | "penalized" | "composite";
                      theta?: number;
                      thetaSE?: number;
                      totalCorrect: number;
                      totalQuestions: number;
                    } | null;
                    sectionKey: string;
                    startedAt: number;
                    status: "in-progress" | "completed" | "expired";
                    totalQuestions: number;
                  } | null;
                  sectionScores: Array<{
                    completedAt: number | null;
                    publishedScore: number;
                    scoreStatus: "provisional" | "official";
                    sectionKey: string;
                    startedAt: number;
                    totalCorrect: number;
                    totalQuestions: number;
                  }>;
                  startedAt: number;
                  startedSectionCount: number;
                  status: "in-progress" | "completed" | "expired";
                };
                runtime: null | {
                  attemptId: Id<"tryoutAttempts">;
                  expiresAt: number;
                  questions: Array<{
                    flagged: boolean;
                    placementId: Id<"tryoutAttemptPlacements">;
                    questionOrder: number;
                    response: {
                      answeredAt: number;
                      grade?:
                        | {
                            category: number;
                            ceiling: number;
                            parts?: Array<{
                              grade:
                                | {
                                    category: number;
                                    ceiling: number;
                                    status: "scored";
                                  }
                                | { ceiling: number; status: "pending" };
                              interaction: string;
                            }>;
                            status: "scored";
                          }
                        | {
                            ceiling: number;
                            parts?: Array<{
                              grade:
                                | {
                                    category: number;
                                    ceiling: number;
                                    status: "scored";
                                  }
                                | { ceiling: number; status: "pending" };
                              interaction: string;
                            }>;
                            status: "pending";
                          };
                      response:
                        | Array<string>
                        | { text: string }
                        | { pairs: Array<{ source: string; target: string }> }
                        | {
                            cells: Array<{ column: string; statement: string }>;
                          }
                        | {
                            parts: Array<{
                              interaction: string;
                              response:
                                | Array<string>
                                | { text: string }
                                | {
                                    pairs: Array<{
                                      source: string;
                                      target: string;
                                    }>;
                                  }
                                | {
                                    cells: Array<{
                                      column: string;
                                      statement: string;
                                    }>;
                                  };
                            }>;
                          };
                      updatedAt: number;
                    } | null;
                    version?: number;
                  }>;
                  section: {
                    answeredCount: number;
                    completedAt: number | null;
                    endReason: "submitted" | "time-expired" | null;
                    expiresAt: number;
                    languages: Array<string>;
                    questionLanguage: string;
                    score: {
                      publishedScore: number;
                      rawScore: number;
                      scoreStatus: "provisional" | "official";
                      scoringStrategy:
                        "irt" | "raw" | "penalized" | "composite";
                      theta?: number;
                      thetaSE?: number;
                      totalCorrect: number;
                      totalQuestions: number;
                    } | null;
                    sectionKey: string;
                    startedAt: number;
                    status: "in-progress" | "completed" | "expired";
                    totalQuestions: number;
                  };
                };
              };
              kind: "current";
              page: {
                entrySection: {
                  description?: string;
                  languages: Array<string>;
                  publicPath?: string;
                  questionCount: number;
                  sectionKey: string;
                  timeLimitSeconds: number;
                  title: string;
                  visibility: "internal-entry" | "visible";
                };
                exam: {
                  description?: string;
                  examKey: string;
                  groupAxis: "grade" | "institution" | "year";
                  publicPath: string;
                  title: string;
                };
                group: {
                  description?: string;
                  groupKey: string;
                  publicPath: string;
                  title: string;
                };
                sections: Array<{
                  description?: string;
                  languages: Array<string>;
                  publicPath?: string;
                  questionCount: number;
                  sectionKey: string;
                  timeLimitSeconds: number;
                  title: string;
                  visibility: "internal-entry" | "visible";
                }>;
                set: {
                  countryKey: string;
                  description?: string;
                  examKey: string;
                  level: "easy" | "medium" | "hard" | "cooked";
                  publicPath: string;
                  questionCount: number;
                  scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                  sectionCount: number;
                  setKey: string;
                  title: string;
                  trackKey: string;
                  visibleSectionCount: number;
                };
                track: {
                  description?: string;
                  groupKey: string;
                  publicPath: string;
                  title: string;
                  trackKey: string;
                };
              };
              restartTarget: {
                entrySection: {
                  description?: string;
                  languages: Array<string>;
                  publicPath?: string;
                  questionCount: number;
                  sectionKey: string;
                  timeLimitSeconds: number;
                  title: string;
                  visibility: "internal-entry" | "visible";
                };
                setPublicPath: string;
              } | null;
            }
          | {
              attemptId: Id<"tryoutAttempts">;
              content: Array<{
                placementId: Id<"tryoutAttemptPlacements">;
                versions: Array<{
                  body: string;
                  hash: string;
                  language: string;
                }>;
              }>;
              initialState: {
                attempt: {
                  activeSectionExpiresAt: number | null;
                  activeSectionKey: string | null;
                  attemptId: Id<"tryoutAttempts">;
                  attemptNumber: number;
                  completedSectionKeys: Array<string>;
                  expiresAt: number;
                  resumeSectionKey: string | null;
                  resumeSectionPublicPath: string | null;
                  score: {
                    publishedScore: number;
                    rawScore: number;
                    scoreStatus: "provisional" | "official";
                    scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                    theta?: number;
                    thetaSE?: number;
                    totalCorrect: number;
                    totalQuestions: number;
                  } | null;
                  section: {
                    answeredCount: number;
                    completedAt: number | null;
                    endReason: "submitted" | "time-expired" | null;
                    expiresAt: number;
                    languages: Array<string>;
                    questionLanguage: string;
                    score: {
                      publishedScore: number;
                      rawScore: number;
                      scoreStatus: "provisional" | "official";
                      scoringStrategy:
                        "irt" | "raw" | "penalized" | "composite";
                      theta?: number;
                      thetaSE?: number;
                      totalCorrect: number;
                      totalQuestions: number;
                    } | null;
                    sectionKey: string;
                    startedAt: number;
                    status: "in-progress" | "completed" | "expired";
                    totalQuestions: number;
                  } | null;
                  sectionScores: Array<{
                    completedAt: number | null;
                    publishedScore: number;
                    scoreStatus: "provisional" | "official";
                    sectionKey: string;
                    startedAt: number;
                    totalCorrect: number;
                    totalQuestions: number;
                  }>;
                  startedAt: number;
                  startedSectionCount: number;
                  status: "in-progress" | "completed" | "expired";
                };
                runtime: null | {
                  attemptId: Id<"tryoutAttempts">;
                  expiresAt: number;
                  questions: Array<{
                    flagged: boolean;
                    placementId: Id<"tryoutAttemptPlacements">;
                    questionOrder: number;
                    response: {
                      answeredAt: number;
                      grade?:
                        | {
                            category: number;
                            ceiling: number;
                            parts?: Array<{
                              grade:
                                | {
                                    category: number;
                                    ceiling: number;
                                    status: "scored";
                                  }
                                | { ceiling: number; status: "pending" };
                              interaction: string;
                            }>;
                            status: "scored";
                          }
                        | {
                            ceiling: number;
                            parts?: Array<{
                              grade:
                                | {
                                    category: number;
                                    ceiling: number;
                                    status: "scored";
                                  }
                                | { ceiling: number; status: "pending" };
                              interaction: string;
                            }>;
                            status: "pending";
                          };
                      response:
                        | Array<string>
                        | { text: string }
                        | { pairs: Array<{ source: string; target: string }> }
                        | {
                            cells: Array<{ column: string; statement: string }>;
                          }
                        | {
                            parts: Array<{
                              interaction: string;
                              response:
                                | Array<string>
                                | { text: string }
                                | {
                                    pairs: Array<{
                                      source: string;
                                      target: string;
                                    }>;
                                  }
                                | {
                                    cells: Array<{
                                      column: string;
                                      statement: string;
                                    }>;
                                  };
                            }>;
                          };
                      updatedAt: number;
                    } | null;
                    version?: number;
                  }>;
                  section: {
                    answeredCount: number;
                    completedAt: number | null;
                    endReason: "submitted" | "time-expired" | null;
                    expiresAt: number;
                    languages: Array<string>;
                    questionLanguage: string;
                    score: {
                      publishedScore: number;
                      rawScore: number;
                      scoreStatus: "provisional" | "official";
                      scoringStrategy:
                        "irt" | "raw" | "penalized" | "composite";
                      theta?: number;
                      thetaSE?: number;
                      totalCorrect: number;
                      totalQuestions: number;
                    } | null;
                    sectionKey: string;
                    startedAt: number;
                    status: "in-progress" | "completed" | "expired";
                    totalQuestions: number;
                  };
                };
              };
              kind: "retained";
              page: {
                entrySection: {
                  description?: string;
                  languages: Array<string>;
                  publicPath?: string;
                  questionCount: number;
                  sectionKey: string;
                  timeLimitSeconds: number;
                  title: string;
                  visibility: "internal-entry" | "visible";
                };
                exam: {
                  description?: string;
                  examKey: string;
                  groupAxis: "grade" | "institution" | "year";
                  publicPath: string;
                  title: string;
                };
                group: {
                  description?: string;
                  groupKey: string;
                  publicPath: string;
                  title: string;
                };
                sections: Array<{
                  description?: string;
                  languages: Array<string>;
                  publicPath?: string;
                  questionCount: number;
                  sectionKey: string;
                  timeLimitSeconds: number;
                  title: string;
                  visibility: "internal-entry" | "visible";
                }>;
                set: {
                  countryKey: string;
                  description?: string;
                  examKey: string;
                  level: "easy" | "medium" | "hard" | "cooked";
                  publicPath: string;
                  questionCount: number;
                  scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                  sectionCount: number;
                  setKey: string;
                  title: string;
                  trackKey: string;
                  visibleSectionCount: number;
                };
                track: {
                  description?: string;
                  groupKey: string;
                  publicPath: string;
                  title: string;
                  trackKey: string;
                };
              };
              restartTarget: {
                entrySection: {
                  description?: string;
                  languages: Array<string>;
                  publicPath?: string;
                  questionCount: number;
                  sectionKey: string;
                  timeLimitSeconds: number;
                  title: string;
                  visibility: "internal-entry" | "visible";
                };
                setPublicPath: string;
              } | null;
            }
        >;
      };
      catalog: {
        getCountryPage: FunctionReference<
          "query",
          "public",
          { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
          null | {
            country: {
              countryCode: string;
              countryKey: string;
              description?: string;
              publicPath: string;
              title: string;
            };
            exams: Array<{
              description?: string;
              entryPath: string;
              examKey: string;
              groupAxis: "grade" | "institution" | "year";
              publicPath: string;
              title: string;
            }>;
            sourceRevision: string | null;
          }
        >;
        getExamPage: FunctionReference<
          "query",
          "public",
          { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
          null | {
            country: {
              countryCode: string;
              countryKey: string;
              description?: string;
              publicPath: string;
              title: string;
            };
            exam: {
              description?: string;
              examKey: string;
              groupAxis: "grade" | "institution" | "year";
              publicPath: string;
              title: string;
            };
            groups: Array<{
              description?: string;
              entryPath: string;
              groupKey: string;
              publicPath: string;
              title: string;
            }>;
          }
        >;
        getGroupPage: FunctionReference<
          "query",
          "public",
          { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
          null | {
            country: {
              countryCode: string;
              countryKey: string;
              description?: string;
              publicPath: string;
              title: string;
            };
            exam: {
              description?: string;
              examKey: string;
              groupAxis: "grade" | "institution" | "year";
              publicPath: string;
              title: string;
            };
            group: {
              description?: string;
              groupKey: string;
              publicPath: string;
              title: string;
            };
            groups: Array<{
              description?: string;
              entryPath: string;
              groupKey: string;
              publicPath: string;
              title: string;
            }>;
            tracks: Array<{
              description?: string;
              groupKey: string;
              publicPath: string;
              title: string;
              trackKey: string;
            }>;
          }
        >;
        getHubPage: FunctionReference<
          "query",
          "public",
          { appLocale: "en" | "id" | "de" | "ms" },
          {
            countries: Array<{
              countryCode: string;
              countryKey: string;
              description?: string;
              examCount: number;
              publicPath: string;
              title: string;
            }>;
            sourceRevision: string | null;
          }
        >;
        getLocalizedPath: FunctionReference<
          "query",
          "public",
          {
            currentAppLocale: "en" | "id" | "de" | "ms";
            publicPath: string;
            targetAppLocale: "en" | "id" | "de" | "ms";
          },
          string | null
        >;
        getMetadata: FunctionReference<
          "query",
          "public",
          {
            appLocale: "en" | "id" | "de" | "ms";
            kind: "country" | "exam" | "group" | "track" | "set" | "section";
            publicPath: string;
          },
          {
            route: null | {
              alternates: Array<{
                appLocale: "en" | "id" | "de" | "ms";
                publicPath: string;
              }>;
              description?: string;
              page: boolean;
              publicPath: string;
              socialImageIdentity: null | {
                countryKey: string;
                examKey: string;
              };
              title: string;
            };
          }
        >;
        getSectionPage: FunctionReference<
          "query",
          "public",
          { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
          null | {
            exam: {
              description?: string;
              examKey: string;
              groupAxis: "grade" | "institution" | "year";
              publicPath: string;
              title: string;
            };
            group: {
              description?: string;
              groupKey: string;
              publicPath: string;
              title: string;
            };
            section: {
              description?: string;
              languages: Array<string>;
              publicPath?: string;
              questionCount: number;
              sectionKey: string;
              timeLimitSeconds: number;
              title: string;
              visibility: "internal-entry" | "visible";
            };
            set: {
              countryKey: string;
              description?: string;
              examKey: string;
              level: "easy" | "medium" | "hard" | "cooked";
              publicPath: string;
              questionCount: number;
              scoringStrategy: "irt" | "raw" | "penalized" | "composite";
              sectionCount: number;
              setKey: string;
              title: string;
              trackKey: string;
              visibleSectionCount: number;
            };
            track: {
              description?: string;
              groupKey: string;
              publicPath: string;
              title: string;
              trackKey: string;
            };
          }
        >;
        getSetPage: FunctionReference<
          "query",
          "public",
          { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
          null | {
            entrySection: {
              description?: string;
              languages: Array<string>;
              publicPath?: string;
              questionCount: number;
              sectionKey: string;
              timeLimitSeconds: number;
              title: string;
              visibility: "internal-entry" | "visible";
            };
            exam: {
              description?: string;
              examKey: string;
              groupAxis: "grade" | "institution" | "year";
              publicPath: string;
              title: string;
            };
            group: {
              description?: string;
              groupKey: string;
              publicPath: string;
              title: string;
            };
            sections: Array<{
              description?: string;
              languages: Array<string>;
              publicPath?: string;
              questionCount: number;
              sectionKey: string;
              timeLimitSeconds: number;
              title: string;
              visibility: "internal-entry" | "visible";
            }>;
            set: {
              countryKey: string;
              description?: string;
              examKey: string;
              level: "easy" | "medium" | "hard" | "cooked";
              publicPath: string;
              questionCount: number;
              scoringStrategy: "irt" | "raw" | "penalized" | "composite";
              sectionCount: number;
              setKey: string;
              title: string;
              trackKey: string;
              visibleSectionCount: number;
            };
            track: {
              description?: string;
              groupKey: string;
              publicPath: string;
              title: string;
              trackKey: string;
            };
          }
        >;
        getTrackPage: FunctionReference<
          "query",
          "public",
          { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
          null | {
            country: {
              countryCode: string;
              countryKey: string;
              description?: string;
              publicPath: string;
              title: string;
            };
            exam: {
              description?: string;
              examKey: string;
              groupAxis: "grade" | "institution" | "year";
              publicPath: string;
              title: string;
            };
            group: {
              description?: string;
              groupKey: string;
              publicPath: string;
              title: string;
            };
            groups: Array<{
              description?: string;
              entryPath: string;
              groupKey: string;
              publicPath: string;
              title: string;
            }>;
            track: {
              description?: string;
              groupKey: string;
              publicPath: string;
              title: string;
              trackKey: string;
            };
          }
        >;
      };
      history: {
        bySet: FunctionReference<
          "query",
          "public",
          {
            countryKey: string;
            examKey: string;
            locale: "en" | "id" | "de" | "ms";
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            setKey: string;
            trackKey: string;
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              attemptId: Id<"tryoutAttempts">;
              attemptNumber: number;
              completedAt: number | null;
              score: {
                publishedScore: number;
                rawScore: number;
                scoreStatus: "provisional" | "official";
                scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                theta?: number;
                thetaSE?: number;
                totalCorrect: number;
                totalQuestions: number;
              } | null;
              startedAt: number;
              status: "in-progress" | "completed" | "expired";
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            splitCursor?: string | null;
          }
        >;
        recent: FunctionReference<
          "query",
          "public",
          { locale: "en" | "id" | "de" | "ms" },
          Array<{
            answered: number;
            attemptId: Id<"tryoutAttempts">;
            correct: number;
            countryCode: string;
            examKey: string;
            expiresAt: number;
            locale: "en" | "id" | "de" | "ms";
            part: { key: string; title: string } | null;
            publicPath: string;
            questions: number;
            score: number | null;
            startedAt: number;
            status: "in-progress" | "completed" | "expired";
            title: string;
            track: string;
          }>
        >;
      };
      ranks: {
        bySet: FunctionReference<
          "query",
          "public",
          {
            attemptId?: string;
            countryKey: string;
            examKey: string;
            locale: "en" | "id" | "de" | "ms";
            setKey: string;
            trackKey: string;
          },
          {
            count: number;
            leaders: Array<{
              id: Id<"tryoutSetBests">;
              mascot: string;
              name: string;
              own: boolean;
              place: number;
              score: number;
              username: string | null;
            }>;
            own: {
              id: Id<"tryoutSetBests">;
              mascot: string;
              name: string;
              own: boolean;
              place: number;
              score: number;
              username: string | null;
            } | null;
            standing: number | null;
          }
        >;
      };
      runtime: {
        getSectionAttemptState: FunctionReference<
          "query",
          "public",
          {
            attemptId: Id<"tryoutAttempts">;
            locale: "en" | "id" | "de" | "ms";
            sectionKey: string;
          },
          null | {
            attempt: {
              activeSectionExpiresAt: number | null;
              activeSectionKey: string | null;
              attemptId: Id<"tryoutAttempts">;
              attemptNumber: number;
              completedSectionKeys: Array<string>;
              expiresAt: number;
              resumeSectionKey: string | null;
              resumeSectionPublicPath: string | null;
              score: {
                publishedScore: number;
                rawScore: number;
                scoreStatus: "provisional" | "official";
                scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                theta?: number;
                thetaSE?: number;
                totalCorrect: number;
                totalQuestions: number;
              } | null;
              section: {
                answeredCount: number;
                completedAt: number | null;
                endReason: "submitted" | "time-expired" | null;
                expiresAt: number;
                languages: Array<string>;
                questionLanguage: string;
                score: {
                  publishedScore: number;
                  rawScore: number;
                  scoreStatus: "provisional" | "official";
                  scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                  theta?: number;
                  thetaSE?: number;
                  totalCorrect: number;
                  totalQuestions: number;
                } | null;
                sectionKey: string;
                startedAt: number;
                status: "in-progress" | "completed" | "expired";
                totalQuestions: number;
              } | null;
              sectionScores: Array<{
                completedAt: number | null;
                publishedScore: number;
                scoreStatus: "provisional" | "official";
                sectionKey: string;
                startedAt: number;
                totalCorrect: number;
                totalQuestions: number;
              }>;
              startedAt: number;
              startedSectionCount: number;
              status: "in-progress" | "completed" | "expired";
            };
            runtime: null | {
              attemptId: Id<"tryoutAttempts">;
              expiresAt: number;
              questions: Array<{
                flagged: boolean;
                placementId: Id<"tryoutAttemptPlacements">;
                questionOrder: number;
                response: {
                  answeredAt: number;
                  grade?:
                    | {
                        category: number;
                        ceiling: number;
                        parts?: Array<{
                          grade:
                            | {
                                category: number;
                                ceiling: number;
                                status: "scored";
                              }
                            | { ceiling: number; status: "pending" };
                          interaction: string;
                        }>;
                        status: "scored";
                      }
                    | {
                        ceiling: number;
                        parts?: Array<{
                          grade:
                            | {
                                category: number;
                                ceiling: number;
                                status: "scored";
                              }
                            | { ceiling: number; status: "pending" };
                          interaction: string;
                        }>;
                        status: "pending";
                      };
                  response:
                    | Array<string>
                    | { text: string }
                    | { pairs: Array<{ source: string; target: string }> }
                    | { cells: Array<{ column: string; statement: string }> }
                    | {
                        parts: Array<{
                          interaction: string;
                          response:
                            | Array<string>
                            | { text: string }
                            | {
                                pairs: Array<{
                                  source: string;
                                  target: string;
                                }>;
                              }
                            | {
                                cells: Array<{
                                  column: string;
                                  statement: string;
                                }>;
                              };
                        }>;
                      };
                  updatedAt: number;
                } | null;
                version?: number;
              }>;
              section: {
                answeredCount: number;
                completedAt: number | null;
                endReason: "submitted" | "time-expired" | null;
                expiresAt: number;
                languages: Array<string>;
                questionLanguage: string;
                score: {
                  publishedScore: number;
                  rawScore: number;
                  scoreStatus: "provisional" | "official";
                  scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                  theta?: number;
                  thetaSE?: number;
                  totalCorrect: number;
                  totalQuestions: number;
                } | null;
                sectionKey: string;
                startedAt: number;
                status: "in-progress" | "completed" | "expired";
                totalQuestions: number;
              };
            };
          }
        >;
        getSetAttemptState: FunctionReference<
          "query",
          "public",
          {
            attemptId: Id<"tryoutAttempts">;
            locale: "en" | "id" | "de" | "ms";
          },
          null | {
            attempt: {
              activeSectionExpiresAt: number | null;
              activeSectionKey: string | null;
              attemptId: Id<"tryoutAttempts">;
              attemptNumber: number;
              completedSectionKeys: Array<string>;
              expiresAt: number;
              resumeSectionKey: string | null;
              resumeSectionPublicPath: string | null;
              score: {
                publishedScore: number;
                rawScore: number;
                scoreStatus: "provisional" | "official";
                scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                theta?: number;
                thetaSE?: number;
                totalCorrect: number;
                totalQuestions: number;
              } | null;
              section: {
                answeredCount: number;
                completedAt: number | null;
                endReason: "submitted" | "time-expired" | null;
                expiresAt: number;
                languages: Array<string>;
                questionLanguage: string;
                score: {
                  publishedScore: number;
                  rawScore: number;
                  scoreStatus: "provisional" | "official";
                  scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                  theta?: number;
                  thetaSE?: number;
                  totalCorrect: number;
                  totalQuestions: number;
                } | null;
                sectionKey: string;
                startedAt: number;
                status: "in-progress" | "completed" | "expired";
                totalQuestions: number;
              } | null;
              sectionScores: Array<{
                completedAt: number | null;
                publishedScore: number;
                scoreStatus: "provisional" | "official";
                sectionKey: string;
                startedAt: number;
                totalCorrect: number;
                totalQuestions: number;
              }>;
              startedAt: number;
              startedSectionCount: number;
              status: "in-progress" | "completed" | "expired";
            };
            runtime: null | {
              attemptId: Id<"tryoutAttempts">;
              expiresAt: number;
              questions: Array<{
                flagged: boolean;
                placementId: Id<"tryoutAttemptPlacements">;
                questionOrder: number;
                response: {
                  answeredAt: number;
                  grade?:
                    | {
                        category: number;
                        ceiling: number;
                        parts?: Array<{
                          grade:
                            | {
                                category: number;
                                ceiling: number;
                                status: "scored";
                              }
                            | { ceiling: number; status: "pending" };
                          interaction: string;
                        }>;
                        status: "scored";
                      }
                    | {
                        ceiling: number;
                        parts?: Array<{
                          grade:
                            | {
                                category: number;
                                ceiling: number;
                                status: "scored";
                              }
                            | { ceiling: number; status: "pending" };
                          interaction: string;
                        }>;
                        status: "pending";
                      };
                  response:
                    | Array<string>
                    | { text: string }
                    | { pairs: Array<{ source: string; target: string }> }
                    | { cells: Array<{ column: string; statement: string }> }
                    | {
                        parts: Array<{
                          interaction: string;
                          response:
                            | Array<string>
                            | { text: string }
                            | {
                                pairs: Array<{
                                  source: string;
                                  target: string;
                                }>;
                              }
                            | {
                                cells: Array<{
                                  column: string;
                                  statement: string;
                                }>;
                              };
                        }>;
                      };
                  updatedAt: number;
                } | null;
                version?: number;
              }>;
              section: {
                answeredCount: number;
                completedAt: number | null;
                endReason: "submitted" | "time-expired" | null;
                expiresAt: number;
                languages: Array<string>;
                questionLanguage: string;
                score: {
                  publishedScore: number;
                  rawScore: number;
                  scoreStatus: "provisional" | "official";
                  scoringStrategy: "irt" | "raw" | "penalized" | "composite";
                  theta?: number;
                  thetaSE?: number;
                  totalCorrect: number;
                  totalQuestions: number;
                } | null;
                sectionKey: string;
                startedAt: number;
                status: "in-progress" | "completed" | "expired";
                totalQuestions: number;
              };
            };
          }
        >;
        getWorkingLanguage: FunctionReference<
          "query",
          "public",
          { countryKey: string; examKey: string },
          string | null
        >;
      };
      sets: {
        list: FunctionReference<
          "query",
          "public",
          {
            countryKey: string;
            examKey: string;
            filter:
              "all" | "not-started" | "in-progress" | "completed" | "expired";
            level: "all" | "easy" | "medium" | "hard" | "cooked";
            locale: "en" | "id" | "de" | "ms";
            paginationOpts: {
              cursor: string | null;
              endCursor?: string | null;
              id?: number;
              maximumBytesRead?: number;
              maximumRowsRead?: number;
              numItems: number;
            };
            sort: {
              direction: "asc" | "desc";
              field:
                | "order"
                | "level"
                | "publishedScore"
                | "questionCount"
                | "durationSeconds"
                | "title";
            };
            trackKey: string;
          },
          {
            continueCursor: string;
            isDone: boolean;
            page: Array<{
              attemptStatus: null | "in-progress" | "completed" | "expired";
              countryKey: string;
              description?: string;
              durationSeconds: number;
              entrySection: {
                description?: string;
                languages: Array<string>;
                publicPath?: string;
                questionCount: number;
                sectionKey: string;
                timeLimitSeconds: number;
                title: string;
                visibility: "internal-entry" | "visible";
              };
              examKey: string;
              level: "easy" | "medium" | "hard" | "cooked";
              publicPath: string;
              publishedScore: number | null;
              questionCount: number;
              runningAttempt: null | {
                attemptId: Id<"tryoutAttempts">;
                publicPath: string;
              };
              scoringStrategy: "irt" | "raw" | "penalized" | "composite";
              sectionCount: number;
              sections: Array<{
                description?: string;
                languages: Array<string>;
                publicPath?: string;
                questionCount: number;
                sectionKey: string;
                timeLimitSeconds: number;
                title: string;
                visibility: "internal-entry" | "visible";
              }>;
              setKey: string;
              title: string;
              trackKey: string;
              visibleSectionCount: number;
            }>;
            pageStatus?: "SplitRecommended" | "SplitRequired" | null;
            snapshotId: string;
            splitCursor?: string | null;
            viewerId: string | null;
          }
        >;
      };
    };
  };
  users: {
    mutations: {
      setMascot: FunctionReference<
        "mutation",
        "public",
        { mascot: string },
        { mascot: string }
      >;
      setPicture: FunctionReference<
        "mutation",
        "public",
        { picture: "animal" | "photo" },
        null
      >;
      updateBio: FunctionReference<"mutation", "public", { bio: string }, null>;
      updateUsername: FunctionReference<
        "mutation",
        "public",
        { username: string },
        null
      >;
      updateUserName: FunctionReference<
        "mutation",
        "public",
        { name: string },
        null
      >;
      updateUserRole: FunctionReference<
        "mutation",
        "public",
        { role: "teacher" | "student" | "parent" },
        null
      >;
    };
    queries: {
      checkUsername: FunctionReference<
        "query",
        "public",
        { username: string },
        | "available"
        | "characters"
        | "letterFirst"
        | "tooShort"
        | "notAllowed"
        | "taken"
      >;
      getProfileByUsername: FunctionReference<
        "query",
        "public",
        { username: string },
        {
          _id: Id<"users">;
          bio?: string;
          image?: string;
          mascot: string;
          name: string;
          shareable: boolean;
          username: string;
        } | null
      >;
    };
  };
};

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: {
  acceptance: {
    accounts: {
      create: FunctionReference<
        "mutation",
        "internal",
        { email: string; name: string },
        { password: string; userId: Id<"users"> }
      >;
      profile: FunctionReference<
        "mutation",
        "internal",
        { image?: string; name?: string; userId: Id<"users"> },
        null
      >;
    };
  };
  analytics: {
    capture: {
      deliverProductEvent: FunctionReference<
        "action",
        "internal",
        { event: string; properties?: string; timestamp?: number },
        null
      >;
    };
    erasure: {
      action: {
        eraseUserAnalytics: FunctionReference<
          "action",
          "internal",
          { userId: Id<"users"> },
          null
        >;
      };
    };
  };
  auth: {
    account: {
      createGoogle: FunctionReference<
        "mutation",
        "internal",
        {
          method: {
            name: "google";
            profile: {
              email?: string;
              emailVerified: boolean;
              hostedDomain?: string;
              id: string;
              name?: string;
              picture?: string;
            };
          };
        },
        Id<"users">
      >;
      createSchool: FunctionReference<
        "mutation",
        "internal",
        { method: { name: "usernamePassword"; profile: {} } },
        Id<"users">
      >;
      signInGoogle: FunctionReference<
        "mutation",
        "internal",
        {
          method: {
            name: "google";
            profile: {
              email?: string;
              emailVerified: boolean;
              hostedDomain?: string;
              id: string;
              name?: string;
              picture?: string;
            };
          };
          userId: Id<"users">;
        },
        null
      >;
    };
    caller: {
      read: FunctionReference<
        "query",
        "internal",
        {},
        {
          appUser: {
            _creationTime: number;
            _id: Id<"users">;
            bio?: string;
            credits: number;
            creditsResetAt: number;
            deletedAt?: number;
            deletionCleanupStartedAt?: number;
            email: string;
            image?: string;
            mascot: string;
            name: string;
            picture?: "animal" | "photo";
            plan: "free" | "pro";
            planCreditGrantId?: Id<"creditTransactions">;
            role?: "teacher" | "student" | "parent" | "administrator";
            username?: string;
          } | null;
          userId: Id<"users"> | null;
        }
      >;
    };
    cleanup: {
      cleanupDeletedUser: FunctionReference<
        "mutation",
        "internal",
        { userId: Id<"users"> },
        boolean
      >;
      drainDeletedUserData: FunctionReference<
        "action",
        "internal",
        { userId: Id<"users"> },
        null
      >;
    };
    deletion: {
      cleanup: {
        cleanupDeletedUserAnalytics: FunctionReference<
          "mutation",
          "internal",
          {
            args?: { userId: Id<"users"> };
            context?: any;
            docs?: "To call a workflow directly, nest its arguments: { args: { ...yourWorkflowArgs } }";
            generationNumber?: number;
            onComplete?: string;
            startAsync?: boolean;
            workflowId?: string;
          },
          | string
          | {
              kind: "complete";
              runResult:
                | { kind: "success"; returnValue: null }
                | { error: string; errorData?: any; kind: "failed" }
                | { kind: "canceled" };
            }
        >;
        cleanupDeletedUserBilling: FunctionReference<
          "mutation",
          "internal",
          {
            args?: { userId: Id<"users"> };
            context?: any;
            docs?: "To call a workflow directly, nest its arguments: { args: { ...yourWorkflowArgs } }";
            generationNumber?: number;
            onComplete?: string;
            startAsync?: boolean;
            workflowId?: string;
          },
          | string
          | {
              kind: "complete";
              runResult:
                | { kind: "success"; returnValue: null }
                | { error: string; errorData?: any; kind: "failed" }
                | { kind: "canceled" };
            }
        >;
        cleanupDeletedUserData: FunctionReference<
          "mutation",
          "internal",
          {
            args?: { userId: Id<"users"> };
            context?: any;
            docs?: "To call a workflow directly, nest its arguments: { args: { ...yourWorkflowArgs } }";
            generationNumber?: number;
            onComplete?: string;
            startAsync?: boolean;
            workflowId?: string;
          },
          | string
          | {
              kind: "complete";
              runResult:
                | { kind: "success"; returnValue: null }
                | { error: string; errorData?: any; kind: "failed" }
                | { kind: "canceled" };
            }
        >;
      };
      workflow: {
        finalize: FunctionReference<
          "mutation",
          "internal",
          { userId: Id<"users"> },
          null
        >;
        launch: FunctionReference<
          "mutation",
          "internal",
          { userId: Id<"users"> },
          null
        >;
      };
    };
    grant: {
      sweep: FunctionReference<"mutation", "internal", {}, null>;
    };
  };
  billing: {
    accounts: {
      linkPolarCustomer: FunctionReference<
        "mutation",
        "internal",
        { country: string; externalId: string; providerCustomerId: string },
        "linked" | "noUser" | "unavailable" | "conflict"
      >;
    };
    checkout: {
      admitCheckout: FunctionReference<
        "mutation",
        "internal",
        {
          event:
            | {
                name: "content viewed";
                properties: {
                  alignment_id: string;
                  concept_id: string;
                  content_id: string;
                  content_type: "article" | "material" | "question";
                  context_key: string;
                  is_new_view: boolean;
                  learning_object_id: string;
                  lens_id: string;
                  locale: "en" | "id" | "de" | "ms";
                  route: string;
                };
              }
            | {
                name: "tryout attempt started";
                properties: {
                  access_source: "free" | "subscription";
                  attempt_number: number;
                  country_key: string;
                  exam_key: string;
                  locale: "en" | "id" | "de" | "ms";
                  question_language?: string;
                  score_status: "provisional" | "official";
                  set_key: string;
                  track_key: string;
                };
              }
            | {
                name: "tryout question language changed";
                properties: {
                  country_key: string;
                  exam_key: string;
                  from: string;
                  section_key: string;
                  to: string;
                };
              }
            | {
                name: "tryout question looked at in other language";
                properties: {
                  country_key: string;
                  exam_key: string;
                  from: string;
                  item_family: string;
                  to: string;
                };
              }
            | {
                name: "tryout attempt completed";
                properties: {
                  attempt_number: number;
                  country_key: string;
                  exam_key: string;
                  locale: "en" | "id" | "de" | "ms";
                  score_status: "provisional" | "official";
                  set_key: string;
                  total_questions: number;
                  track_key: string;
                };
              }
            | {
                name: "tryout reminder sent";
                properties: {
                  channel: "email" | "inbox";
                  exam_key: string;
                  hours_left: number;
                  set_key: string;
                  variant?: "a" | "b";
                };
              }
            | {
                name: "tryout paywall viewed";
                properties: { source: "review" };
              }
            | { name: "chat message sent"; properties: { chat_type: "study" } }
            | {
                name: "chat response completed";
                properties: {
                  chat_type: "study";
                  credits?: number;
                  input_tokens?: number;
                  output_tokens?: number;
                  total_tokens?: number;
                };
              }
            | {
                name: "chat response failed";
                properties: {
                  chat_type: "study";
                  error_code:
                    | "provider-busy"
                    | "provider-unavailable"
                    | "service-configuration"
                    | "request-rejected"
                    | "input-too-large"
                    | "response-timeout"
                    | "content-blocked"
                    | "response-limit"
                    | "interrupted"
                    | "unknown";
                };
              }
            | {
                name: "checkout started";
                properties: {
                  checkout_locale: "de" | "en" | "en" | "id";
                  customer_ip_available: boolean;
                  locale: "en" | "id" | "de" | "ms";
                  product_count: number;
                  product_id: string;
                  rail: "polar" | "xendit";
                };
              }
            | {
                name: "subscription started";
                properties: { product_id: string; status: string };
              }
            | {
                name: "subscription canceled";
                properties: { product_id: string; status: string };
              }
            | {
                name: "plan changed";
                properties: {
                  new_plan: "free" | "pro";
                  previous_plan: "free" | "pro";
                };
              };
          requiresPro: boolean;
          timestamp?: number;
          userId: Id<"users">;
        },
        { kind: "admitted" } | { kind: "unavailable" }
      >;
      mayAdoptCustomer: FunctionReference<
        "query",
        "internal",
        { externalId: string | null; userId: Id<"users"> },
        boolean
      >;
      openAccount: FunctionReference<
        "mutation",
        "internal",
        { userId: Id<"users"> },
        | {
            accountId: Id<"billingAccounts">;
            email: string;
            kind: "open";
            name: string;
            providerCustomerId: string | null;
          }
        | { kind: "unavailable" }
      >;
      proHolding: FunctionReference<
        "query",
        "internal",
        { userId: Id<"users"> },
        "none" | "pass" | "plan"
      >;
      recordCustomer: FunctionReference<
        "mutation",
        "internal",
        { accountId: Id<"billingAccounts">; providerCustomerId: string },
        null
      >;
    };
    contracts: {
      issueContractInvoice: FunctionReference<
        "mutation",
        "internal",
        {
          buyerTaxId: string | null;
          description: string;
          periodEnd: number;
          periodStart: number;
          seats: number;
          tenantSlug: string;
          unitAmount: number;
        },
        { invoiceId: Id<"billingInvoices">; number: string; total: number }
      >;
      recordInvoiceTransfer: FunctionReference<
        "mutation",
        "internal",
        { number: string; paidAt: number; reference: string },
        "applied" | "duplicate"
      >;
      recordSchoolContract: FunctionReference<
        "mutation",
        "internal",
        {
          contractId: string;
          seats: number;
          tenantSlug: string;
          validFrom: number;
          validTo: number;
        },
        { accountId: Id<"billingAccounts">; grantId: Id<"billingGrants"> }
      >;
      recordSchoolPilot: FunctionReference<
        "mutation",
        "internal",
        {
          seats: number;
          tenantSlug: string;
          validFrom: number;
          validTo: number;
        },
        { accountId: Id<"billingAccounts">; grantId: Id<"billingGrants"> }
      >;
    };
    deletion: {
      cleanupDeletedUserBilling: FunctionReference<
        "action",
        "internal",
        { userId: Id<"users"> },
        null
      >;
      deleteRows: FunctionReference<
        "mutation",
        "internal",
        {
          subscriptionIds: Array<Id<"billingSubscriptions">>;
          userId: Id<"users">;
        },
        boolean
      >;
      readAccounts: FunctionReference<
        "query",
        "internal",
        { userId: Id<"users"> },
        Array<{
          accountId: Id<"billingAccounts">;
          providerCustomerId: string | null;
          rail: "polar" | "xendit";
        }>
      >;
      readSubscriptions: FunctionReference<
        "query",
        "internal",
        { userId: Id<"users"> },
        Array<{
          subscriptionId: Id<"billingSubscriptions">;
          xenditPlanId: string | null;
        }>
      >;
    };
    draw: {
      invoice: FunctionReference<
        "action",
        "internal",
        {
          buyer: { email: string | null; name: string };
          dueOn: string | null;
          issuedOn: string;
          lines: Array<{ amount: string; description: string }>;
          locale: "en" | "id" | "de" | "ms";
          number: string;
          paidWith: string | null;
          status: "open" | "paid" | "void";
          total: string;
        },
        string
      >;
    };
    events: {
      apply: FunctionReference<
        "mutation",
        "internal",
        { eventId: Id<"billingEvents"> },
        { kind: "processed" } | { customerId: string; kind: "unknownCustomer" }
      >;
      cleanup: FunctionReference<"mutation", "internal", {}, number>;
      listUnprocessed: FunctionReference<
        "query",
        "internal",
        { limit: number; receivedBefore: number; receivedFrom: number },
        Array<{
          eventId: Id<"billingEvents">;
          key: string;
          receivedAt: number;
          type: string;
        }>
      >;
      process: FunctionReference<
        "action",
        "internal",
        { eventId: Id<"billingEvents"> },
        null
      >;
      record: FunctionReference<
        "mutation",
        "internal",
        {
          key: string;
          payload: string;
          providerTime: number;
          rail: "polar" | "xendit";
          type: string;
        },
        { eventId: Id<"billingEvents">; kind: "accepted" | "duplicate" }
      >;
      sweep: FunctionReference<"action", "internal", {}, number>;
    };
    grants: {
      project: FunctionReference<
        "mutation",
        "internal",
        { userId: Id<"users"> },
        null
      >;
      projectSchool: FunctionReference<
        "mutation",
        "internal",
        { cursor: string | null; tenantId: Id<"tenants"> },
        null
      >;
    };
    receipts: {
      read: FunctionReference<
        "query",
        "internal",
        {
          locale: "en" | "id" | "de" | "ms";
          paymentId: Id<"billingPayments">;
          userId: Id<"users">;
        },
        {
          buyer: { email: string | null; name: string };
          dueOn: string | null;
          issuedOn: string;
          lines: Array<{ amount: string; description: string }>;
          locale: "en" | "id" | "de" | "ms";
          number: string;
          paidWith: string | null;
          status: "open" | "paid" | "void";
          total: string;
        } | null
      >;
    };
    reconcile: {
      applySubscription: FunctionReference<
        "mutation",
        "internal",
        { subscription: string },
        | "applied"
        | "invalid"
        | "stale"
        | "unsupported"
        | { customerId: string; kind: "unknownCustomer" }
      >;
      run: FunctionReference<"action", "internal", { page: number }, null>;
    };
    reminder: {
      delivery: {
        deliver: FunctionReference<
          "action",
          "internal",
          { grantId: Id<"billingGrants">; locale: "en" | "id" | "de" | "ms" },
          null
        >;
      };
      internal: {
        enqueue: FunctionReference<
          "mutation",
          "internal",
          {
            grantId: Id<"billingGrants">;
            html: string;
            subject: string;
            text: string;
          },
          null
        >;
        readInput: FunctionReference<
          "query",
          "internal",
          { grantId: Id<"billingGrants">; locale: "en" | "id" | "de" | "ms" },
          {
            endsAt: number;
            extendUrl: string;
            locale: "en" | "id" | "de" | "ms";
            privacyPolicyUrl: string;
            termsOfServiceUrl: string;
            unsubscribeUrl: string;
          } | null
        >;
      };
    };
    topup: {
      refundWithoutPro: FunctionReference<
        "action",
        "internal",
        {
          currency: "EUR" | "IDR" | "MYR" | "USD";
          orderId: string;
          rail: "polar" | "xendit";
          refundableAmount: number;
        },
        null
      >;
    };
    xendit: {
      cancel: {
        deactivate: FunctionReference<
          "action",
          "internal",
          { planId: string },
          null
        >;
      };
      checkout: {
        admit: FunctionReference<
          "mutation",
          "internal",
          {
            accountId: Id<"billingAccounts">;
            event:
              | {
                  name: "content viewed";
                  properties: {
                    alignment_id: string;
                    concept_id: string;
                    content_id: string;
                    content_type: "article" | "material" | "question";
                    context_key: string;
                    is_new_view: boolean;
                    learning_object_id: string;
                    lens_id: string;
                    locale: "en" | "id" | "de" | "ms";
                    route: string;
                  };
                }
              | {
                  name: "tryout attempt started";
                  properties: {
                    access_source: "free" | "subscription";
                    attempt_number: number;
                    country_key: string;
                    exam_key: string;
                    locale: "en" | "id" | "de" | "ms";
                    question_language?: string;
                    score_status: "provisional" | "official";
                    set_key: string;
                    track_key: string;
                  };
                }
              | {
                  name: "tryout question language changed";
                  properties: {
                    country_key: string;
                    exam_key: string;
                    from: string;
                    section_key: string;
                    to: string;
                  };
                }
              | {
                  name: "tryout question looked at in other language";
                  properties: {
                    country_key: string;
                    exam_key: string;
                    from: string;
                    item_family: string;
                    to: string;
                  };
                }
              | {
                  name: "tryout attempt completed";
                  properties: {
                    attempt_number: number;
                    country_key: string;
                    exam_key: string;
                    locale: "en" | "id" | "de" | "ms";
                    score_status: "provisional" | "official";
                    set_key: string;
                    total_questions: number;
                    track_key: string;
                  };
                }
              | {
                  name: "tryout reminder sent";
                  properties: {
                    channel: "email" | "inbox";
                    exam_key: string;
                    hours_left: number;
                    set_key: string;
                    variant?: "a" | "b";
                  };
                }
              | {
                  name: "tryout paywall viewed";
                  properties: { source: "review" };
                }
              | {
                  name: "chat message sent";
                  properties: { chat_type: "study" };
                }
              | {
                  name: "chat response completed";
                  properties: {
                    chat_type: "study";
                    credits?: number;
                    input_tokens?: number;
                    output_tokens?: number;
                    total_tokens?: number;
                  };
                }
              | {
                  name: "chat response failed";
                  properties: {
                    chat_type: "study";
                    error_code:
                      | "provider-busy"
                      | "provider-unavailable"
                      | "service-configuration"
                      | "request-rejected"
                      | "input-too-large"
                      | "response-timeout"
                      | "content-blocked"
                      | "response-limit"
                      | "interrupted"
                      | "unknown";
                  };
                }
              | {
                  name: "checkout started";
                  properties: {
                    checkout_locale: "de" | "en" | "en" | "id";
                    customer_ip_available: boolean;
                    locale: "en" | "id" | "de" | "ms";
                    product_count: number;
                    product_id: string;
                    rail: "polar" | "xendit";
                  };
                }
              | {
                  name: "subscription started";
                  properties: { product_id: string; status: string };
                }
              | {
                  name: "subscription canceled";
                  properties: { product_id: string; status: string };
                }
              | {
                  name: "plan changed";
                  properties: {
                    new_plan: "free" | "pro";
                    previous_plan: "free" | "pro";
                  };
                };
            locale: "en" | "id" | "de" | "ms";
            offer:
              | "pro.monthly"
              | "pro.pass.1"
              | "pro.pass.3"
              | "pro.pass.12"
              | "pro.topup";
            session: { expiresAt: number; sessionId: string; url: string };
            userId: Id<"users">;
          },
          null
        >;
        prepare: FunctionReference<
          "mutation",
          "internal",
          {
            offer:
              | "pro.monthly"
              | "pro.pass.1"
              | "pro.pass.3"
              | "pro.pass.12"
              | "pro.topup";
            userId: Id<"users">;
          },
          {
            accountId: Id<"billingAccounts">;
            email: string;
            name: string;
            openUrl: string | null;
            providerCustomerId: string | null;
          }
        >;
      };
      invoice: {
        open: FunctionReference<
          "action",
          "internal",
          { invoiceId: Id<"billingInvoices"> },
          null
        >;
        payable: FunctionReference<
          "query",
          "internal",
          { invoiceId: Id<"billingInvoices"> },
          {
            accountId: Id<"billingAccounts">;
            dueAt: number;
            number: string;
            total: number;
          } | null
        >;
        record: FunctionReference<
          "mutation",
          "internal",
          {
            accountId: Id<"billingAccounts">;
            expiresAt: number;
            invoiceId: Id<"billingInvoices">;
            sessionId: string;
            url: string;
          },
          null
        >;
      };
      renewal: {
        open: FunctionReference<
          "action",
          "internal",
          {
            locale: "en" | "id" | "de" | "ms";
            subscriptionId: Id<"billingSubscriptions">;
          },
          null
        >;
        read: FunctionReference<
          "query",
          "internal",
          { subscriptionId: Id<"billingSubscriptions"> },
          {
            amount: number;
            anchor: number;
            customerId: string;
            months: number;
            offer: "pro.monthly" | "pro.pass.1" | "pro.pass.3" | "pro.pass.12";
            tokenId: string;
          } | null
        >;
        record: FunctionReference<
          "mutation",
          "internal",
          { planId: string; subscriptionId: Id<"billingSubscriptions"> },
          null
        >;
      };
    };
  };
  bucket: {
    discard: FunctionReference<
      "mutation",
      "internal",
      { fileId: Id<"bucketFiles"> },
      null
    >;
    file: FunctionReference<
      "query",
      "internal",
      { fileId: Id<"bucketFiles"> },
      {
        byteSize: number;
        contentType: string;
        objectKey: string;
        tenantId: Id<"tenants"> | null;
      } | null
    >;
    markStored: FunctionReference<
      "mutation",
      "internal",
      { fileId: Id<"bucketFiles"> },
      null
    >;
    removeObjects: FunctionReference<
      "action",
      "internal",
      { keys: Array<string> },
      null
    >;
    reserveStored: FunctionReference<
      "mutation",
      "internal",
      { byteSize: number; contentType: string; tenantId: Id<"tenants"> | null },
      { fileId: Id<"bucketFiles">; objectKey: string }
    >;
    sweep: FunctionReference<"mutation", "internal", {}, null>;
  };
  classroom: {
    forum: {
      channels: {
        sweep: FunctionReference<
          "mutation",
          "internal",
          { channelId: Id<"classroomChannels"> },
          null
        >;
      };
      files: {
        commit: FunctionReference<
          "mutation",
          "internal",
          {
            authorId: Id<"tenantPeople">;
            byteSize: number;
            classId: Id<"classes">;
            contentType: string;
            fileId: Id<"bucketFiles">;
            height: number | null;
            kind: "document" | "image";
            name: string;
            thumbnailId: Id<"bucketFiles"> | null;
            width: number | null;
          },
          {
            byteSize: number;
            id: Id<"classroomUploads">;
            kind: "document" | "image";
          }
        >;
        sweep: FunctionReference<
          "mutation",
          "internal",
          {},
          { deleted: number }
        >;
      };
      nina: {
        begin: FunctionReference<
          "mutation",
          "internal",
          { messageId: Id<"classroomMessages"> },
          {
            claim:
              | { kind: "member"; tenantId: Id<"tenants">; userId: Id<"users"> }
              | { kind: "school"; tenantId: Id<"tenants"> }
              | { kind: "learner"; userId: Id<"users"> }
              | { kind: "nakafa" };
            classId: Id<"classes">;
            className: string;
            history: Array<{ author: string; text: string }>;
            locale: "en" | "id" | "de" | "ms";
            question: string;
          } | null
        >;
        finish: FunctionReference<
          "mutation",
          "internal",
          { answer: string | null; messageId: Id<"classroomMessages"> },
          null
        >;
        reply: FunctionReference<
          "action",
          "internal",
          { messageId: Id<"classroomMessages"> },
          null
        >;
      };
      seed: {
        history: FunctionReference<
          "mutation",
          "internal",
          {
            author?: string;
            classSlug: string;
            count: number;
            read: number;
            slug: string;
          },
          {
            channelId: Id<"classroomChannels">;
            classId: Id<"classes">;
            messages: Array<Id<"classroomMessages">>;
          }
        >;
      };
    };
    library: {
      commit: FunctionReference<
        "mutation",
        "internal",
        { uploadId: Id<"classroomLibraryUploads"> },
        { id: Id<"classroomLibrary"> }
      >;
      discard: FunctionReference<
        "mutation",
        "internal",
        { uploadId: Id<"classroomLibraryUploads"> },
        null
      >;
      purgeRest: FunctionReference<
        "mutation",
        "internal",
        { classId: Id<"classes">; folderIds: Array<Id<"classroomFolders">> },
        null
      >;
      removeObjects: FunctionReference<
        "action",
        "internal",
        { keys: Array<string> },
        null
      >;
      reserveImport: FunctionReference<
        "mutation",
        "internal",
        {
          authorId: Id<"tenantPeople">;
          byteSize: number;
          classId: Id<"classes">;
          clientKey: string;
          contentType:
            | "image/png"
            | "image/jpeg"
            | "image/webp"
            | "image/gif"
            | "application/pdf";
          folderId: Id<"classroomFolders"> | null;
          title: string;
        },
        { objectKey: string; uploadId: Id<"classroomLibraryUploads"> }
      >;
      sweep: FunctionReference<"mutation", "internal", {}, null>;
      upload: FunctionReference<
        "query",
        "internal",
        { classId: Id<"classes">; uploadId: Id<"classroomLibraryUploads"> },
        {
          byteSize: number;
          classId: Id<"classes">;
          contentType:
            | "image/png"
            | "image/jpeg"
            | "image/webp"
            | "image/gif"
            | "application/pdf";
          objectKey: string;
        } | null
      >;
    };
    passages: {
      build: FunctionReference<
        "action",
        "internal",
        { itemId: Id<"classroomLibrary"> },
        null
      >;
      clear: FunctionReference<
        "mutation",
        "internal",
        { tenantId: Id<"tenants"> },
        null
      >;
      open: FunctionReference<
        "query",
        "internal",
        { ids: Array<Id<"classroomPassages">> },
        Array<{ text: string; title: string }>
      >;
      rebuild: FunctionReference<
        "mutation",
        "internal",
        { cursor: string | null; tenantId: Id<"tenants"> },
        null
      >;
      source: FunctionReference<
        "query",
        "internal",
        { itemId: Id<"classroomLibrary"> },
        {
          claim:
            | { kind: "member"; tenantId: Id<"tenants">; userId: Id<"users"> }
            | { kind: "school"; tenantId: Id<"tenants"> }
            | { kind: "learner"; userId: Id<"users"> }
            | { kind: "nakafa" };
          contentType: string;
          objectKey: string;
        } | null
      >;
      store: FunctionReference<
        "mutation",
        "internal",
        {
          itemId: Id<"classroomLibrary">;
          passages: Array<{ embedding: Array<number>; text: string }>;
        },
        null
      >;
    };
    scheduled: {
      release: FunctionReference<
        "mutation",
        "internal",
        { classId: Id<"classes">; clientKey: string },
        null
      >;
    };
    seed: {
      teacher: FunctionReference<
        "mutation",
        "internal",
        {
          email: string;
          locale: "en" | "id" | "de" | "ms";
          name: string;
          slug: string;
          subject: string;
        },
        {
          classId: Id<"classes">;
          invite: Id<"tenantInvites">;
          periodId: Id<"tenantPeriods">;
          person: Id<"tenantPeople">;
        }
      >;
    };
  };
  comments: {
    files: {
      commit: FunctionReference<
        "mutation",
        "internal",
        {
          fileId: Id<"bucketFiles">;
          height: number;
          thumbnailId: Id<"bucketFiles"> | null;
          userId: Id<"users">;
          width: number;
        },
        Id<"commentUploads">
      >;
      sweep: FunctionReference<"mutation", "internal", {}, { deleted: number }>;
    };
  };
  connectors: {
    classroom: {
      links: FunctionReference<
        "query",
        "internal",
        { connectionId: Id<"connectorConnections"> },
        Array<{ courseId: string }>
      >;
      place: FunctionReference<
        "query",
        "internal",
        { classId: Id<"classes"> },
        { cohortName: string; periodId: Id<"tenantPeriods"> }
      >;
      storeWork: FunctionReference<
        "mutation",
        "internal",
        {
          connectionId: Id<"connectorConnections">;
          courseId: string;
          works: Array<{
            deadline: number;
            points: number;
            text: string;
            title: string;
            workId: string;
          }>;
        },
        { changed: boolean }
      >;
      target: FunctionReference<
        "query",
        "internal",
        { slug: string },
        {
          classes: Array<{ id: Id<"classes">; name: string }>;
          connectionId: Id<"connectorConnections">;
          links: Array<{ classId: Id<"classes">; courseId: string }>;
          refreshToken: string;
        } | null
      >;
    };
    drive: {
      ownTarget: FunctionReference<
        "query",
        "internal",
        { userId: Id<"users"> },
        {
          connectionId: Id<"connectorConnections">;
          refreshToken: string;
        } | null
      >;
    };
    events: {
      upcoming: FunctionReference<
        "query",
        "internal",
        { from: number; until: number; userId: Id<"users"> },
        Array<{ allDay: boolean; end: number; start: number; title: string }>
      >;
    };
    google: {
      claim: FunctionReference<
        "mutation",
        "internal",
        { state: string; userId: Id<"users"> },
        {
          connector: "drive" | "calendar" | "classroom";
          location: string;
          owner:
            | { kind: "personal"; userId: Id<"users"> }
            | { kind: "tenant"; tenantId: Id<"tenants"> };
          personId: Id<"tenantPeople"> | null;
          redirectUri: string;
          verifier: string;
        } | null
      >;
      store: FunctionReference<
        "mutation",
        "internal",
        {
          connector: "drive" | "calendar" | "classroom";
          owner:
            | { kind: "personal"; userId: Id<"users"> }
            | { kind: "tenant"; tenantId: Id<"tenants"> };
          personId: Id<"tenantPeople"> | null;
          refreshToken: string;
          scopes: Array<string>;
          subject: string;
          userId: Id<"users">;
        },
        Id<"connectorConnections">
      >;
    };
    seed: {
      connection: FunctionReference<
        "mutation",
        "internal",
        { slug: string; status: "active" | "reconnect" },
        null
      >;
    };
    sync: {
      destroy: FunctionReference<
        "mutation",
        "internal",
        { connectionId: Id<"connectorConnections"> },
        null
      >;
      reconnect: FunctionReference<
        "mutation",
        "internal",
        { connectionId: Id<"connectorConnections"> },
        null
      >;
      revocable: FunctionReference<
        "query",
        "internal",
        { connectionId: Id<"connectorConnections"> },
        string | null
      >;
      revoke: FunctionReference<
        "action",
        "internal",
        { connectionId: Id<"connectorConnections"> },
        null
      >;
      run: FunctionReference<
        "action",
        "internal",
        { connectionId: Id<"connectorConnections"> },
        null
      >;
      settle: FunctionReference<
        "mutation",
        "internal",
        { changed: boolean; connectionId: Id<"connectorConnections"> },
        null
      >;
      storeEvents: FunctionReference<
        "mutation",
        "internal",
        {
          connectionId: Id<"connectorConnections">;
          events: Array<{
            allDay: boolean;
            end: number;
            eventId: string;
            start: number;
            title: string;
          }>;
        },
        null
      >;
      sweep: FunctionReference<
        "mutation",
        "internal",
        {},
        { scheduled: number }
      >;
      target: FunctionReference<
        "query",
        "internal",
        { connectionId: Id<"connectorConnections"> },
        {
          connector:
            "drive" | "forms" | "classroom" | "calendar" | "gmail" | "dapodik";
          owner:
            | { kind: "personal"; userId: Id<"users"> }
            | { kind: "tenant"; tenantId: Id<"tenants"> };
          refreshToken: string;
        } | null
      >;
    };
  };
  contentRelease: {
    accept: {
      accept: FunctionReference<
        "mutation",
        "internal",
        { recoveryId: string; releaseId: string },
        {
          complete: boolean;
          processedItems: number;
          releaseId: string;
          totalItems: number;
        }
      >;
    };
    activate: {
      activate: FunctionReference<
        "mutation",
        "internal",
        { manifestHash: string; releaseId: string; rendererJson: string },
        | {
            kind: "activated";
            receipt: {
              activatedHeads: number;
              activeAppLocales: Array<"en" | "id" | "de" | "ms">;
              deletedHeads: number;
              manifestHash: string;
              projectionDigest: string;
              releaseId: string;
              resultCount: number;
              resultDigest: string;
              routeDigest: string;
              snapshots: {
                assessment: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                program: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                quran: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
              };
              stagedArtifacts: number;
              stagedItems: number;
              stagedProjections: number;
              stagedRoutes: number;
              stagedSnapshotRows: number;
            };
          }
        | {
            kind: "completed";
            receipt: {
              activatedHeads: number;
              activeAppLocales: Array<"en" | "id" | "de" | "ms">;
              deletedHeads: number;
              manifestHash: string;
              projectionDigest: string;
              releaseId: string;
              resultCount: number;
              resultDigest: string;
              routeDigest: string;
              snapshots: {
                assessment: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                program: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                quran: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
              };
              stagedArtifacts: number;
              stagedItems: number;
              stagedProjections: number;
              stagedRoutes: number;
              stagedSnapshotRows: number;
            };
          }
      >;
      activateRecovery: FunctionReference<
        "mutation",
        "internal",
        { manifestHash: string; releaseId: string; rendererJson: string },
        | {
            kind: "activated";
            receipt: {
              activatedHeads: number;
              activeAppLocales: Array<"en" | "id" | "de" | "ms">;
              deletedHeads: number;
              manifestHash: string;
              projectionDigest: string;
              releaseId: string;
              resultCount: number;
              resultDigest: string;
              routeDigest: string;
              snapshots: {
                assessment: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                program: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                quran: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
              };
              stagedArtifacts: number;
              stagedItems: number;
              stagedProjections: number;
              stagedRoutes: number;
              stagedSnapshotRows: number;
            };
          }
        | {
            kind: "completed";
            receipt: {
              activatedHeads: number;
              activeAppLocales: Array<"en" | "id" | "de" | "ms">;
              deletedHeads: number;
              manifestHash: string;
              projectionDigest: string;
              releaseId: string;
              resultCount: number;
              resultDigest: string;
              routeDigest: string;
              snapshots: {
                assessment: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                program: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                quran: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
              };
              stagedArtifacts: number;
              stagedItems: number;
              stagedProjections: number;
              stagedRoutes: number;
              stagedSnapshotRows: number;
            };
          }
      >;
      prepare: FunctionReference<
        "mutation",
        "internal",
        { manifestHash: string; releaseId: string; rendererJson: string },
        { kind: "completed" } | { kind: "prepared" }
      >;
      prepareRecovery: FunctionReference<
        "mutation",
        "internal",
        { manifestHash: string; releaseId: string; rendererJson: string },
        { kind: "completed" } | { kind: "prepared" }
      >;
    };
    article: {
      internal: {
        readAgentTaxonomy: FunctionReference<
          "query",
          "internal",
          { appLocale: "en" | "id" | "de" | "ms" },
          { categories: Array<string>; managed: boolean }
        >;
      };
    };
    artifacts: {
      stageArtifactBatch: FunctionReference<
        "mutation",
        "internal",
        { artifactJson: Array<string>; batchIndex: number; releaseId: string },
        {
          batchIndex: number;
          created: number;
          releaseId: string;
          unchanged: number;
        }
      >;
    };
    cleanup: {
      cleanup: FunctionReference<
        "mutation",
        "internal",
        { releaseId: string },
        {
          complete: boolean;
          deletedArtifacts: number;
          releaseId: string;
          retryAt?: number;
        }
      >;
    };
    compact: {
      page: FunctionReference<
        "mutation",
        "internal",
        {},
        {
          complete: boolean;
          deleted: number;
          floor: number;
          phase:
            | "heads"
            | "bindings"
            | "items"
            | "batches"
            | "facts"
            | "snapshots"
            | "releases";
        }
      >;
      run: FunctionReference<
        "action",
        "internal",
        {},
        {
          complete: boolean;
          deleted: number;
          floor: number;
          phase:
            | "heads"
            | "bindings"
            | "items"
            | "batches"
            | "facts"
            | "snapshots"
            | "releases";
        }
      >;
    };
    envelope: {
      byRelease: FunctionReference<
        "query",
        "internal",
        { releaseId: string },
        {
          releaseJson: string;
          rendererJson: string;
          role: "candidate" | "recovery";
        }
      >;
      get: FunctionReference<
        "query",
        "internal",
        { manifestHash: string; releaseId: string },
        { releaseJson: string; rendererJson: string }
      >;
    };
    heads: {
      page: FunctionReference<
        "query",
        "internal",
        {
          activeManifestHash: string;
          activeReleaseId: string;
          cursor: string | null;
          family: "article" | "material" | "page";
          limit: number;
        },
        {
          activeManifestHash: string;
          activeReleaseId: string;
          cursor: string | null;
          done: boolean;
          family: "article" | "material" | "page";
          heads: Array<{
            artifactHash: string;
            artifactLocale: "en" | "id" | "de" | "ms";
            compilerConfigHash: string;
            contentKey: string;
            delivery: "public" | "authenticated" | "entitled";
            family: "article" | "material" | "page";
            projectionHash: string;
            publicPath: string;
            rendererDomain:
              | "ai-ds"
              | "biology"
              | "chemistry"
              | "mathematics"
              | "physics"
              | "politics"
              | "site"
              | "snbt-general"
              | "snbt-math"
              | "snbt-plain"
              | "snbt-quant"
              | "tka-math";
            sourceHash: string;
            sourcePath: string;
          }>;
          nextCursor: string | null;
        }
      >;
    };
    ingress: {
      dispatch: {
        dispatch: FunctionReference<
          "action",
          "internal",
          { byteLength: number; source: string },
          { body: string; status: number }
        >;
      };
    };
    items: {
      stageItemBatch: FunctionReference<
        "mutation",
        "internal",
        { batchIndex: number; itemJson: Array<string>; releaseId: string },
        {
          batchIndex: number;
          created: number;
          releaseId: string;
          unchanged: number;
        }
      >;
      stageProjectionBatch: FunctionReference<
        "mutation",
        "internal",
        {
          batchIndex: number;
          projectionJson: Array<string>;
          releaseId: string;
        },
        {
          batchIndex: number;
          created: number;
          releaseId: string;
          unchanged: number;
        }
      >;
    };
    manifest: {
      abort: FunctionReference<
        "mutation",
        "internal",
        { releaseId: string },
        {
          complete: boolean;
          processedItems: number;
          releaseId: string;
          totalItems: number;
        }
      >;
      stageRecovery: FunctionReference<
        "mutation",
        "internal",
        { releaseJson: string; rendererJson: string },
        | {
            manifestHash: string;
            phase:
              | "missing"
              | "staging"
              | "verifying"
              | "verified"
              | "aborting"
              | "aborted";
            releaseId: string;
          }
        | {
            manifestHash: string;
            phase: "completed";
            receipt: {
              activatedHeads: number;
              activeAppLocales: Array<"en" | "id" | "de" | "ms">;
              deletedHeads: number;
              manifestHash: string;
              projectionDigest: string;
              releaseId: string;
              resultCount: number;
              resultDigest: string;
              routeDigest: string;
              snapshots: {
                assessment: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                program: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                quran: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
              };
              stagedArtifacts: number;
              stagedItems: number;
              stagedProjections: number;
              stagedRoutes: number;
              stagedSnapshotRows: number;
            };
            releaseId: string;
          }
      >;
      stageRelease: FunctionReference<
        "mutation",
        "internal",
        { releaseJson: string; rendererJson: string },
        | {
            manifestHash: string;
            phase:
              | "missing"
              | "staging"
              | "verifying"
              | "verified"
              | "aborting"
              | "aborted";
            releaseId: string;
          }
        | {
            manifestHash: string;
            phase: "completed";
            receipt: {
              activatedHeads: number;
              activeAppLocales: Array<"en" | "id" | "de" | "ms">;
              deletedHeads: number;
              manifestHash: string;
              projectionDigest: string;
              releaseId: string;
              resultCount: number;
              resultDigest: string;
              routeDigest: string;
              snapshots: {
                assessment: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                program: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                quran: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
              };
              stagedArtifacts: number;
              stagedItems: number;
              stagedProjections: number;
              stagedRoutes: number;
              stagedSnapshotRows: number;
            };
            releaseId: string;
          }
      >;
    };
    models: {
      restart: FunctionReference<
        "mutation",
        "internal",
        {
          expectedGeneration: number;
          expectedJobId: Id<"_scheduled_functions">;
          releaseId: string;
        },
        | {
            status: "restarted";
            syncGeneration: number;
            syncJobId: Id<"_scheduled_functions">;
          }
        | { status: "stale" }
      >;
      resume: FunctionReference<
        "mutation",
        "internal",
        { generation: number; releaseId: string },
        null
      >;
      status: FunctionReference<
        "query",
        "internal",
        { releaseId: string },
        | { phase: "completed"; releaseId: string }
        | { phase: "ready"; releaseId: string }
        | {
            phase: "building" | "failed";
            releaseId: string;
            syncGeneration: number;
            syncJobId: Id<"_scheduled_functions">;
          }
      >;
    };
    proof: {
      catalog: {
        page: FunctionReference<
          "query",
          "internal",
          {
            cursor: {
              artifactLocale: "en" | "id" | "de" | "ms";
              contentKey: string;
            } | null;
            releaseId: string;
          },
          {
            done: boolean;
            heads: Array<{
              artifactHash: string;
              artifactLocale: "en" | "id" | "de" | "ms";
              compilerConfigHash: string;
              contentKey: string;
              delivery: "public" | "authenticated" | "entitled";
              family: "article" | "material" | "page";
              projectionHash: string;
              publicPath: string;
              rendererDomain:
                | "ai-ds"
                | "biology"
                | "chemistry"
                | "mathematics"
                | "physics"
                | "politics"
                | "site"
                | "snbt-general"
                | "snbt-math"
                | "snbt-plain"
                | "snbt-quant"
                | "tka-math";
              sourceHash: string;
              sourcePath: string;
            }>;
            nextCursor: {
              artifactLocale: "en" | "id" | "de" | "ms";
              contentKey: string;
            } | null;
          }
        >;
      };
      commit: {
        commitProof: FunctionReference<
          "mutation",
          "internal",
          { proofJson: string },
          | {
              manifestHash: string;
              phase:
                | "missing"
                | "staging"
                | "verifying"
                | "verified"
                | "aborting"
                | "aborted";
              releaseId: string;
            }
          | {
              manifestHash: string;
              phase: "completed";
              receipt: {
                activatedHeads: number;
                activeAppLocales: Array<"en" | "id" | "de" | "ms">;
                deletedHeads: number;
                manifestHash: string;
                projectionDigest: string;
                releaseId: string;
                resultCount: number;
                resultDigest: string;
                routeDigest: string;
                snapshots: {
                  assessment: {
                    baseSnapshotId: string | null;
                    mode: "inherit" | "replace" | "restore";
                    resultSnapshotId: string | null;
                    rowCount: number;
                    rowDigest: string;
                  };
                  program: {
                    baseSnapshotId: string | null;
                    mode: "inherit" | "replace" | "restore";
                    resultSnapshotId: string | null;
                    rowCount: number;
                    rowDigest: string;
                  };
                  quran: {
                    baseSnapshotId: string | null;
                    mode: "inherit" | "replace" | "restore";
                    resultSnapshotId: string | null;
                    rowCount: number;
                    rowDigest: string;
                  };
                };
                stagedArtifacts: number;
                stagedItems: number;
                stagedProjections: number;
                stagedRoutes: number;
                stagedSnapshotRows: number;
              };
              releaseId: string;
            }
        >;
      };
      poll: {
        poll: FunctionReference<
          "mutation",
          "internal",
          { manifestHash: string; releaseId: string },
          | { phase: "verifying" }
          | { phase: "verified"; proofJson: string }
          | { phase: "failed"; reason: "canceled" | "failed" }
        >;
        status: FunctionReference<
          "query",
          "internal",
          { manifestHash: string; releaseId: string },
          | { phase: "verifying" }
          | { phase: "verified"; proofJson: string }
          | { phase: "failed"; reason: "canceled" | "failed" }
          | { phase: "pending" }
        >;
      };
      read: {
        artifactBatch: FunctionReference<
          "query",
          "internal",
          { batchIndex: number; releaseId: string },
          {
            batchIndex: number;
            rows: Array<{
              artifactJson: string;
              index: number;
              itemJson: string;
            }>;
          }
        >;
        artifactPlan: FunctionReference<
          "query",
          "internal",
          { manifestHash: string; releaseId: string },
          { batchCount: number; stagedArtifacts: number }
        >;
        page: FunctionReference<
          "query",
          "internal",
          { afterIndex: number; releaseId: string },
          {
            done: boolean;
            nextIndex: number;
            rows: Array<{
              index: number;
              itemJson: string;
              projectionJson?: string;
              rollbackJson: string;
            }>;
          }
        >;
        routePage: FunctionReference<
          "query",
          "internal",
          { afterIndex: number; releaseId: string },
          {
            done: boolean;
            nextIndex: number;
            rows: Array<{ index: number; routeJson: string }>;
          }
        >;
        state: FunctionReference<
          "query",
          "internal",
          { manifestHash: string; releaseId: string },
          {
            checkedIndex: number;
            releaseJson: string;
            rendererJson: string;
            role: "candidate" | "recovery";
            stagedArtifacts: number;
            stagedDeletes: number;
            stagedItems: number;
            stagedProjections: number;
            stagedRoutes: number;
            stagedSnapshotBatches: number;
            stagedSnapshotRows: number;
            stagedUpserts: number;
            status: "verifying" | "verified";
          }
        >;
      };
      routes: {
        routes: FunctionReference<
          "query",
          "internal",
          { cursor: string | null; releaseId: string },
          { checked: number; done: boolean; nextCursor: string | null }
        >;
      };
      verify: {
        verifyArtifacts: FunctionReference<
          "action",
          "internal",
          { batchIndex: number; manifestHash: string; releaseId: string },
          { batchIndex: number; verifiedArtifacts: number }
        >;
        verifyRelease: FunctionReference<
          "action",
          "internal",
          {
            manifestHash: string;
            releaseId: string;
            snapshotProofs: Array<{
              family: "assessment" | "program" | "quran";
              stagedRows: number;
              state: {
                baseSnapshotId: string | null;
                mode: "inherit" | "replace" | "restore";
                resultSnapshotId: string | null;
                rowCount: number;
                rowDigest: string;
              };
            }>;
            verifiedArtifacts: number;
          },
          null
        >;
        verifySnapshots: FunctionReference<
          "action",
          "internal",
          {
            family: "assessment" | "program" | "quran";
            manifestHash: string;
            releaseId: string;
          },
          {
            family: "assessment" | "program" | "quran";
            stagedRows: number;
            state: {
              baseSnapshotId: string | null;
              mode: "inherit" | "replace" | "restore";
              resultSnapshotId: string | null;
              rowCount: number;
              rowDigest: string;
            };
          } | null
        >;
      };
      workflow: {
        verifyRelease: FunctionReference<
          "mutation",
          "internal",
          {
            args?: { manifestHash: string; releaseId: string };
            context?: any;
            docs?: "To call a workflow directly, nest its arguments: { args: { ...yourWorkflowArgs } }";
            generationNumber?: number;
            onComplete?: string;
            startAsync?: boolean;
            workflowId?: string;
          },
          | string
          | {
              kind: "complete";
              runResult:
                | { kind: "success"; returnValue: null }
                | { error: string; errorData?: any; kind: "failed" }
                | { kind: "canceled" };
            }
        >;
      };
    };
    recovery: {
      lookup: FunctionReference<
        "query",
        "internal",
        { recoveryId: string; releaseId: string },
        | { kind: "missing" }
        | {
            kind: "completed";
            value: {
              receipt: {
                activatedHeads: number;
                activeAppLocales: Array<"en" | "id" | "de" | "ms">;
                deletedHeads: number;
                manifestHash: string;
                projectionDigest: string;
                releaseId: string;
                resultCount: number;
                resultDigest: string;
                routeDigest: string;
                snapshots: {
                  assessment: {
                    baseSnapshotId: string | null;
                    mode: "inherit" | "replace" | "restore";
                    resultSnapshotId: string | null;
                    rowCount: number;
                    rowDigest: string;
                  };
                  program: {
                    baseSnapshotId: string | null;
                    mode: "inherit" | "replace" | "restore";
                    resultSnapshotId: string | null;
                    rowCount: number;
                    rowDigest: string;
                  };
                  quran: {
                    baseSnapshotId: string | null;
                    mode: "inherit" | "replace" | "restore";
                    resultSnapshotId: string | null;
                    rowCount: number;
                    rowDigest: string;
                  };
                };
                stagedArtifacts: number;
                stagedItems: number;
                stagedProjections: number;
                stagedRoutes: number;
                stagedSnapshotRows: number;
              };
              releaseJson: string;
              rendererJson: string;
            };
          }
      >;
    };
    reference: {
      internal: {
        readAgentContent: FunctionReference<
          "query",
          "internal",
          {
            input:
              | { contentId: string; kind: "content" }
              | {
                  appLocale: "en" | "id" | "de" | "ms";
                  kind: "route";
                  publicPath: string;
                };
          },
          | {
              kind: "reference";
              reference: {
                alignmentId: string;
                assetId: string;
                conceptId: string;
                content_id: string;
                description: string;
                learningObjectId: string;
                lensId: string;
                locale: "en" | "id" | "de" | "ms";
                markdown_url?: string;
                route: string;
                section: "articles" | "material" | "tryout" | "quran";
                title: string;
                url: string;
              };
            }
          | {
              kind: "quran";
              markdown: {
                activeManifestHash: string | null;
                activeReleaseId: string | null;
                appLocale: "en" | "id" | "de" | "ms";
                managed: boolean;
                preBismillah: {
                  arabic: string;
                  translation: {
                    notes: Array<{
                      number: number;
                      referenceOffset: number;
                      text: string;
                    }>;
                    segments: Array<
                      | { kind: "text"; offset: number; value: string }
                      | { kind: "note"; number: number; offset: number }
                    >;
                  };
                } | null;
                snapshotId: string | null;
                sourceOrigin:
                  | { kind: "git"; sha: string }
                  | { kind: "rollback"; releaseId: string }
                  | null;
                sourceRevision: string | null;
                sources:
                  | {
                      arabic: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "tanzil-text";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                      translation: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "quranenc-english";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                    }
                  | {
                      arabic: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "tanzil-text";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                      translation: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "quranenc-indonesian";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                    }
                  | {
                      arabic: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "tanzil-text";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                      translation: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "quranenc-german";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                    }
                  | {
                      arabic: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "tanzil-text";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                      translation: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "quranenc-malay";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                    }
                  | null;
                surah: {
                  name: {
                    arabic: string;
                    sourceMeaning:
                      | { de: string; en: string; id: string; ms: string }
                      | { appLocale: "en"; text: string };
                    transliteration: string;
                  };
                  number: number;
                  numberOfVerses: number;
                  revelation: { place: "Meccan" | "Medinan" };
                } | null;
                tafsirAccess:
                  | {
                      appLocale: "id";
                      kind: "embedded";
                      notice: string;
                      source: {
                        artifact: {
                          byteCount: number;
                          digest: string;
                          fileCount: number;
                        };
                        id: "quranenc-tafsir";
                        kind: "embedded";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: {
                          artifact: {
                            byteCount: number;
                            digest: string;
                            fileCount: number;
                          };
                          url: string;
                        };
                        updateUrl: string;
                        version: string;
                      };
                    }
                  | {
                      appLocale: "en";
                      kind: "external";
                      notice: string;
                      source: {
                        id: "mokhtasar-english";
                        kind: "external";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: { access: "link-only"; url: string };
                        updateUrl: string;
                        version: string;
                      };
                    }
                  | {
                      appLocale: "de";
                      kind: "external";
                      notice: string;
                      source: {
                        id: "mokhtasar-german";
                        kind: "external";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: { access: "link-only"; url: string };
                        updateUrl: string;
                        version: string;
                      };
                    }
                  | {
                      appLocale: "ms";
                      kind: "external";
                      notice: string;
                      source: {
                        id: "mokhtasar-indonesian";
                        kind: "external";
                        label: string;
                        notice: string;
                        publisher: string;
                        retrievedAt: string;
                        sourceUrl: string;
                        terms: { access: "link-only"; url: string };
                        updateUrl: string;
                        version: string;
                      };
                    }
                  | null;
                toVerse: number;
                verses: Array<{
                  arabic: string;
                  number: { inSurah: number };
                  translation: {
                    notes: Array<{
                      number: number;
                      referenceOffset: number;
                      text: string;
                    }>;
                    segments: Array<
                      | { kind: "text"; offset: number; value: string }
                      | { kind: "note"; number: number; offset: number }
                    >;
                  };
                }>;
              };
              reference: {
                alignmentId: string;
                assetId: string;
                conceptId: string;
                content_id: string;
                description: string;
                learningObjectId: string;
                lensId: string;
                locale: "en" | "id" | "de" | "ms";
                markdown_url?: string;
                route: string;
                section: "articles" | "material" | "tryout" | "quran";
                title: string;
                url: string;
              };
              surahNumber: number;
            }
          | null
        >;
      };
    };
    rollback: {
      prepareRollback: FunctionReference<
        "query",
        "internal",
        {
          afterIndex: number;
          limit: number;
          rollbackOf: string;
          rollbackOfManifestHash: string;
        },
        string
      >;
      prepareRoutes: FunctionReference<
        "query",
        "internal",
        {
          afterIndex: number;
          limit: number;
          rollbackOf: string;
          rollbackOfManifestHash: string;
        },
        string
      >;
    };
    routes: {
      stageRouteBatch: FunctionReference<
        "mutation",
        "internal",
        { batchIndex: number; releaseId: string; routeJson: Array<string> },
        {
          batchIndex: number;
          created: number;
          releaseId: string;
          unchanged: number;
        }
      >;
    };
    runtime: {
      publication: {
        internal: {
          read: FunctionReference<
            "query",
            "internal",
            { appLocale: "en" | "id" | "de" | "ms"; publicPath: string },
            null | {
              activeManifestHash: string;
              activeReleaseId: string;
              artifactJson: string;
              delivery: "public";
              projectionHash: string;
              projectionJson: string;
              releaseJson: string;
              rendererJson: string;
              sourcePath: string;
            }
          >;
          readBatch: FunctionReference<
            "query",
            "internal",
            {
              requests: Array<{
                appLocale: "en" | "id" | "de" | "ms";
                publicPath: string;
              }>;
            },
            Array<null | {
              activeManifestHash: string;
              activeReleaseId: string;
              artifactJson: string;
              delivery: "public";
              projectionHash: string;
              projectionJson: string;
              releaseJson: string;
              rendererJson: string;
              sourcePath: string;
            }>
          >;
        };
      };
    };
    snapshot: {
      batch: {
        context: FunctionReference<
          "query",
          "internal",
          {
            family: "assessment" | "program" | "quran";
            releaseId: string;
            snapshotId: string;
          },
          { releaseJson: string; snapshotJson: string }
        >;
        stageSnapshotBatch: FunctionReference<
          "mutation",
          "internal",
          {
            batchHash: string;
            batchIndex: number;
            family: "assessment" | "program" | "quran";
            familyRows: number;
            manifestHash: string;
            releaseId: string;
            rows: Array<
              | {
                  document: {
                    displayOrder: number;
                    programKey: string;
                    rowHash: string;
                    rowJson: string;
                  };
                  kind: "program";
                }
              | {
                  document: {
                    appLocale: "en" | "id" | "de" | "ms";
                    bucket?: string;
                    contextPath?: string;
                    level:
                      | "class"
                      | "course"
                      | "domain"
                      | "lesson"
                      | "phase"
                      | "section"
                      | "set"
                      | "stage"
                      | "subject"
                      | "topic"
                      | "track"
                      | "unit";
                    materialKey?: string;
                    nodeKey: string;
                    order: number;
                    parentPath?: string;
                    path: string;
                    programKey: string;
                    rowHash: string;
                    rowJson: string;
                    sourcePath: string;
                  };
                  kind: "curriculum";
                }
              | {
                  document: {
                    appLocale?: "en" | "id" | "de" | "ms";
                    firstVerse?: number;
                    identity: string;
                    kind: string;
                    rowHash: string;
                    rowJson: string;
                    surahNumber?: number;
                  };
                  kind: "quran";
                  search?: {
                    appLocale: "en" | "id" | "de" | "ms";
                    assetId: string;
                    identity: string;
                    rowHash: string;
                    surahNumber: number;
                    text: string;
                  };
                }
              | {
                  document: {
                    appLocale?: "en" | "id" | "de" | "ms";
                    assetId?: string;
                    identity: string;
                    kind:
                      | "catalog"
                      | "profile"
                      | "paper"
                      | "family"
                      | "item"
                      | "stimulus"
                      | "key"
                      | "explanation";
                    language?: string;
                    order?: number;
                    publicPath?: string;
                    rowHash: string;
                    rowJson: string;
                    setIdentity?: string;
                    versionHash?: string;
                  };
                  kind: "assessment";
                }
            >;
            snapshotId: string;
            totalRows: number;
          },
          {
            batchIndex: number;
            created: number;
            family: "assessment" | "program" | "quran";
            releaseId: string;
            snapshotId: string;
            unchanged: number;
          }
        >;
      };
      manifest: {
        stageSnapshot: FunctionReference<
          "mutation",
          "internal",
          { releaseId: string; snapshotJson: string },
          {
            created: 0 | 1;
            family: "assessment" | "program" | "quran";
            releaseId: string;
            snapshotId: string;
            unchanged: 0 | 1;
          }
        >;
      };
      read: {
        batchCount: FunctionReference<
          "query",
          "internal",
          { family: "assessment" | "program" | "quran"; releaseId: string },
          number
        >;
        manifest: FunctionReference<
          "query",
          "internal",
          { family: "assessment" | "program" | "quran"; releaseId: string },
          string
        >;
        rows: FunctionReference<
          "query",
          "internal",
          {
            afterBatchIndex: number;
            family: "assessment" | "program" | "quran";
            maxBatches: number;
            maxBytes: number;
            releaseId: string;
          },
          {
            batchIndex: number;
            done: boolean;
            firstIndex: number;
            nextBatchIndex: number;
            rowJson: Array<string>;
            snapshotId: string;
          }
        >;
      };
    };
    status: {
      current: FunctionReference<
        "query",
        "internal",
        {},
        {
          active: null | {
            receipt: {
              activatedHeads: number;
              activeAppLocales: Array<"en" | "id" | "de" | "ms">;
              deletedHeads: number;
              manifestHash: string;
              projectionDigest: string;
              releaseId: string;
              resultCount: number;
              resultDigest: string;
              routeDigest: string;
              snapshots: {
                assessment: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                program: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                quran: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
              };
              stagedArtifacts: number;
              stagedItems: number;
              stagedProjections: number;
              stagedRoutes: number;
              stagedSnapshotRows: number;
            };
            releaseJson: string;
            rendererJson: string;
          };
          candidate: null | {
            phase: "staging" | "verifying" | "verified" | "aborting";
            releaseJson: string;
            rendererJson: string;
          };
          recovery: null | {
            phase: "staging" | "verifying" | "verified" | "aborting";
            releaseJson: string;
            rendererJson: string;
          };
        }
      >;
      getStatus: FunctionReference<
        "query",
        "internal",
        { manifestHash: string; releaseId: string },
        | {
            manifestHash: string;
            phase:
              | "missing"
              | "staging"
              | "verifying"
              | "verified"
              | "aborting"
              | "aborted";
            releaseId: string;
          }
        | {
            manifestHash: string;
            phase: "completed";
            receipt: {
              activatedHeads: number;
              activeAppLocales: Array<"en" | "id" | "de" | "ms">;
              deletedHeads: number;
              manifestHash: string;
              projectionDigest: string;
              releaseId: string;
              resultCount: number;
              resultDigest: string;
              routeDigest: string;
              snapshots: {
                assessment: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                program: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
                quran: {
                  baseSnapshotId: string | null;
                  mode: "inherit" | "replace" | "restore";
                  resultSnapshotId: string | null;
                  rowCount: number;
                  rowDigest: string;
                };
              };
              stagedArtifacts: number;
              stagedItems: number;
              stagedProjections: number;
              stagedRoutes: number;
              stagedSnapshotRows: number;
            };
            releaseId: string;
          }
      >;
    };
    verify: {
      verifyItems: FunctionReference<
        "mutation",
        "internal",
        { afterIndex: number; releaseId: string },
        { done: boolean; nextIndex: number; processed: number }
      >;
    };
  };
  contents: {
    mutations: {
      analytics: {
        processContentAnalyticsPartition: FunctionReference<
          "mutation",
          "internal",
          { leaseVersion: number; partition: number },
          {
            hasMore: boolean;
            partition: number;
            processed: number;
            skipped: boolean;
          }
        >;
        scheduleContentAnalyticsPartition: FunctionReference<
          "mutation",
          "internal",
          { partition: number },
          { createdPartition: boolean; scheduled: boolean }
        >;
        scheduleContentAnalyticsPartitions: FunctionReference<
          "mutation",
          "internal",
          {},
          { enqueuedPartitions: number }
        >;
      };
      popularity: {
        expireLearningPopularityWindowPage: FunctionReference<
          "mutation",
          "internal",
          {
            cursor?: string;
            day: number;
            scopeMode: "global";
            windowKey: "7d";
          },
          {
            continueCursor: string;
            expiredCounters: number;
            isDone: boolean;
            removedCounters: number;
            repairedCounters: number;
            skipped: boolean;
          }
        >;
        pruneLearningPopularity: FunctionReference<
          "mutation",
          "internal",
          {},
          {
            hasMore: boolean;
            signalsDeleted: number;
            viewersDeleted: number;
            waitingForMaintenance: boolean;
          }
        >;
        refreshLearningPopularityWindowPage: FunctionReference<
          "mutation",
          "internal",
          {
            cursor?: string;
            day: number;
            scopeMode: "global";
            windowKey: "7d";
          },
          {
            continueCursor: string;
            isDone: boolean;
            refreshedCounters: number;
            removedCounters: number;
            skipped: boolean;
          }
        >;
        scheduleLearningPopularityExpiries: FunctionReference<
          "mutation",
          "internal",
          {},
          {
            expiryWindows: number;
            repairWindows: number;
            skippedWindows: number;
          }
        >;
        scheduleLearningPopularityRefreshes: FunctionReference<
          "mutation",
          "internal",
          {},
          { scheduledWindows: number }
        >;
      };
    };
    sections: {
      build: {
        run: FunctionReference<
          "action",
          "internal",
          {
            position?:
              | { cursor: string | null; missing: number; phase: "lessons" }
              | { missing: number; phase: "quran"; surah: number }
              | { cursor: string | null; missing: number; phase: "prune" };
            releaseId?: string;
          },
          {
            embedded: number;
            kept: number;
            missing: number;
            next: {
              position:
                | { cursor: string | null; missing: number; phase: "lessons" }
                | { missing: number; phase: "quran"; surah: number }
                | { cursor: string | null; missing: number; phase: "prune" };
              releaseId: string;
            } | null;
            position:
              | { cursor: string | null; missing: number; phase: "lessons" }
              | { missing: number; phase: "quran"; surah: number }
              | { cursor: string | null; missing: number; phase: "prune" };
            removed: number;
            skipped: number;
            stale: boolean;
            written: number;
          }
        >;
      };
      hits: {
        resolve: FunctionReference<
          "query",
          "internal",
          {
            ids: Array<Id<"contentSections">>;
            limit: number;
            locale: "en" | "id" | "de" | "ms";
            query: string;
            section?: "articles" | "material" | "tryout" | "quran";
          },
          | { kind: "empty" }
          | {
              hits: Array<{
                anchor: string;
                appLocale: "en" | "id" | "de" | "ms";
                contentKey: string;
                excerpt: string;
                headingPath: Array<string>;
                ordinal: number;
                reference: {
                  alignmentId: string;
                  assetId: string;
                  conceptId: string;
                  content_id: string;
                  description: string;
                  learningObjectId: string;
                  lensId: string;
                  locale: "en" | "id" | "de" | "ms";
                  markdown_url?: string;
                  route: string;
                  section: "articles" | "material" | "tryout" | "quran";
                  title: string;
                  url: string;
                };
              }>;
              kind: "hits";
            }
        >;
      };
      rows: {
        finish: FunctionReference<
          "mutation",
          "internal",
          { missing: number; model: string; releaseId: string },
          { recorded: boolean }
        >;
        lessons: FunctionReference<
          "query",
          "internal",
          { cursor: string | null; releaseId?: string },
          | { kind: "stale" }
          | {
              kind: "page";
              lessons: Array<{
                appLocale: "en" | "id" | "de" | "ms";
                contentKey: string;
                publicPath: string;
                rawMdx: string;
                section: "articles" | "material" | "tryout" | "quran";
                title: string;
                version: string;
              }>;
              next: string | null;
              releaseId: string;
              unchanged: number;
            }
        >;
        prune: FunctionReference<
          "mutation",
          "internal",
          { cursor: string | null; releaseId: string },
          {
            cursor: string | null;
            deleted: number;
            done: boolean;
            stale: boolean;
          }
        >;
        save: FunctionReference<
          "mutation",
          "internal",
          {
            model: string;
            releaseId: string;
            sections: Array<{
              anchor: string;
              appLocale: "en" | "id" | "de" | "ms";
              contentKey: string;
              count: number;
              embedding?: Array<number>;
              excerpt: string;
              hash: string;
              headingPath: Array<string>;
              ordinal: number;
              publicPath: string;
              section: "articles" | "material" | "tryout" | "quran";
              text: string;
            }>;
            source: {
              appLocale: "en" | "id" | "de" | "ms";
              contentKey: string;
              section: "articles" | "material" | "tryout" | "quran";
              version: string;
            };
          },
          {
            kept: number;
            missing: number;
            removed: number;
            stale: boolean;
            written: number;
          }
        >;
        stored: FunctionReference<
          "query",
          "internal",
          {
            appLocale: "en" | "id" | "de" | "ms";
            contentKey: string;
            hashes: Array<string>;
            model: string;
          },
          Array<boolean>
        >;
        surah: FunctionReference<
          "query",
          "internal",
          { releaseId?: string; surah: number },
          | { kind: "stale" }
          | { kind: "done"; releaseId: string; unchanged: number }
          | {
              documents: Array<{
                appLocale: "en" | "id" | "de" | "ms";
                contentKey: string;
                section: "articles" | "material" | "tryout" | "quran";
                sections: Array<{
                  anchor: string;
                  appLocale: "en" | "id" | "de" | "ms";
                  contentKey: string;
                  count: number;
                  excerpt: string;
                  headingPath: Array<string>;
                  ordinal: number;
                  publicPath: string;
                  section: "articles" | "material" | "tryout" | "quran";
                  text: string;
                }>;
                version: string;
              }>;
              kind: "surah";
              releaseId: string;
              surah: number;
              unchanged: number;
            }
        >;
      };
      state: {
        ready: FunctionReference<"query", "internal", {}, boolean>;
      };
    };
  };
  credits: {
    lots: {
      expire: FunctionReference<
        "mutation",
        "internal",
        { lotId: Id<"creditLots"> },
        null
      >;
    };
    mutations: {
      syncAllCreditResetPeriods: FunctionReference<
        "mutation",
        "internal",
        {},
        null
      >;
      syncCreditResetPeriod: FunctionReference<
        "mutation",
        "internal",
        { plan: "free" | "pro" },
        null
      >;
    };
  };
  editor: {
    deletion: {
      document: FunctionReference<
        "mutation",
        "internal",
        { documentId: Id<"editorDocuments"> },
        { done: boolean }
      >;
    };
    fold: {
      fold: FunctionReference<
        "mutation",
        "internal",
        { documentId: Id<"editorDocuments"> },
        { folded: number; skipped: number }
      >;
    };
    prune: {
      sweep: FunctionReference<
        "mutation",
        "internal",
        { cursor: string | null },
        { deleted: number; done: boolean; scanned: number }
      >;
    };
  };
  emails: {
    digest: {
      delivery: {
        render: FunctionReference<
          "action",
          "internal",
          {
            counts: Array<{
              change:
                | "exam.starting"
                | "exam.reminder"
                | "grade.released"
                | "assignment.missed"
                | "assignment.published"
                | "forum.mentioned"
                | "comment.replied";
              count: number;
            }>;
            inboxUrl: string;
            locale: "en" | "id" | "de" | "ms";
            privacyPolicyUrl: string;
            termsOfServiceUrl: string;
            unsubscribeUrl: string;
          },
          { html: string; subject: string; text: string }
        >;
      };
      internal: {
        claim: FunctionReference<
          "mutation",
          "internal",
          {},
          Array<{
            address: string;
            input: {
              counts: Array<{
                change:
                  | "exam.starting"
                  | "exam.reminder"
                  | "grade.released"
                  | "assignment.missed"
                  | "assignment.published"
                  | "forum.mentioned"
                  | "comment.replied";
                count: number;
              }>;
              inboxUrl: string;
              locale: "en" | "id" | "de" | "ms";
              privacyPolicyUrl: string;
              termsOfServiceUrl: string;
              unsubscribeUrl: string;
            };
            key: string;
            recipient:
              | { _tag: "Account"; userId: Id<"users"> }
              | {
                  _tag: "Person";
                  personId: Id<"tenantPeople">;
                  tenantId: Id<"tenants">;
                }
              | { _tag: "Address"; address: string };
          }>
        >;
        enqueue: FunctionReference<
          "mutation",
          "internal",
          {
            messages: Array<{
              address: string;
              html: string;
              key: string;
              recipient:
                | { _tag: "Account"; userId: Id<"users"> }
                | {
                    _tag: "Person";
                    personId: Id<"tenantPeople">;
                    tenantId: Id<"tenants">;
                  }
                | { _tag: "Address"; address: string };
              subject: string;
              text: string;
            }>;
          },
          null
        >;
        send: FunctionReference<"action", "internal", {}, null>;
      };
    };
    invite: {
      delivery: {
        render: FunctionReference<
          "action",
          "internal",
          {
            locale: "en" | "id" | "de" | "ms";
            organisation: string;
            privacyPolicyUrl: string;
            signInUrl: string;
            termsOfServiceUrl: string;
            unsubscribeUrl: string;
          },
          { html: string; subject: string; text: string }
        >;
      };
      internal: {
        enqueueRendered: FunctionReference<
          "mutation",
          "internal",
          {
            html: string;
            inviteId: Id<"tenantInvites">;
            requestedAt: number;
            subject: string;
            text: string;
          },
          null
        >;
        readInput: FunctionReference<
          "query",
          "internal",
          { inviteId: Id<"tenantInvites">; locale: "en" | "id" | "de" | "ms" },
          {
            locale: "en" | "id" | "de" | "ms";
            organisation: string;
            privacyPolicyUrl: string;
            signInUrl: string;
            termsOfServiceUrl: string;
            unsubscribeUrl: string;
          } | null
        >;
      };
      workflow: {
        deliverInviteEmail: FunctionReference<
          "mutation",
          "internal",
          {
            args?: {
              inviteId: Id<"tenantInvites">;
              locale: "en" | "id" | "de" | "ms";
              requestedAt: number;
            };
            context?: any;
            docs?: "To call a workflow directly, nest its arguments: { args: { ...yourWorkflowArgs } }";
            generationNumber?: number;
            onComplete?: string;
            startAsync?: boolean;
            workflowId?: string;
          },
          | string
          | {
              kind: "complete";
              runResult:
                | { kind: "success"; returnValue: null }
                | { error: string; errorData?: any; kind: "failed" }
                | { kind: "canceled" };
            }
        >;
        finishInviteEmail: FunctionReference<
          "mutation",
          "internal",
          {
            context: { inviteId: Id<"tenantInvites"> };
            result:
              | { kind: "success"; returnValue: any }
              | { error: string; errorData?: any; kind: "failed" }
              | { kind: "canceled" };
            workflowId: string;
          },
          null
        >;
      };
    };
    notice: {
      delivery: {
        render: FunctionReference<
          "action",
          "internal",
          {
            inputs: Array<{
              classUrl: string;
              locale: "en" | "id" | "de" | "ms";
              privacyPolicyUrl: string;
              termsOfServiceUrl: string;
              unsubscribeUrl: string;
            }>;
          },
          Array<{ html: string; subject: string; text: string }>
        >;
      };
      internal: {
        enqueue: FunctionReference<
          "mutation",
          "internal",
          {
            messages: Array<{
              email: string;
              html: string;
              personId: Id<"tenantPeople">;
              subject: string;
              text: string;
            }>;
            postId: Id<"classroomPosts">;
            tenantId: Id<"tenants">;
          },
          null
        >;
        readInput: FunctionReference<
          "query",
          "internal",
          {
            postId: Id<"classroomPosts">;
            recipients: Array<Id<"tenantPeople">>;
          },
          {
            addresses: Array<{
              email: string;
              input: {
                classUrl: string;
                locale: "en" | "id" | "de" | "ms";
                privacyPolicyUrl: string;
                termsOfServiceUrl: string;
                unsubscribeUrl: string;
              };
              personId: Id<"tenantPeople">;
            }>;
            tenantId: Id<"tenants">;
          } | null
        >;
        send: FunctionReference<
          "action",
          "internal",
          {
            postId: Id<"classroomPosts">;
            recipients: Array<Id<"tenantPeople">>;
          },
          null
        >;
      };
    };
    retention: {
      cleanupRetainedEmailData: FunctionReference<
        "mutation",
        "internal",
        {},
        null
      >;
    };
    welcome: {
      delivery: {
        sendWelcomeEmail: FunctionReference<
          "action",
          "internal",
          { intentId: Id<"welcomeEmailIntents"> },
          null
        >;
      };
      internal: {
        enqueueRenderedWelcome: FunctionReference<
          "mutation",
          "internal",
          {
            html: string;
            intentId: Id<"welcomeEmailIntents">;
            subject: string;
            text: string;
          },
          null
        >;
        readIntentInput: FunctionReference<
          "query",
          "internal",
          { intentId: Id<"welcomeEmailIntents"> },
          null | {
            continueUrl: string;
            locale: "en" | "id" | "de" | "ms";
            privacyPolicyUrl: string;
            termsOfServiceUrl: string;
            unsubscribeUrl: string;
          }
        >;
      };
      reconciliation: {
        reconcileWelcomeIntentLifecycle: FunctionReference<
          "mutation",
          "internal",
          { cursor: null | string; phase: "scheduled" | "enqueued" },
          null
        >;
      };
      workflow: {
        deliverWelcomeEmail: FunctionReference<
          "mutation",
          "internal",
          {
            args?: { intentId: Id<"welcomeEmailIntents"> };
            context?: any;
            docs?: "To call a workflow directly, nest its arguments: { args: { ...yourWorkflowArgs } }";
            generationNumber?: number;
            onComplete?: string;
            startAsync?: boolean;
            workflowId?: string;
          },
          | string
          | {
              kind: "complete";
              runResult:
                | { kind: "success"; returnValue: null }
                | { error: string; errorData?: any; kind: "failed" }
                | { kind: "canceled" };
            }
        >;
      };
    };
  };
  exams: {
    assets: {
      commit: FunctionReference<
        "mutation",
        "internal",
        {
          byteSize: number;
          contentType: "image/png" | "image/jpeg" | "image/webp" | "image/gif";
          examId: Id<"exams">;
          fileId: Id<"bucketFiles">;
          height: number;
          userId: Id<"users">;
          width: number;
        },
        { id: Id<"examAssets"> }
      >;
      commitAudio: FunctionReference<
        "mutation",
        "internal",
        {
          byteSize: number;
          contentType: "audio/mp4" | "audio/mpeg" | "audio/ogg" | "audio/wav";
          examId: Id<"exams">;
          fileId: Id<"bucketFiles">;
          userId: Id<"users">;
        },
        { id: Id<"examAudio"> }
      >;
      sweep: FunctionReference<
        "mutation",
        "internal",
        { examId: Id<"exams"> },
        { done: boolean }
      >;
    };
    reads: {
      discard: FunctionReference<
        "mutation",
        "internal",
        { images: Array<Id<"bucketFiles">> },
        {}
      >;
      pictures: FunctionReference<
        "query",
        "internal",
        { assets: Array<Id<"examAssets">>; examId: Id<"exams"> },
        Array<{ fileId: Id<"bucketFiles"> }>
      >;
    };
    seed: {
      answers: FunctionReference<
        "query",
        "internal",
        {
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            attempt: Id<"examAttempts">;
            question: Id<"examQuestions">;
            response:
              | Array<string>
              | { text: string }
              | { pairs: Array<{ source: string; target: string }> }
              | { cells: Array<{ column: string; statement: string }> };
            version: number;
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        }
      >;
      load: FunctionReference<
        "mutation",
        "internal",
        { questions: number; rooms: number; slug: string },
        {
          examId: Id<"exams">;
          sittings: Array<{
            id: Id<"examSittings">;
            room: string;
            token: string;
          }>;
        }
      >;
      seats: FunctionReference<
        "mutation",
        "internal",
        {
          kind: "student" | "proctor";
          seats: Array<{ key: string; name: string; token: string }>;
          slug: string;
        },
        Array<Id<"users">>
      >;
      sitting: FunctionReference<
        "mutation",
        "internal",
        {
          crowd?: number;
          email: string;
          essay?: boolean;
          prose?: boolean;
          slug: string;
          templates?: boolean;
          upcoming?: boolean;
        },
        {
          examId: Id<"exams">;
          sittingId: Id<"examSittings">;
          title: string;
          token: string;
        }
      >;
    };
    sittings: {
      timers: {
        closeAttempt: FunctionReference<
          "mutation",
          "internal",
          { attemptId: Id<"examAttempts"> },
          null
        >;
        closeDue: FunctionReference<
          "mutation",
          "internal",
          { atDeadline: "closesAt" | "now"; sittingId: Id<"examSittings"> },
          null
        >;
        open: FunctionReference<
          "mutation",
          "internal",
          { sittingId: Id<"examSittings"> },
          null
        >;
        submit: FunctionReference<
          "mutation",
          "internal",
          { attemptId: Id<"examAttempts"> },
          null
        >;
        sweep: FunctionReference<"mutation", "internal", {}, null>;
      };
    };
  };
  guardians: {
    seed: {
      account: FunctionReference<
        "mutation",
        "internal",
        { email: string; nisn: string; slug: string },
        { password: string; userId: Id<"users"> }
      >;
    };
  };
  identity: {
    seed: {
      card: FunctionReference<
        "mutation",
        "internal",
        { slug: string },
        { code: string; loginName: string }
      >;
    };
  };
  insight: {
    calibration: {
      run: FunctionReference<
        "mutation",
        "internal",
        {
          count: number;
          cursor: string | null;
          errors: number;
          reached: number;
        },
        null
      >;
    };
    drafts: {
      finish: FunctionReference<
        "mutation",
        "internal",
        { draftId: Id<"insightDrafts">; text: string | null },
        null
      >;
      source: FunctionReference<
        "query",
        "internal",
        { draftId: Id<"insightDrafts"> },
        {
          claim:
            | { kind: "member"; tenantId: Id<"tenants">; userId: Id<"users"> }
            | { kind: "school"; tenantId: Id<"tenants"> }
            | { kind: "learner"; userId: Id<"users"> }
            | { kind: "nakafa" };
          kktp: number;
          locale: "en" | "id" | "de" | "ms";
          skills: Array<{
            competency: string;
            earned: number;
            observations: number;
            possible: number;
            rating: number;
          }>;
        }
      >;
      write: FunctionReference<
        "action",
        "internal",
        { draftId: Id<"insightDrafts"> },
        null
      >;
    };
    observe: {
      run: FunctionReference<
        "mutation",
        "internal",
        { after: Id<"tenantPeople"> | null; sittingId: Id<"examSittings"> },
        null
      >;
    };
    retention: {
      run: FunctionReference<
        "mutation",
        "internal",
        { periodId: Id<"tenantPeriods"> },
        null
      >;
    };
  };
  integrations: {
    devices: {
      poll: FunctionReference<
        "mutation",
        "internal",
        { deviceCode: string },
        | { expiresIn: number; outcome: "issued"; token: string }
        | { outcome: "pending" | "slow_down" | "denied" | "expired" }
      >;
      start: FunctionReference<
        "mutation",
        "internal",
        { slug: string },
        | {
            deviceCode: string;
            expiresIn: number;
            interval: number;
            outcome: "started";
            userCode: string;
            verificationUri: string;
          }
        | { outcome: "unknown" }
      >;
      sweep: FunctionReference<"mutation", "internal", {}, null>;
    };
    hooks: {
      deliver: FunctionReference<
        "action",
        "internal",
        { deliveryId: Id<"integrationDeliveries"> },
        null
      >;
      prepare: FunctionReference<
        "query",
        "internal",
        { deliveryId: Id<"integrationDeliveries"> },
        | {
            attempt: number;
            body: string;
            event: Id<"journalEntries">;
            outcome: "send";
            secret: string;
            type: string;
            url: string;
          }
        | { outcome: "drop"; reason: "access" | "revoked" }
        | { outcome: "settled" }
      >;
      prune: FunctionReference<"mutation", "internal", {}, null>;
      run: FunctionReference<
        "mutation",
        "internal",
        { webhookId: Id<"integrationWebhooks"> },
        null
      >;
      settle: FunctionReference<
        "mutation",
        "internal",
        {
          deliveryId: Id<"integrationDeliveries">;
          outcome:
            | { code: number; ms: number; status: "delivered" }
            | {
                code: number | null;
                ms: number;
                reason: "address" | "deadline" | "network" | "status";
                status: "failed";
              }
            | { reason: "access" | "revoked"; status: "dropped" };
        },
        null
      >;
      sweep: FunctionReference<
        "mutation",
        "internal",
        { cursor: string | null },
        null
      >;
    };
    reads: {
      changes: FunctionReference<
        "query",
        "internal",
        {
          clientId: Id<"integrationClients">;
          cursor: string | null;
          numItems: number;
        },
        | {
            data: Array<{
              change: Record<
                string,
                | boolean
                | number
                | null
                | string
                | Record<string, boolean | number | null | string>
              >;
              id: string;
              occurredAt: string;
              subject: { id: string; kind: string };
              type: string;
            }>;
            next: string | null;
            outcome: "page";
          }
        | { outcome: "forbidden" }
      >;
      cohorts: FunctionReference<
        "query",
        "internal",
        {
          clientId: Id<"integrationClients">;
          cursor: string | null;
          numItems: number;
          period: string;
        },
        | {
            data: Array<{
              grade: number;
              id: string;
              name: string;
              periodId: string;
              status: string;
            }>;
            next: string | null;
            outcome: "page";
          }
        | { outcome: "forbidden" }
      >;
      grades: FunctionReference<
        "query",
        "internal",
        {
          clientId: Id<"integrationClients">;
          cursor: string | null;
          numItems: number;
          period: string;
        },
        | {
            data: Array<{
              classId: string;
              id: string;
              periodId: string;
              personId: string;
              releasedAt: number;
              value: number;
            }>;
            next: string | null;
            outcome: "page";
          }
        | { outcome: "forbidden" }
      >;
      people: FunctionReference<
        "query",
        "internal",
        {
          clientId: Id<"integrationClients">;
          cursor: string | null;
          numItems: number;
          status: "active" | "suspended" | "removed";
        },
        | {
            data: Array<{
              account: "claimed" | "unclaimed";
              id: string;
              name: string;
              status: string;
            }>;
            next: string | null;
            outcome: "page";
          }
        | { outcome: "forbidden" }
      >;
      periods: FunctionReference<
        "query",
        "internal",
        { clientId: Id<"integrationClients"> },
        | {
            data: Array<{
              end: string;
              id: string;
              name: string;
              start: string;
              status: string;
              unitId: string;
            }>;
            next: string | null;
            outcome: "page";
          }
        | { outcome: "forbidden" }
      >;
      placements: FunctionReference<
        "query",
        "internal",
        {
          clientId: Id<"integrationClients">;
          cursor: string | null;
          numItems: number;
          period: string;
        },
        | {
            data: Array<{
              cohortId: string;
              periodId: string;
              personId: string;
            }>;
            next: string | null;
            outcome: "page";
          }
        | { outcome: "forbidden" }
      >;
    };
    tokens: {
      check: FunctionReference<
        "mutation",
        "internal",
        { resource: "api" | "mcp"; token: string },
        | { clientId: Id<"integrationClients">; outcome: "allowed" }
        | { outcome: "unauthorized" }
        | { outcome: "limited"; retryAfter: number }
      >;
      issue: FunctionReference<
        "mutation",
        "internal",
        { clientId: string; resource?: string; secret: string },
        | { expiresIn: number; outcome: "issued"; token: string }
        | { error: "invalid_client" | "invalid_target"; outcome: "refused" }
      >;
      sweep: FunctionReference<"mutation", "internal", {}, null>;
    };
    writes: {
      enterGrade: FunctionReference<
        "mutation",
        "internal",
        {
          classId: string;
          clientId: Id<"integrationClients">;
          personId: string;
          value: number;
        },
        | { grade: { id: string; value: number }; outcome: "entered" }
        | { outcome: "forbidden" }
        | { outcome: "notPlaced" }
        | { outcome: "released" }
      >;
      importRoster: FunctionReference<
        "mutation",
        "internal",
        {
          clientId: Id<"integrationClients">;
          digest: string;
          key: string;
          period: string;
          rows: Array<{ cohortName?: string; name: string; nisn: string }>;
        },
        | {
            outcome: "applied";
            summary: { added: number; changed: number; skipped: number };
          }
        | { outcome: "forbidden" }
        | { outcome: "conflict" }
      >;
      sweep: FunctionReference<"mutation", "internal", {}, null>;
    };
  };
  nina: {
    brief: {
      read: FunctionReference<
        "query",
        "internal",
        {
          chatId: Id<"chats">;
          now: number;
          order: number;
          promptMessageId: string;
          topics: Array<string>;
          userId: Id<"users">;
        },
        {
          calendar: boolean;
          learner: {
            paused: boolean;
            portrait?: string;
            profile: {
              focus?: "learning" | "tryout";
              region?:
                | "indonesia"
                | "malaysia"
                | "singapore"
                | "united-kingdom"
                | "germany"
                | "united-states"
                | "international";
              tryout?: {
                correct: number;
                exam: string;
                finishedAt: number;
                score: number;
                sections: Array<{
                  correct: number;
                  key: string;
                  total: number;
                }>;
                set: string;
                status: "provisional" | "official";
                total: number;
              };
              tryoutCountry?: string;
            };
            recalled: Array<{
              confirmedAt: number;
              id: Id<"ninaMemories">;
              kind?: "level" | "goal" | "style" | "struggle" | "situation";
              text: string;
              title?: string;
            }>;
          };
          summary: { text: string; throughOrder: number } | null;
          uncovered: Array<{ order: number; retryOf?: number }>;
        }
      >;
    };
    documents: {
      run: FunctionReference<
        "action",
        "internal",
        { turnId: Id<"ninaTurns"> },
        null
      >;
    };
    focus: {
      read: FunctionReference<
        "query",
        "internal",
        { turnId: Id<"ninaTurns"> },
        {
          answer: string;
          explanation: string;
          question: string;
          questionLanguage: string;
          questionOrder: number;
          result:
            | "not answered"
            | "answered correctly"
            | "answered incorrectly"
            | "answered, awaiting grading";
        } | null
      >;
    };
    judgment: {
      measure: FunctionReference<
        "action",
        "internal",
        {
          names: Array<"lasting" | "ownNote" | "private">;
          texts: Array<string>;
        },
        | {
            judgments: Record<
              string,
              { instructions: string; threshold: number }
            >;
            kind: "measured";
            rows: Array<
              | { probabilities: Record<string, number> }
              | { failure: { reason: string; status?: number; type?: string } }
            >;
          }
        | {
            failure: { _tag: "GatewayConfigurationError"; message: string };
            kind: "failed";
          }
      >;
    };
    lifecycle: {
      abandon: FunctionReference<
        "mutation",
        "internal",
        { turnId: Id<"ninaTurns"> },
        null
      >;
      claim: FunctionReference<
        "mutation",
        "internal",
        { turnId: Id<"ninaTurns"> },
        | {
            _creationTime: number;
            _id: Id<"ninaTurns">;
            cancelRequestedAt?: number;
            chatId: Id<"chats">;
            credits: number;
            creditsResetAt: number;
            fingerprint: string;
            history?: { tokens: number; turns: number; unread?: number };
            lots?: Array<{ credits: number; lotId: Id<"creditLots"> }>;
            order: number;
            page: {
              locale: "en" | "id" | "de" | "ms";
              needsFetch: boolean;
              nina: {
                focus?: {
                  attemptId: Id<"tryoutAttempts">;
                  kind: "tryout-question";
                  placementId: Id<"tryoutAttemptPlacements">;
                  questionOrder: number;
                  sectionKey: string;
                };
                learning: {
                  assetId?: string;
                  locale: "en" | "id" | "de" | "ms";
                  materialKey?: string;
                  section?: string;
                  slug: string;
                  sourcePath?: string;
                  title?: string;
                  url: string;
                  verified: boolean;
                };
                placement?: {
                  mode: "placement";
                  nodeKey: string;
                  parentHref: string;
                  parentTitle: string;
                  programKey: string;
                };
                tools: {
                  allowPageFetch: boolean;
                  evidenceScope: "verified-page" | "general-learning";
                };
              };
              slug: string;
            };
            phase: "active";
            planCreditGrantId?: Id<"creditTransactions">;
            pool?: { day: string; month: string; tenantId: Id<"tenants"> };
            promptMessageId: string;
            promptedAt?: number;
            remembered?: number;
            requestId: string;
            retryOf?: number;
            state:
              { status: "queued" } | { startedAt: number; status: "running" };
            suggestions?: Array<string>;
            threadId: string;
            timing?: {
              claimedMs?: number;
              progressMs?: number;
              readyMs?: number;
              tokenMs?: number;
            };
            tokens?: { input?: number; output?: number; total?: number };
            transactionId: Id<"creditTransactions">;
            usage: Array<{
              agent:
                | "nina"
                | "nakafa"
                | "research"
                | "math"
                | "math-repair"
                | "suggestions"
                | "title"
                | "nina-repair"
                | "memory";
              cached?: number;
              calls: number;
              cost?: number;
              input: number;
              model: string;
              output: number;
              provider: string;
              reasoning?: number;
            }>;
            user: {
              curriculumPreference?: {
                program: { key: string; title: string };
              };
              role?: "teacher" | "student" | "parent" | "administrator";
            };
            userId: Id<"users">;
          }
        | {
            _creationTime: number;
            _id: Id<"ninaTurns">;
            chatId: Id<"chats">;
            credits?: number;
            fingerprint?: string;
            history?: { tokens: number; turns: number; unread?: number };
            order: number;
            page?: {
              locale: "en" | "id" | "de" | "ms";
              needsFetch: boolean;
              nina: {
                focus?: {
                  attemptId: Id<"tryoutAttempts">;
                  kind: "tryout-question";
                  placementId: Id<"tryoutAttemptPlacements">;
                  questionOrder: number;
                  sectionKey: string;
                };
                learning: {
                  assetId?: string;
                  locale: "en" | "id" | "de" | "ms";
                  materialKey?: string;
                  section?: string;
                  slug: string;
                  sourcePath?: string;
                  title?: string;
                  url: string;
                  verified: boolean;
                };
                placement?: {
                  mode: "placement";
                  nodeKey: string;
                  parentHref: string;
                  parentTitle: string;
                  programKey: string;
                };
                tools: {
                  allowPageFetch: boolean;
                  evidenceScope: "verified-page" | "general-learning";
                };
              };
              slug: string;
            };
            phase: "settled";
            promptMessageId: string;
            promptedAt?: number;
            remembered?: number;
            requestId?: string;
            retryOf?: number;
            sealAttempts?: number;
            sealFailedAt?: number;
            sealHold?:
              | "accountDeleted"
              | "chatDeleted"
              | "failedAttempts"
              | "promptMissing";
            sealedAt?: number;
            state:
              | { finishedAt: number; status: "complete" }
              | {
                  finishedAt: number;
                  reason?:
                    | "provider-busy"
                    | "provider-unavailable"
                    | "service-configuration"
                    | "request-rejected"
                    | "input-too-large"
                    | "response-timeout"
                    | "content-blocked"
                    | "response-limit"
                    | "interrupted"
                    | "unknown";
                  status: "failed";
                }
              | { finishedAt: number; status: "cancelled" };
            suggestions?: Array<string>;
            threadId: string;
            timing?: {
              claimedMs?: number;
              progressMs?: number;
              readyMs?: number;
              tokenMs?: number;
            };
            tokens?: { input?: number; output?: number; total?: number };
            transactionId?: Id<"creditTransactions">;
            usage: Array<{
              agent:
                | "nina"
                | "nakafa"
                | "research"
                | "math"
                | "math-repair"
                | "suggestions"
                | "title"
                | "nina-repair"
                | "memory";
              cached?: number;
              calls: number;
              cost?: number;
              input: number;
              model: string;
              output: number;
              provider: string;
              reasoning?: number;
            }>;
            user?: {
              curriculumPreference?: {
                program: { key: string; title: string };
              };
              role?: "teacher" | "student" | "parent" | "administrator";
            };
            userId: Id<"users">;
          }
        | null
      >;
      expire: FunctionReference<
        "mutation",
        "internal",
        { turnId: Id<"ninaTurns"> },
        null
      >;
      presentation: FunctionReference<
        "query",
        "internal",
        { turnId: Id<"ninaTurns"> },
        | {
            _creationTime: number;
            _id: Id<"ninaTurns">;
            cancelRequestedAt?: number;
            chatId: Id<"chats">;
            credits: number;
            creditsResetAt: number;
            fingerprint: string;
            history?: { tokens: number; turns: number; unread?: number };
            lots?: Array<{ credits: number; lotId: Id<"creditLots"> }>;
            order: number;
            page: {
              locale: "en" | "id" | "de" | "ms";
              needsFetch: boolean;
              nina: {
                focus?: {
                  attemptId: Id<"tryoutAttempts">;
                  kind: "tryout-question";
                  placementId: Id<"tryoutAttemptPlacements">;
                  questionOrder: number;
                  sectionKey: string;
                };
                learning: {
                  assetId?: string;
                  locale: "en" | "id" | "de" | "ms";
                  materialKey?: string;
                  section?: string;
                  slug: string;
                  sourcePath?: string;
                  title?: string;
                  url: string;
                  verified: boolean;
                };
                placement?: {
                  mode: "placement";
                  nodeKey: string;
                  parentHref: string;
                  parentTitle: string;
                  programKey: string;
                };
                tools: {
                  allowPageFetch: boolean;
                  evidenceScope: "verified-page" | "general-learning";
                };
              };
              slug: string;
            };
            phase: "active";
            planCreditGrantId?: Id<"creditTransactions">;
            pool?: { day: string; month: string; tenantId: Id<"tenants"> };
            promptMessageId: string;
            promptedAt?: number;
            remembered?: number;
            requestId: string;
            retryOf?: number;
            state:
              { status: "queued" } | { startedAt: number; status: "running" };
            suggestions?: Array<string>;
            threadId: string;
            timing?: {
              claimedMs?: number;
              progressMs?: number;
              readyMs?: number;
              tokenMs?: number;
            };
            tokens?: { input?: number; output?: number; total?: number };
            transactionId: Id<"creditTransactions">;
            usage: Array<{
              agent:
                | "nina"
                | "nakafa"
                | "research"
                | "math"
                | "math-repair"
                | "suggestions"
                | "title"
                | "nina-repair"
                | "memory";
              cached?: number;
              calls: number;
              cost?: number;
              input: number;
              model: string;
              output: number;
              provider: string;
              reasoning?: number;
            }>;
            user: {
              curriculumPreference?: {
                program: { key: string; title: string };
              };
              role?: "teacher" | "student" | "parent" | "administrator";
            };
            userId: Id<"users">;
          }
        | {
            _creationTime: number;
            _id: Id<"ninaTurns">;
            chatId: Id<"chats">;
            credits?: number;
            fingerprint?: string;
            history?: { tokens: number; turns: number; unread?: number };
            order: number;
            page?: {
              locale: "en" | "id" | "de" | "ms";
              needsFetch: boolean;
              nina: {
                focus?: {
                  attemptId: Id<"tryoutAttempts">;
                  kind: "tryout-question";
                  placementId: Id<"tryoutAttemptPlacements">;
                  questionOrder: number;
                  sectionKey: string;
                };
                learning: {
                  assetId?: string;
                  locale: "en" | "id" | "de" | "ms";
                  materialKey?: string;
                  section?: string;
                  slug: string;
                  sourcePath?: string;
                  title?: string;
                  url: string;
                  verified: boolean;
                };
                placement?: {
                  mode: "placement";
                  nodeKey: string;
                  parentHref: string;
                  parentTitle: string;
                  programKey: string;
                };
                tools: {
                  allowPageFetch: boolean;
                  evidenceScope: "verified-page" | "general-learning";
                };
              };
              slug: string;
            };
            phase: "settled";
            promptMessageId: string;
            promptedAt?: number;
            remembered?: number;
            requestId?: string;
            retryOf?: number;
            sealAttempts?: number;
            sealFailedAt?: number;
            sealHold?:
              | "accountDeleted"
              | "chatDeleted"
              | "failedAttempts"
              | "promptMissing";
            sealedAt?: number;
            state:
              | { finishedAt: number; status: "complete" }
              | {
                  finishedAt: number;
                  reason?:
                    | "provider-busy"
                    | "provider-unavailable"
                    | "service-configuration"
                    | "request-rejected"
                    | "input-too-large"
                    | "response-timeout"
                    | "content-blocked"
                    | "response-limit"
                    | "interrupted"
                    | "unknown";
                  status: "failed";
                }
              | { finishedAt: number; status: "cancelled" };
            suggestions?: Array<string>;
            threadId: string;
            timing?: {
              claimedMs?: number;
              progressMs?: number;
              readyMs?: number;
              tokenMs?: number;
            };
            tokens?: { input?: number; output?: number; total?: number };
            transactionId?: Id<"creditTransactions">;
            usage: Array<{
              agent:
                | "nina"
                | "nakafa"
                | "research"
                | "math"
                | "math-repair"
                | "suggestions"
                | "title"
                | "nina-repair"
                | "memory";
              cached?: number;
              calls: number;
              cost?: number;
              input: number;
              model: string;
              output: number;
              provider: string;
              reasoning?: number;
            }>;
            user?: {
              curriculumPreference?: {
                program: { key: string; title: string };
              };
              role?: "teacher" | "student" | "parent" | "administrator";
            };
            userId: Id<"users">;
          }
        | null
      >;
      recover: FunctionReference<
        "mutation",
        "internal",
        {
          failure?:
            | "provider-busy"
            | "provider-unavailable"
            | "service-configuration"
            | "request-rejected"
            | "input-too-large"
            | "response-timeout"
            | "content-blocked"
            | "response-limit"
            | "interrupted"
            | "unknown";
          history?: { tokens: number; turns: number; unread?: number };
          timing?: {
            claimedMs?: number;
            progressMs?: number;
            readyMs?: number;
            tokenMs?: number;
          };
          turnId: Id<"ninaTurns">;
        },
        null
      >;
      sweep: FunctionReference<
        "mutation",
        "internal",
        { resume?: { before: number; cursor: string } },
        null
      >;
    };
    memory: {
      capture: FunctionReference<
        "mutation",
        "internal",
        {
          candidates: Array<
            | {
                kind: "situation";
                known?: number;
                quote: string;
                text: string;
                until: string;
              }
            | {
                kind: "level" | "goal" | "style" | "struggle";
                known?: number;
                quote: string;
                text: string;
              }
          >;
          seen: Array<{ confirmedAt: number; id: Id<"ninaMemories"> }>;
          topics: Array<string>;
          turnId: Id<"ninaTurns">;
          userId: Id<"users">;
        },
        number
      >;
      drain: FunctionReference<
        "mutation",
        "internal",
        { through: number; userId: Id<"users"> },
        number
      >;
      expire: FunctionReference<"mutation", "internal", {}, number>;
      known: FunctionReference<
        "query",
        "internal",
        {
          message: string;
          now: number;
          topics: Array<string>;
          userId: Id<"users">;
        },
        {
          known: Array<{
            confirmedAt: number;
            id: Id<"ninaMemories">;
            kind?: "level" | "goal" | "style" | "struggle" | "situation";
            text: string;
            title?: string;
          }>;
          profile: {
            focus?: "learning" | "tryout";
            region?:
              | "indonesia"
              | "malaysia"
              | "singapore"
              | "united-kingdom"
              | "germany"
              | "united-states"
              | "international";
            tryout?: {
              correct: number;
              exam: string;
              finishedAt: number;
              score: number;
              sections: Array<{ correct: number; key: string; total: number }>;
              set: string;
              status: "provisional" | "official";
              total: number;
            };
            tryoutCountry?: string;
          };
        }
      >;
      lookup: FunctionReference<
        "query",
        "internal",
        { now: number; query: string; userId: Id<"users"> },
        {
          memories: Array<{
            confirmedAt: number;
            id: Id<"ninaMemories">;
            kind?: "level" | "goal" | "style" | "struggle" | "situation";
            text: string;
            title?: string;
          }>;
          paused: boolean;
        }
      >;
      paused: FunctionReference<
        "query",
        "internal",
        { userId: Id<"users"> },
        boolean
      >;
      purge: FunctionReference<
        "mutation",
        "internal",
        { id: Id<"ninaMemoryRestores"> },
        null
      >;
    };
    phase: {
      halted: FunctionReference<
        "query",
        "internal",
        { turnId: Id<"ninaTurns"> },
        boolean
      >;
    };
    portrait: {
      build: {
        run: FunctionReference<
          "action",
          "internal",
          { userId: Id<"users"> },
          null
        >;
      };
      claim: FunctionReference<
        "mutation",
        "internal",
        { userId: Id<"users"> },
        {
          memories: Array<{
            confirmedAt: number;
            id: Id<"ninaMemories">;
            kind?: "level" | "goal" | "style" | "struggle" | "situation";
            text: string;
            title?: string;
          }>;
          more: boolean;
          portrait?: string;
          reached: number;
          through: number;
        } | null
      >;
      save: FunctionReference<
        "mutation",
        "internal",
        {
          expected: number;
          memories: Array<{ confirmedAt: number; id: Id<"ninaMemories"> }>;
          more: boolean;
          reached: number;
          text?: string;
          usage?: { input: number; output: number };
          userId: Id<"users">;
        },
        boolean
      >;
    };
    presentation: {
      save: FunctionReference<
        "mutation",
        "internal",
        {
          suggestions?: Array<string>;
          title?: string;
          turnId: Id<"ninaTurns">;
        },
        null
      >;
    };
    response: {
      present: FunctionReference<
        "action",
        "internal",
        { turnId: Id<"ninaTurns"> },
        null
      >;
      run: FunctionReference<
        "action",
        "internal",
        { turnId: Id<"ninaTurns"> },
        null
      >;
    };
    sealed: {
      candidates: FunctionReference<
        "query",
        "internal",
        { cursor: string | null; numItems: number },
        { continueCursor: string; ids: Array<Id<"ninaTurns">>; isDone: boolean }
      >;
      drain: FunctionReference<"action", "internal", { budget: number }, null>;
      message: FunctionReference<
        "query",
        "internal",
        { messageId: string; owner: Id<"users"> },
        any | null
      >;
      recordFailure: FunctionReference<
        "mutation",
        "internal",
        { turnId: Id<"ninaTurns"> },
        { attempts: number; held: boolean } | null
      >;
      seal: FunctionReference<
        "mutation",
        "internal",
        { turnId: Id<"ninaTurns"> },
        { bytes: number }
      >;
      thread: FunctionReference<
        "query",
        "internal",
        {
          excludeToolMessages?: boolean;
          owner: Id<"users">;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
          statuses?: Array<"failed" | "pending" | "success">;
          threadId: string;
          upToAndIncludingMessageId?: string;
        },
        { continueCursor: string; isDone: boolean; page: Array<any> }
      >;
    };
    summaries: {
      anchor: FunctionReference<
        "query",
        "internal",
        { chatId: Id<"chats">; order: number },
        string | null
      >;
      asked: FunctionReference<
        "query",
        "internal",
        { before: number; chatId: Id<"chats">; questions: Array<number> },
        Array<{ order: number; retryOf?: number }>
      >;
      read: FunctionReference<
        "query",
        "internal",
        { chatId: Id<"chats"> },
        { text: string; throughOrder: number } | null
      >;
      save: FunctionReference<
        "mutation",
        "internal",
        {
          chatId: Id<"chats">;
          text?: string;
          throughOrder: number;
          usage: { input: number; output: number };
        },
        null
      >;
      uncovered: FunctionReference<
        "query",
        "internal",
        { before: number; chatId: Id<"chats">; through: number | null },
        Array<{ order: number; retryOf?: number }>
      >;
    };
    uploads: {
      complete: FunctionReference<
        "mutation",
        "internal",
        { fileId: Id<"bucketFiles">; uploadId: Id<"ninaUploads"> },
        null
      >;
      discard: FunctionReference<
        "mutation",
        "internal",
        { uploadId: Id<"ninaUploads"> },
        null
      >;
      reserve: FunctionReference<
        "mutation",
        "internal",
        { filename: string },
        Id<"ninaUploads">
      >;
    };
    usage: {
      record: FunctionReference<
        "mutation",
        "internal",
        {
          turnId: Id<"ninaTurns">;
          usage: {
            agent:
              | "nina"
              | "nakafa"
              | "research"
              | "math"
              | "math-repair"
              | "suggestions"
              | "title"
              | "nina-repair"
              | "memory";
            cached?: number;
            cost?: number;
            input: number;
            model: string;
            output: number;
            provider: string;
            reasoning?: number;
          };
        },
        null
      >;
    };
    waits: {
      summary: FunctionReference<
        "query",
        "internal",
        { count: number },
        {
          newest?: number;
          oldest?: number;
          read: number;
          statuses: {
            cancelled: number;
            complete: number;
            failed: number;
            open: number;
          };
          waits: Array<{
            max?: number;
            median?: number;
            min?: number;
            p90?: number;
            stage: "claimedMs" | "readyMs" | "progressMs" | "tokenMs";
            turns: number;
          }>;
        }
      >;
    };
  };
  notifications: {
    consume: {
      run: FunctionReference<
        "mutation",
        "internal",
        { tenantId: Id<"tenants"> },
        null
      >;
      sweep: FunctionReference<"mutation", "internal", {}, null>;
    };
    deliver: {
      forget: FunctionReference<
        "mutation",
        "internal",
        { endpoint: string },
        null
      >;
      notice: FunctionReference<
        "query",
        "internal",
        { notificationId: Id<"notifications"> },
        {
          payload: string;
          targets: Array<{ auth: string; endpoint: string; p256dh: string }>;
        } | null
      >;
      send: FunctionReference<
        "action",
        "internal",
        { notificationId: Id<"notifications"> },
        null
      >;
    };
    fanout: {
      run: FunctionReference<
        "mutation",
        "internal",
        {
          cursor: string | null;
          phase: "students" | "teachers";
          source:
            | { _tag: "mention"; messageId: Id<"classroomMessages"> }
            | { _tag: "post"; postId: Id<"classroomPosts"> }
            | { _tag: "task"; taskId: Id<"classroomTasks"> };
        },
        null
      >;
    };
    purge: {
      run: FunctionReference<
        "mutation",
        "internal",
        { personId: Id<"tenantPeople"> },
        null
      >;
    };
    read: {
      run: FunctionReference<
        "mutation",
        "internal",
        { cursor: string | null; personId: Id<"tenantPeople">; readAt: number },
        null
      >;
      runAccount: FunctionReference<
        "mutation",
        "internal",
        { cursor: string | null; readAt: number; userId: Id<"users"> },
        null
      >;
    };
    sittings: {
      run: FunctionReference<
        "mutation",
        "internal",
        {
          cursor: string | null;
          notice: "examStart" | "examGuardianReminder";
          sittingId: Id<"examSittings">;
        },
        null
      >;
    };
    tasks: {
      run: FunctionReference<
        "mutation",
        "internal",
        {
          cursor: string | null;
          notice: "taskDeadline" | "taskMissed";
          taskId: Id<"classroomTasks">;
        },
        null
      >;
    };
  };
  operators: {
    expiry: {
      sweep: FunctionReference<"mutation", "internal", {}, null>;
      visit: FunctionReference<
        "mutation",
        "internal",
        { visitId: Id<"tenantVisits"> },
        null
      >;
    };
    staff: {
      grant: FunctionReference<
        "mutation",
        "internal",
        { userId: Id<"users"> },
        {
          changedAt: number;
          grantedAt: number;
          id: Id<"operators">;
          status: "active" | "revoked";
          userId: Id<"users">;
        }
      >;
      revoke: FunctionReference<
        "mutation",
        "internal",
        { userId: Id<"users"> },
        {
          changedAt: number;
          grantedAt: number;
          id: Id<"operators">;
          status: "active" | "revoked";
          userId: Id<"users">;
        }
      >;
    };
  };
  posts: {
    cleanup: {
      cleanupDeletedPost: FunctionReference<
        "mutation",
        "internal",
        { postId: Id<"posts"> },
        null
      >;
    };
  };
  privacy: {
    recovery: {
      cleanupWorkflowStorage: FunctionReference<
        "mutation",
        "internal",
        { source: "account-deletion"; workflowId: string },
        null
      >;
      handleCleanupComplete: FunctionReference<
        "mutation",
        "internal",
        {
          context: { source: "account-deletion" };
          result:
            | { kind: "success"; returnValue: any }
            | { error: string; errorData?: any; kind: "failed" }
            | { kind: "canceled" };
          workflowId: string;
        },
        null
      >;
      retryCleanupWorkflow: FunctionReference<
        "mutation",
        "internal",
        { source: "account-deletion"; workflowId: string },
        null
      >;
    };
  };
  records: {
    draw: {
      letter: FunctionReference<
        "action",
        "internal",
        { letterId: Id<"graduationLetters"> },
        null
      >;
      report: FunctionReference<
        "action",
        "internal",
        { reportId: Id<"reportCards"> },
        null
      >;
    };
    letters: {
      lock: FunctionReference<
        "mutation",
        "internal",
        { fileId: Id<"bucketFiles">; letterId: Id<"graduationLetters"> },
        null
      >;
      printable: FunctionReference<
        "query",
        "internal",
        { letterId: Id<"graduationLetters"> },
        {
          average: number;
          cohort: string;
          date: string;
          decision: string;
          hash: string;
          head: string;
          locale: "en" | "id" | "de" | "ms";
          nip?: string;
          nisn: string;
          npsn: string;
          number: string;
          period: string;
          place: string;
          school: string;
          student: string;
          subjects: Array<{ subject: string; value: number }>;
          verifyUrl: string;
        }
      >;
    };
    prints: {
      lock: FunctionReference<
        "mutation",
        "internal",
        { fileId: Id<"bucketFiles">; reportId: Id<"reportCards"> },
        null
      >;
      printable: FunctionReference<
        "query",
        "internal",
        { reportId: Id<"reportCards"> },
        {
          approvedAt: number;
          cohort: string;
          hash: string;
          locale: "en" | "id" | "de" | "ms";
          note: string;
          period: string;
          school: string;
          student: string;
          subjects: Array<{
            band?: string;
            className: string;
            kktp: "reached" | "notReached";
            subject?: string;
            value: number;
          }>;
          verifyUrl: string;
        }
      >;
    };
    seed: {
      graduation: FunctionReference<
        "mutation",
        "internal",
        { email: string; slug: string },
        { cohort: string; cohortId: Id<"tenantCohorts"> }
      >;
    };
  };
  routes: {
    agent: {
      quota: {
        consume: FunctionReference<
          "mutation",
          "internal",
          { key: string },
          null
        >;
      };
    };
  };
  spend: {
    escrow: {
      fold: FunctionReference<"mutation", "internal", {}, null>;
      hold: FunctionReference<
        "mutation",
        "internal",
        {
          ceiling: number;
          claim:
            | { kind: "member"; tenantId: Id<"tenants">; userId: Id<"users"> }
            | { kind: "school"; tenantId: Id<"tenants"> }
            | { kind: "learner"; userId: Id<"users"> }
            | { kind: "nakafa" };
          work:
            | "chat"
            | "specialist"
            | "background"
            | "suggestion"
            | "presentation"
            | "import"
            | "decision"
            | "embedding"
            | "search"
            | "scrape";
        },
        { escrowId: Id<"vendorEscrows">; held: number }
      >;
      settle: FunctionReference<
        "mutation",
        "internal",
        { escrowId: Id<"vendorEscrows">; spent: number },
        null
      >;
    };
  };
  tenancy: {
    claims: {
      run: FunctionReference<
        "mutation",
        "internal",
        { cursor: string | null; userId: Id<"users"> },
        null
      >;
    };
    expiry: {
      invite: FunctionReference<
        "mutation",
        "internal",
        { inviteId: Id<"tenantInvites"> },
        null
      >;
      sweep: FunctionReference<"mutation", "internal", {}, null>;
    };
    holders: {
      schedule: FunctionReference<
        "mutation",
        "internal",
        { cursor: string | null; email: string },
        null
      >;
    };
    promotion: {
      run: {
        run: FunctionReference<
          "mutation",
          "internal",
          { actorId: Id<"tenantPeople">; promotionId: Id<"tenantPromotions"> },
          null
        >;
      };
    };
    provision: {
      invite: FunctionReference<
        "mutation",
        "internal",
        {
          email: string;
          locale: "en" | "id" | "de" | "ms";
          name: string;
          slug: string;
        },
        { invite: Id<"tenantInvites">; person: Id<"tenantPeople"> }
      >;
      open: FunctionReference<
        "mutation",
        "internal",
        {
          contract: {
            contentLicense: string;
            dpaVersion: string;
            modules: Array<"classes" | "exams" | "bank" | "grades" | "reports">;
            plan: "tenant" | "unit";
          };
          country: string;
          currency: string;
          kind: "school" | "foundation";
          name: string;
          owner: { email: string; name: string };
          slug: string;
          units: Array<{
            contentLanguage: "en" | "id" | "de" | "ms";
            level:
              | "paud"
              | "sd"
              | "mi"
              | "smp"
              | "mts"
              | "sma"
              | "ma"
              | "smk"
              | "slb"
              | "my-sk"
              | "my-smk"
              | "my-smka"
              | "my-form6"
              | "other";
            name: string;
            npsn?: string;
            timeZone: string;
          }>;
        },
        {
          invite: Id<"tenantInvites">;
          owner: Id<"tenantPeople">;
          tenant: Id<"tenants">;
          units: Array<Id<"tenantUnits">>;
        }
      >;
    };
    seed: {
      expired: FunctionReference<
        "mutation",
        "internal",
        { email: string; slug: string },
        null
      >;
      invitation: FunctionReference<
        "query",
        "internal",
        { invite: Id<"tenantInvites">; person: Id<"tenantPeople"> },
        boolean
      >;
      student: FunctionReference<
        "mutation",
        "internal",
        { email: string; slug: string },
        null
      >;
      teacher: FunctionReference<
        "mutation",
        "internal",
        {
          email: string;
          locale: "en" | "id" | "de" | "ms";
          name: string;
          slug: string;
        },
        { invite: Id<"tenantInvites">; person: Id<"tenantPeople"> }
      >;
    };
  };
  triggers: {
    chats: {
      cleanup: {
        cleanupDeletedChat: FunctionReference<
          "mutation",
          "internal",
          { chatId: Id<"chats"> },
          null
        >;
      };
    };
    comments: {
      cleanup: {
        cleanupDeletedComment: FunctionReference<
          "mutation",
          "internal",
          { commentId: Id<"comments"> },
          null
        >;
      };
    };
  };
  tryouts: {
    mutations: {
      expiry: {
        attempt: FunctionReference<
          "mutation",
          "internal",
          { attemptId: Id<"tryoutAttempts">; expiresAt: number },
          null
        >;
        section: FunctionReference<
          "mutation",
          "internal",
          { expiresAt: number; sectionAttemptId: Id<"tryoutSectionAttempts"> },
          null
        >;
        sweep: FunctionReference<"mutation", "internal", {}, null>;
      };
      repin: {
        page: FunctionReference<
          "mutation",
          "internal",
          {
            batchSize?: number;
            cursor?: string | null;
            fromSnapshotId: string;
            phase?: "attempts" | "sessions";
          },
          {
            cursor: string | null;
            done: boolean;
            phase: "attempts" | "sessions";
            repinnedAttempts: number;
            repinnedSessions: number;
            skippedAttempts: number;
            skippedSessions: number;
            targetSnapshotId: string;
          }
        >;
        run: FunctionReference<
          "action",
          "internal",
          { batchSize?: number; fromSnapshotId: string; maxPages?: number },
          {
            cursor: string | null;
            done: boolean;
            phase: "attempts" | "sessions";
            repinnedAttempts: number;
            repinnedSessions: number;
            skippedAttempts: number;
            skippedSessions: number;
            targetSnapshotId: string;
          }
        >;
      };
    };
    reminders: {
      delivery: {
        render: FunctionReference<
          "action",
          "internal",
          {
            continueUrl: string;
            hoursLeft: number;
            locale: "en" | "id" | "de" | "ms";
            privacyPolicyUrl: string;
            setTitle: string;
            termsOfServiceUrl: string;
            unsubscribeUrl: string;
            variant: "a" | "b";
          },
          { html: string; subject: string; text: string }
        >;
      };
      jobs: {
        email: FunctionReference<
          "action",
          "internal",
          {
            attemptId: Id<"tryoutAttempts">;
            expiresAt: number;
            setTitle: string;
          },
          null
        >;
        enqueueEmail: FunctionReference<
          "mutation",
          "internal",
          {
            attemptId: Id<"tryoutAttempts">;
            expiresAt: number;
            html: string;
            setTitle: string;
            subject: string;
            text: string;
            variant: "a" | "b";
          },
          null
        >;
        hour: FunctionReference<
          "mutation",
          "internal",
          {
            attemptId: Id<"tryoutAttempts">;
            expiresAt: number;
            setTitle: string;
          },
          null
        >;
        readEmail: FunctionReference<
          "query",
          "internal",
          {
            attemptId: Id<"tryoutAttempts">;
            expiresAt: number;
            setTitle: string;
          },
          | { _tag: "Skip" }
          | { _tag: "Later"; at: number }
          | {
              _tag: "Send";
              input: {
                continueUrl: string;
                hoursLeft: number;
                locale: "en" | "id" | "de" | "ms";
                privacyPolicyUrl: string;
                setTitle: string;
                termsOfServiceUrl: string;
                unsubscribeUrl: string;
                variant: "a" | "b";
              };
              userId: Id<"users">;
            }
        >;
      };
    };
  };
  vault: {
    keys: {
      rewrap: FunctionReference<"mutation", "internal", {}, number>;
    };
  };
};

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authGoogle: import("@convex-dev/auth/components/google/_generated/component.js").ComponentApi<"authGoogle">;
  authUsername: import("@convex-dev/auth/components/username/_generated/component.js").ComponentApi<"authUsername">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  nina: import("@convex-dev/agent/_generated/component.js").ComponentApi<"nina">;
  presence: import("@convex-dev/presence/_generated/component.js").ComponentApi<"presence">;
  agentRateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"agentRateLimiter">;
  workflow: import("@convex-dev/workflow/_generated/component.js").ComponentApi<"workflow">;
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
  posthog: import("@posthog/convex/_generated/component.js").ComponentApi<"posthog">;
  learningPopularityRankings: import("@convex-dev/aggregate/_generated/component.js").ComponentApi<"learningPopularityRankings">;
  tryoutSetRanks: import("@convex-dev/aggregate/_generated/component.js").ComponentApi<"tryoutSetRanks">;
};
