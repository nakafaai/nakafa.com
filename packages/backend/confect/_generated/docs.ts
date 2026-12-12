import type { Document } from "@confect/server";
import type schemaDefinition from "./schema";

/**
 * Decoded document from `agentClients`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type AgentClientsDoc = Document.Document<typeof schemaDefinition, "agentClients">;
/**
 * Decoded document from `agentCodes`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type AgentCodesDoc = Document.Document<typeof schemaDefinition, "agentCodes">;
/**
 * Decoded document from `agentGrants`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type AgentGrantsDoc = Document.Document<typeof schemaDefinition, "agentGrants">;
/**
 * Decoded document from `articleBuckets`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ArticleBucketsDoc = Document.Document<typeof schemaDefinition, "articleBuckets">;
/**
 * Decoded document from `articleCatalog`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ArticleCatalogDoc = Document.Document<typeof schemaDefinition, "articleCatalog">;
/**
 * Decoded document from `articleCategories`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ArticleCategoriesDoc = Document.Document<typeof schemaDefinition, "articleCategories">;
/**
 * Decoded document from `assessmentFlags`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type AssessmentFlagsDoc = Document.Document<typeof schemaDefinition, "assessmentFlags">;
/**
 * Decoded document from `assessmentRows`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type AssessmentRowsDoc = Document.Document<typeof schemaDefinition, "assessmentRows">;
/**
 * Decoded document from `billingAccounts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BillingAccountsDoc = Document.Document<typeof schemaDefinition, "billingAccounts">;
/**
 * Decoded document from `billingCheckouts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BillingCheckoutsDoc = Document.Document<typeof schemaDefinition, "billingCheckouts">;
/**
 * Decoded document from `billingCounters`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BillingCountersDoc = Document.Document<typeof schemaDefinition, "billingCounters">;
/**
 * Decoded document from `billingEvents`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BillingEventsDoc = Document.Document<typeof schemaDefinition, "billingEvents">;
/**
 * Decoded document from `billingGrants`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BillingGrantsDoc = Document.Document<typeof schemaDefinition, "billingGrants">;
/**
 * Decoded document from `billingInvoices`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BillingInvoicesDoc = Document.Document<typeof schemaDefinition, "billingInvoices">;
/**
 * Decoded document from `billingPayments`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BillingPaymentsDoc = Document.Document<typeof schemaDefinition, "billingPayments">;
/**
 * Decoded document from `billingSubscriptions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BillingSubscriptionsDoc = Document.Document<typeof schemaDefinition, "billingSubscriptions">;
/**
 * Decoded document from `bucketFiles`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BucketFilesDoc = Document.Document<typeof schemaDefinition, "bucketFiles">;
/**
 * Decoded document from `bucketUse`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type BucketUseDoc = Document.Document<typeof schemaDefinition, "bucketUse">;
/**
 * Decoded document from `chatShares`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ChatSharesDoc = Document.Document<typeof schemaDefinition, "chatShares">;
/**
 * Decoded document from `chats`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ChatsDoc = Document.Document<typeof schemaDefinition, "chats">;
/**
 * Decoded document from `classGrades`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassGradesDoc = Document.Document<typeof schemaDefinition, "classGrades">;
/**
 * Decoded document from `classTeachers`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassTeachersDoc = Document.Document<typeof schemaDefinition, "classTeachers">;
/**
 * Decoded document from `classes`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassesDoc = Document.Document<typeof schemaDefinition, "classes">;
/**
 * Decoded document from `classroomChannels`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomChannelsDoc = Document.Document<typeof schemaDefinition, "classroomChannels">;
/**
 * Decoded document from `classroomFileUse`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomFileUseDoc = Document.Document<typeof schemaDefinition, "classroomFileUse">;
/**
 * Decoded document from `classroomFolders`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomFoldersDoc = Document.Document<typeof schemaDefinition, "classroomFolders">;
/**
 * Decoded document from `classroomLibrary`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomLibraryDoc = Document.Document<typeof schemaDefinition, "classroomLibrary">;
/**
 * Decoded document from `classroomLibraryUploads`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomLibraryUploadsDoc = Document.Document<typeof schemaDefinition, "classroomLibraryUploads">;
/**
 * Decoded document from `classroomMessages`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomMessagesDoc = Document.Document<typeof schemaDefinition, "classroomMessages">;
/**
 * Decoded document from `classroomPassages`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomPassagesDoc = Document.Document<typeof schemaDefinition, "classroomPassages">;
/**
 * Decoded document from `classroomPostVotes`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomPostVotesDoc = Document.Document<typeof schemaDefinition, "classroomPostVotes">;
/**
 * Decoded document from `classroomPosts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomPostsDoc = Document.Document<typeof schemaDefinition, "classroomPosts">;
/**
 * Decoded document from `classroomReads`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomReadsDoc = Document.Document<typeof schemaDefinition, "classroomReads">;
/**
 * Decoded document from `classroomScheduled`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomScheduledDoc = Document.Document<typeof schemaDefinition, "classroomScheduled">;
/**
 * Decoded document from `classroomStars`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomStarsDoc = Document.Document<typeof schemaDefinition, "classroomStars">;
/**
 * Decoded document from `classroomSubmissions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomSubmissionsDoc = Document.Document<typeof schemaDefinition, "classroomSubmissions">;
/**
 * Decoded document from `classroomTallies`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomTalliesDoc = Document.Document<typeof schemaDefinition, "classroomTallies">;
/**
 * Decoded document from `classroomTasks`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomTasksDoc = Document.Document<typeof schemaDefinition, "classroomTasks">;
/**
 * Decoded document from `classroomThreads`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomThreadsDoc = Document.Document<typeof schemaDefinition, "classroomThreads">;
/**
 * Decoded document from `classroomUploads`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ClassroomUploadsDoc = Document.Document<typeof schemaDefinition, "classroomUploads">;
/**
 * Decoded document from `commentCounts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CommentCountsDoc = Document.Document<typeof schemaDefinition, "commentCounts">;
/**
 * Decoded document from `commentLikes`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CommentLikesDoc = Document.Document<typeof schemaDefinition, "commentLikes">;
/**
 * Decoded document from `commentReports`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CommentReportsDoc = Document.Document<typeof schemaDefinition, "commentReports">;
/**
 * Decoded document from `commentUploads`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CommentUploadsDoc = Document.Document<typeof schemaDefinition, "commentUploads">;
/**
 * Decoded document from `comments`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CommentsDoc = Document.Document<typeof schemaDefinition, "comments">;
/**
 * Decoded document from `connectorConnections`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ConnectorConnectionsDoc = Document.Document<typeof schemaDefinition, "connectorConnections">;
/**
 * Decoded document from `connectorEvents`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ConnectorEventsDoc = Document.Document<typeof schemaDefinition, "connectorEvents">;
/**
 * Decoded document from `connectorKeys`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ConnectorKeysDoc = Document.Document<typeof schemaDefinition, "connectorKeys">;
/**
 * Decoded document from `connectorLinks`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ConnectorLinksDoc = Document.Document<typeof schemaDefinition, "connectorLinks">;
/**
 * Decoded document from `connectorSecrets`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ConnectorSecretsDoc = Document.Document<typeof schemaDefinition, "connectorSecrets">;
/**
 * Decoded document from `connectorStates`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ConnectorStatesDoc = Document.Document<typeof schemaDefinition, "connectorStates">;
/**
 * Decoded document from `contentArtifactFacts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentArtifactFactsDoc = Document.Document<typeof schemaDefinition, "contentArtifactFacts">;
/**
 * Decoded document from `contentArtifacts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentArtifactsDoc = Document.Document<typeof schemaDefinition, "contentArtifacts">;
/**
 * Decoded document from `contentBindings`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentBindingsDoc = Document.Document<typeof schemaDefinition, "contentBindings">;
/**
 * Decoded document from `contentCompaction`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentCompactionDoc = Document.Document<typeof schemaDefinition, "contentCompaction">;
/**
 * Decoded document from `contentHeads`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentHeadsDoc = Document.Document<typeof schemaDefinition, "contentHeads">;
/**
 * Decoded document from `contentIndex`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentIndexDoc = Document.Document<typeof schemaDefinition, "contentIndex">;
/**
 * Decoded document from `contentItems`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentItemsDoc = Document.Document<typeof schemaDefinition, "contentItems">;
/**
 * Decoded document from `contentKeys`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentKeysDoc = Document.Document<typeof schemaDefinition, "contentKeys">;
/**
 * Decoded document from `contentModelBuilds`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentModelBuildsDoc = Document.Document<typeof schemaDefinition, "contentModelBuilds">;
/**
 * Decoded document from `contentPaths`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentPathsDoc = Document.Document<typeof schemaDefinition, "contentPaths">;
/**
 * Decoded document from `contentReleases`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentReleasesDoc = Document.Document<typeof schemaDefinition, "contentReleases">;
/**
 * Decoded document from `contentSectionSources`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentSectionSourcesDoc = Document.Document<typeof schemaDefinition, "contentSectionSources">;
/**
 * Decoded document from `contentSectionState`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentSectionStateDoc = Document.Document<typeof schemaDefinition, "contentSectionState">;
/**
 * Decoded document from `contentSections`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentSectionsDoc = Document.Document<typeof schemaDefinition, "contentSections">;
/**
 * Decoded document from `contentSnapshots`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentSnapshotsDoc = Document.Document<typeof schemaDefinition, "contentSnapshots">;
/**
 * Decoded document from `contentState`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ContentStateDoc = Document.Document<typeof schemaDefinition, "contentState">;
/**
 * Decoded document from `creditLots`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CreditLotsDoc = Document.Document<typeof schemaDefinition, "creditLots">;
/**
 * Decoded document from `creditPoolDays`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CreditPoolDaysDoc = Document.Document<typeof schemaDefinition, "creditPoolDays">;
/**
 * Decoded document from `creditPools`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CreditPoolsDoc = Document.Document<typeof schemaDefinition, "creditPools">;
/**
 * Decoded document from `creditResetPeriods`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CreditResetPeriodsDoc = Document.Document<typeof schemaDefinition, "creditResetPeriods">;
/**
 * Decoded document from `creditTransactions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CreditTransactionsDoc = Document.Document<typeof schemaDefinition, "creditTransactions">;
/**
 * Decoded document from `curriculumRoutes`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type CurriculumRoutesDoc = Document.Document<typeof schemaDefinition, "curriculumRoutes">;
/**
 * Decoded document from `editorClients`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type EditorClientsDoc = Document.Document<typeof schemaDefinition, "editorClients">;
/**
 * Decoded document from `editorDocuments`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type EditorDocumentsDoc = Document.Document<typeof schemaDefinition, "editorDocuments">;
/**
 * Decoded document from `editorSnapshots`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type EditorSnapshotsDoc = Document.Document<typeof schemaDefinition, "editorSnapshots">;
/**
 * Decoded document from `editorSteps`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type EditorStepsDoc = Document.Document<typeof schemaDefinition, "editorSteps">;
/**
 * Decoded document from `emailSuppressions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type EmailSuppressionsDoc = Document.Document<typeof schemaDefinition, "emailSuppressions">;
/**
 * Decoded document from `examAnswers`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamAnswersDoc = Document.Document<typeof schemaDefinition, "examAnswers">;
/**
 * Decoded document from `examAssets`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamAssetsDoc = Document.Document<typeof schemaDefinition, "examAssets">;
/**
 * Decoded document from `examAttempts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamAttemptsDoc = Document.Document<typeof schemaDefinition, "examAttempts">;
/**
 * Decoded document from `examAudio`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamAudioDoc = Document.Document<typeof schemaDefinition, "examAudio">;
/**
 * Decoded document from `examQuestions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamQuestionsDoc = Document.Document<typeof schemaDefinition, "examQuestions">;
/**
 * Decoded document from `examResults`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamResultsDoc = Document.Document<typeof schemaDefinition, "examResults">;
/**
 * Decoded document from `examScreens`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamScreensDoc = Document.Document<typeof schemaDefinition, "examScreens">;
/**
 * Decoded document from `examSignals`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamSignalsDoc = Document.Document<typeof schemaDefinition, "examSignals">;
/**
 * Decoded document from `examSittings`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamSittingsDoc = Document.Document<typeof schemaDefinition, "examSittings">;
/**
 * Decoded document from `exams`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ExamsDoc = Document.Document<typeof schemaDefinition, "exams">;
/**
 * Decoded document from `googleAccounts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type GoogleAccountsDoc = Document.Document<typeof schemaDefinition, "googleAccounts">;
/**
 * Decoded document from `gradingSchemes`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type GradingSchemesDoc = Document.Document<typeof schemaDefinition, "gradingSchemes">;
/**
 * Decoded document from `graduationLetters`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type GraduationLettersDoc = Document.Document<typeof schemaDefinition, "graduationLetters">;
/**
 * Decoded document from `graduations`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type GraduationsDoc = Document.Document<typeof schemaDefinition, "graduations">;
/**
 * Decoded document from `guardianConsents`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type GuardianConsentsDoc = Document.Document<typeof schemaDefinition, "guardianConsents">;
/**
 * Decoded document from `guardianLinks`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type GuardianLinksDoc = Document.Document<typeof schemaDefinition, "guardianLinks">;
/**
 * Decoded document from `guardianRequests`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type GuardianRequestsDoc = Document.Document<typeof schemaDefinition, "guardianRequests">;
/**
 * Decoded document from `insightCalibrations`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type InsightCalibrationsDoc = Document.Document<typeof schemaDefinition, "insightCalibrations">;
/**
 * Decoded document from `insightDrafts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type InsightDraftsDoc = Document.Document<typeof schemaDefinition, "insightDrafts">;
/**
 * Decoded document from `insightMastery`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type InsightMasteryDoc = Document.Document<typeof schemaDefinition, "insightMastery">;
/**
 * Decoded document from `insightNarratives`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type InsightNarrativesDoc = Document.Document<typeof schemaDefinition, "insightNarratives">;
/**
 * Decoded document from `insightScores`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type InsightScoresDoc = Document.Document<typeof schemaDefinition, "insightScores">;
/**
 * Decoded document from `insightShares`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type InsightSharesDoc = Document.Document<typeof schemaDefinition, "insightShares">;
/**
 * Decoded document from `insightTags`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type InsightTagsDoc = Document.Document<typeof schemaDefinition, "insightTags">;
/**
 * Decoded document from `integrationClients`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IntegrationClientsDoc = Document.Document<typeof schemaDefinition, "integrationClients">;
/**
 * Decoded document from `integrationDeliveries`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IntegrationDeliveriesDoc = Document.Document<typeof schemaDefinition, "integrationDeliveries">;
/**
 * Decoded document from `integrationDevices`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IntegrationDevicesDoc = Document.Document<typeof schemaDefinition, "integrationDevices">;
/**
 * Decoded document from `integrationRequests`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IntegrationRequestsDoc = Document.Document<typeof schemaDefinition, "integrationRequests">;
/**
 * Decoded document from `integrationTokens`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IntegrationTokensDoc = Document.Document<typeof schemaDefinition, "integrationTokens">;
/**
 * Decoded document from `integrationWebhooks`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IntegrationWebhooksDoc = Document.Document<typeof schemaDefinition, "integrationWebhooks">;
/**
 * Decoded document from `irtCalibrationRuns`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IrtCalibrationRunsDoc = Document.Document<typeof schemaDefinition, "irtCalibrationRuns">;
/**
 * Decoded document from `irtScaleItems`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IrtScaleItemsDoc = Document.Document<typeof schemaDefinition, "irtScaleItems">;
/**
 * Decoded document from `irtScaleVersions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type IrtScaleVersionsDoc = Document.Document<typeof schemaDefinition, "irtScaleVersions">;
/**
 * Decoded document from `journalCursors`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type JournalCursorsDoc = Document.Document<typeof schemaDefinition, "journalCursors">;
/**
 * Decoded document from `journalEntries`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type JournalEntriesDoc = Document.Document<typeof schemaDefinition, "journalEntries">;
/**
 * Decoded document from `learningPreferences`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type LearningPreferencesDoc = Document.Document<typeof schemaDefinition, "learningPreferences">;
/**
 * Decoded document from `learningViews`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type LearningViewsDoc = Document.Document<typeof schemaDefinition, "learningViews">;
/**
 * Decoded document from `loginCards`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type LoginCardsDoc = Document.Document<typeof schemaDefinition, "loginCards">;
/**
 * Decoded document from `materialBuckets`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type MaterialBucketsDoc = Document.Document<typeof schemaDefinition, "materialBuckets">;
/**
 * Decoded document from `materialCatalog`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type MaterialCatalogDoc = Document.Document<typeof schemaDefinition, "materialCatalog">;
/**
 * Decoded document from `ninaFiles`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NinaFilesDoc = Document.Document<typeof schemaDefinition, "ninaFiles">;
/**
 * Decoded document from `ninaMemories`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NinaMemoriesDoc = Document.Document<typeof schemaDefinition, "ninaMemories">;
/**
 * Decoded document from `ninaMemoryKeys`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NinaMemoryKeysDoc = Document.Document<typeof schemaDefinition, "ninaMemoryKeys">;
/**
 * Decoded document from `ninaMemoryPortraits`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NinaMemoryPortraitsDoc = Document.Document<typeof schemaDefinition, "ninaMemoryPortraits">;
/**
 * Decoded document from `ninaSummaries`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NinaSummariesDoc = Document.Document<typeof schemaDefinition, "ninaSummaries">;
/**
 * Decoded document from `ninaTurns`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NinaTurnsDoc = Document.Document<typeof schemaDefinition, "ninaTurns">;
/**
 * Decoded document from `ninaUploads`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NinaUploadsDoc = Document.Document<typeof schemaDefinition, "ninaUploads">;
/**
 * Decoded document from `noticeMailBudget`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NoticeMailBudgetDoc = Document.Document<typeof schemaDefinition, "noticeMailBudget">;
/**
 * Decoded document from `noticeMails`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NoticeMailsDoc = Document.Document<typeof schemaDefinition, "noticeMails">;
/**
 * Decoded document from `noticePreferences`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NoticePreferencesDoc = Document.Document<typeof schemaDefinition, "noticePreferences">;
/**
 * Decoded document from `notifications`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type NotificationsDoc = Document.Document<typeof schemaDefinition, "notifications">;
/**
 * Decoded document from `onboardingProfiles`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type OnboardingProfilesDoc = Document.Document<typeof schemaDefinition, "onboardingProfiles">;
/**
 * Decoded document from `operators`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type OperatorsDoc = Document.Document<typeof schemaDefinition, "operators">;
/**
 * Decoded document from `postLikes`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type PostLikesDoc = Document.Document<typeof schemaDefinition, "postLikes">;
/**
 * Decoded document from `posts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type PostsDoc = Document.Document<typeof schemaDefinition, "posts">;
/**
 * Decoded document from `practiceAnswers`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type PracticeAnswersDoc = Document.Document<typeof schemaDefinition, "practiceAnswers">;
/**
 * Decoded document from `practiceQuestions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type PracticeQuestionsDoc = Document.Document<typeof schemaDefinition, "practiceQuestions">;
/**
 * Decoded document from `practiceSessions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type PracticeSessionsDoc = Document.Document<typeof schemaDefinition, "practiceSessions">;
/**
 * Decoded document from `programBuckets`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ProgramBucketsDoc = Document.Document<typeof schemaDefinition, "programBuckets">;
/**
 * Decoded document from `programCatalog`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ProgramCatalogDoc = Document.Document<typeof schemaDefinition, "programCatalog">;
/**
 * Decoded document from `progress`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ProgressDoc = Document.Document<typeof schemaDefinition, "progress">;
/**
 * Decoded document from `progressAwards`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ProgressAwardsDoc = Document.Document<typeof schemaDefinition, "progressAwards">;
/**
 * Decoded document from `pushSubscriptions`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type PushSubscriptionsDoc = Document.Document<typeof schemaDefinition, "pushSubscriptions">;
/**
 * Decoded document from `quranRows`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type QuranRowsDoc = Document.Document<typeof schemaDefinition, "quranRows">;
/**
 * Decoded document from `quranSearch`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type QuranSearchDoc = Document.Document<typeof schemaDefinition, "quranSearch">;
/**
 * Decoded document from `reportCards`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type ReportCardsDoc = Document.Document<typeof schemaDefinition, "reportCards">;
/**
 * Decoded document from `rosterEntries`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type RosterEntriesDoc = Document.Document<typeof schemaDefinition, "rosterEntries">;
/**
 * Decoded document from `schoolLogins`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type SchoolLoginsDoc = Document.Document<typeof schemaDefinition, "schoolLogins">;
/**
 * Decoded document from `snapshotBatches`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type SnapshotBatchesDoc = Document.Document<typeof schemaDefinition, "snapshotBatches">;
/**
 * Decoded document from `tenantAssignments`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantAssignmentsDoc = Document.Document<typeof schemaDefinition, "tenantAssignments">;
/**
 * Decoded document from `tenantCohortMembers`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantCohortMembersDoc = Document.Document<typeof schemaDefinition, "tenantCohortMembers">;
/**
 * Decoded document from `tenantCohorts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantCohortsDoc = Document.Document<typeof schemaDefinition, "tenantCohorts">;
/**
 * Decoded document from `tenantDrafts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantDraftsDoc = Document.Document<typeof schemaDefinition, "tenantDrafts">;
/**
 * Decoded document from `tenantGrants`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantGrantsDoc = Document.Document<typeof schemaDefinition, "tenantGrants">;
/**
 * Decoded document from `tenantInvites`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantInvitesDoc = Document.Document<typeof schemaDefinition, "tenantInvites">;
/**
 * Decoded document from `tenantKeys`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantKeysDoc = Document.Document<typeof schemaDefinition, "tenantKeys">;
/**
 * Decoded document from `tenantPeople`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantPeopleDoc = Document.Document<typeof schemaDefinition, "tenantPeople">;
/**
 * Decoded document from `tenantPeriods`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantPeriodsDoc = Document.Document<typeof schemaDefinition, "tenantPeriods">;
/**
 * Decoded document from `tenantUnits`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantUnitsDoc = Document.Document<typeof schemaDefinition, "tenantUnits">;
/**
 * Decoded document from `tenantVisits`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantVisitsDoc = Document.Document<typeof schemaDefinition, "tenantVisits">;
/**
 * Decoded document from `tenants`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TenantsDoc = Document.Document<typeof schemaDefinition, "tenants">;
/**
 * Decoded document from `tryoutAttemptPlacements`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TryoutAttemptPlacementsDoc = Document.Document<typeof schemaDefinition, "tryoutAttemptPlacements">;
/**
 * Decoded document from `tryoutAttempts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TryoutAttemptsDoc = Document.Document<typeof schemaDefinition, "tryoutAttempts">;
/**
 * Decoded document from `tryoutResponses`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TryoutResponsesDoc = Document.Document<typeof schemaDefinition, "tryoutResponses">;
/**
 * Decoded document from `tryoutScores`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TryoutScoresDoc = Document.Document<typeof schemaDefinition, "tryoutScores">;
/**
 * Decoded document from `tryoutSectionAttempts`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TryoutSectionAttemptsDoc = Document.Document<typeof schemaDefinition, "tryoutSectionAttempts">;
/**
 * Decoded document from `tryoutSetBests`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TryoutSetBestsDoc = Document.Document<typeof schemaDefinition, "tryoutSetBests">;
/**
 * Decoded document from `tryoutSetProgress`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type TryoutSetProgressDoc = Document.Document<typeof schemaDefinition, "tryoutSetProgress">;
/**
 * Decoded document from `userLearningRecents`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type UserLearningRecentsDoc = Document.Document<typeof schemaDefinition, "userLearningRecents">;
/**
 * Decoded document from `users`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type UsersDoc = Document.Document<typeof schemaDefinition, "users">;
/**
 * Decoded document from `vaultKeys`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type VaultKeysDoc = Document.Document<typeof schemaDefinition, "vaultKeys">;
/**
 * Decoded document from `vendorEscrows`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type VendorEscrowsDoc = Document.Document<typeof schemaDefinition, "vendorEscrows">;
/**
 * Decoded document from `vendorSpend`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type VendorSpendDoc = Document.Document<typeof schemaDefinition, "vendorSpend">;
/**
 * Decoded document from `welcomeEmailIntents`, including the system fields `_id` and
 * `_creationTime`.
 *
 * @category models
 */
export type WelcomeEmailIntentsDoc = Document.Document<typeof schemaDefinition, "welcomeEmailIntents">;

/**
 * Map from application table names to the decoded document types returned by the
 * database services. System tables are not included.
 *
 * @category models
 */
export interface Docs {
  agentClients: AgentClientsDoc;
  agentCodes: AgentCodesDoc;
  agentGrants: AgentGrantsDoc;
  articleBuckets: ArticleBucketsDoc;
  articleCatalog: ArticleCatalogDoc;
  articleCategories: ArticleCategoriesDoc;
  assessmentFlags: AssessmentFlagsDoc;
  assessmentRows: AssessmentRowsDoc;
  billingAccounts: BillingAccountsDoc;
  billingCheckouts: BillingCheckoutsDoc;
  billingCounters: BillingCountersDoc;
  billingEvents: BillingEventsDoc;
  billingGrants: BillingGrantsDoc;
  billingInvoices: BillingInvoicesDoc;
  billingPayments: BillingPaymentsDoc;
  billingSubscriptions: BillingSubscriptionsDoc;
  bucketFiles: BucketFilesDoc;
  bucketUse: BucketUseDoc;
  chatShares: ChatSharesDoc;
  chats: ChatsDoc;
  classGrades: ClassGradesDoc;
  classTeachers: ClassTeachersDoc;
  classes: ClassesDoc;
  classroomChannels: ClassroomChannelsDoc;
  classroomFileUse: ClassroomFileUseDoc;
  classroomFolders: ClassroomFoldersDoc;
  classroomLibrary: ClassroomLibraryDoc;
  classroomLibraryUploads: ClassroomLibraryUploadsDoc;
  classroomMessages: ClassroomMessagesDoc;
  classroomPassages: ClassroomPassagesDoc;
  classroomPostVotes: ClassroomPostVotesDoc;
  classroomPosts: ClassroomPostsDoc;
  classroomReads: ClassroomReadsDoc;
  classroomScheduled: ClassroomScheduledDoc;
  classroomStars: ClassroomStarsDoc;
  classroomSubmissions: ClassroomSubmissionsDoc;
  classroomTallies: ClassroomTalliesDoc;
  classroomTasks: ClassroomTasksDoc;
  classroomThreads: ClassroomThreadsDoc;
  classroomUploads: ClassroomUploadsDoc;
  commentCounts: CommentCountsDoc;
  commentLikes: CommentLikesDoc;
  commentReports: CommentReportsDoc;
  commentUploads: CommentUploadsDoc;
  comments: CommentsDoc;
  connectorConnections: ConnectorConnectionsDoc;
  connectorEvents: ConnectorEventsDoc;
  connectorKeys: ConnectorKeysDoc;
  connectorLinks: ConnectorLinksDoc;
  connectorSecrets: ConnectorSecretsDoc;
  connectorStates: ConnectorStatesDoc;
  contentArtifactFacts: ContentArtifactFactsDoc;
  contentArtifacts: ContentArtifactsDoc;
  contentBindings: ContentBindingsDoc;
  contentCompaction: ContentCompactionDoc;
  contentHeads: ContentHeadsDoc;
  contentIndex: ContentIndexDoc;
  contentItems: ContentItemsDoc;
  contentKeys: ContentKeysDoc;
  contentModelBuilds: ContentModelBuildsDoc;
  contentPaths: ContentPathsDoc;
  contentReleases: ContentReleasesDoc;
  contentSectionSources: ContentSectionSourcesDoc;
  contentSectionState: ContentSectionStateDoc;
  contentSections: ContentSectionsDoc;
  contentSnapshots: ContentSnapshotsDoc;
  contentState: ContentStateDoc;
  creditLots: CreditLotsDoc;
  creditPoolDays: CreditPoolDaysDoc;
  creditPools: CreditPoolsDoc;
  creditResetPeriods: CreditResetPeriodsDoc;
  creditTransactions: CreditTransactionsDoc;
  curriculumRoutes: CurriculumRoutesDoc;
  editorClients: EditorClientsDoc;
  editorDocuments: EditorDocumentsDoc;
  editorSnapshots: EditorSnapshotsDoc;
  editorSteps: EditorStepsDoc;
  emailSuppressions: EmailSuppressionsDoc;
  examAnswers: ExamAnswersDoc;
  examAssets: ExamAssetsDoc;
  examAttempts: ExamAttemptsDoc;
  examAudio: ExamAudioDoc;
  examQuestions: ExamQuestionsDoc;
  examResults: ExamResultsDoc;
  examScreens: ExamScreensDoc;
  examSignals: ExamSignalsDoc;
  examSittings: ExamSittingsDoc;
  exams: ExamsDoc;
  googleAccounts: GoogleAccountsDoc;
  gradingSchemes: GradingSchemesDoc;
  graduationLetters: GraduationLettersDoc;
  graduations: GraduationsDoc;
  guardianConsents: GuardianConsentsDoc;
  guardianLinks: GuardianLinksDoc;
  guardianRequests: GuardianRequestsDoc;
  insightCalibrations: InsightCalibrationsDoc;
  insightDrafts: InsightDraftsDoc;
  insightMastery: InsightMasteryDoc;
  insightNarratives: InsightNarrativesDoc;
  insightScores: InsightScoresDoc;
  insightShares: InsightSharesDoc;
  insightTags: InsightTagsDoc;
  integrationClients: IntegrationClientsDoc;
  integrationDeliveries: IntegrationDeliveriesDoc;
  integrationDevices: IntegrationDevicesDoc;
  integrationRequests: IntegrationRequestsDoc;
  integrationTokens: IntegrationTokensDoc;
  integrationWebhooks: IntegrationWebhooksDoc;
  irtCalibrationRuns: IrtCalibrationRunsDoc;
  irtScaleItems: IrtScaleItemsDoc;
  irtScaleVersions: IrtScaleVersionsDoc;
  journalCursors: JournalCursorsDoc;
  journalEntries: JournalEntriesDoc;
  learningPreferences: LearningPreferencesDoc;
  learningViews: LearningViewsDoc;
  loginCards: LoginCardsDoc;
  materialBuckets: MaterialBucketsDoc;
  materialCatalog: MaterialCatalogDoc;
  ninaFiles: NinaFilesDoc;
  ninaMemories: NinaMemoriesDoc;
  ninaMemoryKeys: NinaMemoryKeysDoc;
  ninaMemoryPortraits: NinaMemoryPortraitsDoc;
  ninaSummaries: NinaSummariesDoc;
  ninaTurns: NinaTurnsDoc;
  ninaUploads: NinaUploadsDoc;
  noticeMailBudget: NoticeMailBudgetDoc;
  noticeMails: NoticeMailsDoc;
  noticePreferences: NoticePreferencesDoc;
  notifications: NotificationsDoc;
  onboardingProfiles: OnboardingProfilesDoc;
  operators: OperatorsDoc;
  postLikes: PostLikesDoc;
  posts: PostsDoc;
  practiceAnswers: PracticeAnswersDoc;
  practiceQuestions: PracticeQuestionsDoc;
  practiceSessions: PracticeSessionsDoc;
  programBuckets: ProgramBucketsDoc;
  programCatalog: ProgramCatalogDoc;
  progress: ProgressDoc;
  progressAwards: ProgressAwardsDoc;
  pushSubscriptions: PushSubscriptionsDoc;
  quranRows: QuranRowsDoc;
  quranSearch: QuranSearchDoc;
  reportCards: ReportCardsDoc;
  rosterEntries: RosterEntriesDoc;
  schoolLogins: SchoolLoginsDoc;
  snapshotBatches: SnapshotBatchesDoc;
  tenantAssignments: TenantAssignmentsDoc;
  tenantCohortMembers: TenantCohortMembersDoc;
  tenantCohorts: TenantCohortsDoc;
  tenantDrafts: TenantDraftsDoc;
  tenantGrants: TenantGrantsDoc;
  tenantInvites: TenantInvitesDoc;
  tenantKeys: TenantKeysDoc;
  tenantPeople: TenantPeopleDoc;
  tenantPeriods: TenantPeriodsDoc;
  tenantUnits: TenantUnitsDoc;
  tenantVisits: TenantVisitsDoc;
  tenants: TenantsDoc;
  tryoutAttemptPlacements: TryoutAttemptPlacementsDoc;
  tryoutAttempts: TryoutAttemptsDoc;
  tryoutResponses: TryoutResponsesDoc;
  tryoutScores: TryoutScoresDoc;
  tryoutSectionAttempts: TryoutSectionAttemptsDoc;
  tryoutSetBests: TryoutSetBestsDoc;
  tryoutSetProgress: TryoutSetProgressDoc;
  userLearningRecents: UserLearningRecentsDoc;
  users: UsersDoc;
  vaultKeys: VaultKeysDoc;
  vendorEscrows: VendorEscrowsDoc;
  vendorSpend: VendorSpendDoc;
  welcomeEmailIntents: WelcomeEmailIntentsDoc;
}
