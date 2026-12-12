import { defineSchema as defineSchema_ } from "convex/server";
import { Table as Table_ } from "@confect/server";

import agentClientsTable from "./tables/agentClients";
import agentCodesTable from "./tables/agentCodes";
import agentGrantsTable from "./tables/agentGrants";
import articleBucketsTable from "./tables/articleBuckets";
import articleCatalogTable from "./tables/articleCatalog";
import articleCategoriesTable from "./tables/articleCategories";
import assessmentFlagsTable from "./tables/assessmentFlags";
import assessmentRowsTable from "./tables/assessmentRows";
import billingAccountsTable from "./tables/billingAccounts";
import billingCheckoutsTable from "./tables/billingCheckouts";
import billingCountersTable from "./tables/billingCounters";
import billingEventsTable from "./tables/billingEvents";
import billingGrantsTable from "./tables/billingGrants";
import billingInvoicesTable from "./tables/billingInvoices";
import billingPaymentsTable from "./tables/billingPayments";
import billingSubscriptionsTable from "./tables/billingSubscriptions";
import bucketFilesTable from "./tables/bucketFiles";
import bucketUseTable from "./tables/bucketUse";
import chatSharesTable from "./tables/chatShares";
import chatsTable from "./tables/chats";
import classGradesTable from "./tables/classGrades";
import classTeachersTable from "./tables/classTeachers";
import classesTable from "./tables/classes";
import classroomChannelsTable from "./tables/classroomChannels";
import classroomFileUseTable from "./tables/classroomFileUse";
import classroomFoldersTable from "./tables/classroomFolders";
import classroomLibraryTable from "./tables/classroomLibrary";
import classroomLibraryUploadsTable from "./tables/classroomLibraryUploads";
import classroomMessagesTable from "./tables/classroomMessages";
import classroomPassagesTable from "./tables/classroomPassages";
import classroomPostVotesTable from "./tables/classroomPostVotes";
import classroomPostsTable from "./tables/classroomPosts";
import classroomReadsTable from "./tables/classroomReads";
import classroomScheduledTable from "./tables/classroomScheduled";
import classroomStarsTable from "./tables/classroomStars";
import classroomSubmissionsTable from "./tables/classroomSubmissions";
import classroomTalliesTable from "./tables/classroomTallies";
import classroomTasksTable from "./tables/classroomTasks";
import classroomThreadsTable from "./tables/classroomThreads";
import classroomUploadsTable from "./tables/classroomUploads";
import commentCountsTable from "./tables/commentCounts";
import commentLikesTable from "./tables/commentLikes";
import commentReportsTable from "./tables/commentReports";
import commentUploadsTable from "./tables/commentUploads";
import commentsTable from "./tables/comments";
import connectorConnectionsTable from "./tables/connectorConnections";
import connectorEventsTable from "./tables/connectorEvents";
import connectorKeysTable from "./tables/connectorKeys";
import connectorLinksTable from "./tables/connectorLinks";
import connectorSecretsTable from "./tables/connectorSecrets";
import connectorStatesTable from "./tables/connectorStates";
import contentArtifactFactsTable from "./tables/contentArtifactFacts";
import contentArtifactsTable from "./tables/contentArtifacts";
import contentBindingsTable from "./tables/contentBindings";
import contentCompactionTable from "./tables/contentCompaction";
import contentHeadsTable from "./tables/contentHeads";
import contentIndexTable from "./tables/contentIndex";
import contentItemsTable from "./tables/contentItems";
import contentKeysTable from "./tables/contentKeys";
import contentModelBuildsTable from "./tables/contentModelBuilds";
import contentPathsTable from "./tables/contentPaths";
import contentReleasesTable from "./tables/contentReleases";
import contentSectionSourcesTable from "./tables/contentSectionSources";
import contentSectionStateTable from "./tables/contentSectionState";
import contentSectionsTable from "./tables/contentSections";
import contentSnapshotsTable from "./tables/contentSnapshots";
import contentStateTable from "./tables/contentState";
import creditLotsTable from "./tables/creditLots";
import creditPoolDaysTable from "./tables/creditPoolDays";
import creditPoolsTable from "./tables/creditPools";
import creditResetPeriodsTable from "./tables/creditResetPeriods";
import creditTransactionsTable from "./tables/creditTransactions";
import curriculumRoutesTable from "./tables/curriculumRoutes";
import editorClientsTable from "./tables/editorClients";
import editorDocumentsTable from "./tables/editorDocuments";
import editorSnapshotsTable from "./tables/editorSnapshots";
import editorStepsTable from "./tables/editorSteps";
import emailSuppressionsTable from "./tables/emailSuppressions";
import examAnswersTable from "./tables/examAnswers";
import examAssetsTable from "./tables/examAssets";
import examAttemptsTable from "./tables/examAttempts";
import examAudioTable from "./tables/examAudio";
import examQuestionsTable from "./tables/examQuestions";
import examResultsTable from "./tables/examResults";
import examScreensTable from "./tables/examScreens";
import examSignalsTable from "./tables/examSignals";
import examSittingsTable from "./tables/examSittings";
import examsTable from "./tables/exams";
import googleAccountsTable from "./tables/googleAccounts";
import gradingSchemesTable from "./tables/gradingSchemes";
import graduationLettersTable from "./tables/graduationLetters";
import graduationsTable from "./tables/graduations";
import guardianConsentsTable from "./tables/guardianConsents";
import guardianLinksTable from "./tables/guardianLinks";
import guardianRequestsTable from "./tables/guardianRequests";
import insightCalibrationsTable from "./tables/insightCalibrations";
import insightDraftsTable from "./tables/insightDrafts";
import insightMasteryTable from "./tables/insightMastery";
import insightNarrativesTable from "./tables/insightNarratives";
import insightScoresTable from "./tables/insightScores";
import insightSharesTable from "./tables/insightShares";
import insightTagsTable from "./tables/insightTags";
import integrationClientsTable from "./tables/integrationClients";
import integrationDeliveriesTable from "./tables/integrationDeliveries";
import integrationDevicesTable from "./tables/integrationDevices";
import integrationRequestsTable from "./tables/integrationRequests";
import integrationTokensTable from "./tables/integrationTokens";
import integrationWebhooksTable from "./tables/integrationWebhooks";
import irtCalibrationRunsTable from "./tables/irtCalibrationRuns";
import irtScaleItemsTable from "./tables/irtScaleItems";
import irtScaleVersionsTable from "./tables/irtScaleVersions";
import journalCursorsTable from "./tables/journalCursors";
import journalEntriesTable from "./tables/journalEntries";
import learningPreferencesTable from "./tables/learningPreferences";
import learningViewsTable from "./tables/learningViews";
import loginCardsTable from "./tables/loginCards";
import materialBucketsTable from "./tables/materialBuckets";
import materialCatalogTable from "./tables/materialCatalog";
import ninaFilesTable from "./tables/ninaFiles";
import ninaMemoriesTable from "./tables/ninaMemories";
import ninaMemoryKeysTable from "./tables/ninaMemoryKeys";
import ninaMemoryPortraitsTable from "./tables/ninaMemoryPortraits";
import ninaSummariesTable from "./tables/ninaSummaries";
import ninaTurnsTable from "./tables/ninaTurns";
import ninaUploadsTable from "./tables/ninaUploads";
import noticeMailBudgetTable from "./tables/noticeMailBudget";
import noticeMailsTable from "./tables/noticeMails";
import noticePreferencesTable from "./tables/noticePreferences";
import notificationsTable from "./tables/notifications";
import onboardingProfilesTable from "./tables/onboardingProfiles";
import operatorsTable from "./tables/operators";
import postLikesTable from "./tables/postLikes";
import postsTable from "./tables/posts";
import practiceAnswersTable from "./tables/practiceAnswers";
import practiceQuestionsTable from "./tables/practiceQuestions";
import practiceSessionsTable from "./tables/practiceSessions";
import programBucketsTable from "./tables/programBuckets";
import programCatalogTable from "./tables/programCatalog";
import progressTable from "./tables/progress";
import progressAwardsTable from "./tables/progressAwards";
import pushSubscriptionsTable from "./tables/pushSubscriptions";
import quranRowsTable from "./tables/quranRows";
import quranSearchTable from "./tables/quranSearch";
import reportCardsTable from "./tables/reportCards";
import rosterEntriesTable from "./tables/rosterEntries";
import schoolLoginsTable from "./tables/schoolLogins";
import snapshotBatchesTable from "./tables/snapshotBatches";
import tenantAssignmentsTable from "./tables/tenantAssignments";
import tenantCohortMembersTable from "./tables/tenantCohortMembers";
import tenantCohortsTable from "./tables/tenantCohorts";
import tenantDraftsTable from "./tables/tenantDrafts";
import tenantGrantsTable from "./tables/tenantGrants";
import tenantInvitesTable from "./tables/tenantInvites";
import tenantKeysTable from "./tables/tenantKeys";
import tenantPeopleTable from "./tables/tenantPeople";
import tenantPeriodsTable from "./tables/tenantPeriods";
import tenantUnitsTable from "./tables/tenantUnits";
import tenantVisitsTable from "./tables/tenantVisits";
import tenantsTable from "./tables/tenants";
import tryoutAttemptPlacementsTable from "./tables/tryoutAttemptPlacements";
import tryoutAttemptsTable from "./tables/tryoutAttempts";
import tryoutResponsesTable from "./tables/tryoutResponses";
import tryoutScoresTable from "./tables/tryoutScores";
import tryoutSectionAttemptsTable from "./tables/tryoutSectionAttempts";
import tryoutSetBestsTable from "./tables/tryoutSetBests";
import tryoutSetProgressTable from "./tables/tryoutSetProgress";
import userLearningRecentsTable from "./tables/userLearningRecents";
import usersTable from "./tables/users";
import vaultKeysTable from "./tables/vaultKeys";
import vendorEscrowsTable from "./tables/vendorEscrows";
import vendorSpendTable from "./tables/vendorSpend";
import welcomeEmailIntentsTable from "./tables/welcomeEmailIntents";

/**
 * Convex schema containing the validators and indexes for every application table.
 * Use it for deployment or pass it to the test backend.
 *
 * **Gotchas**
 *
 * Importing this module constructs every table's deployment definition. Import
 * individual handles from `_generated/tables` in function implementations.
 *
 * @category schemas
 */
export default defineSchema_({
  agentClients: Table_.tableDefinition(agentClientsTable),
  agentCodes: Table_.tableDefinition(agentCodesTable),
  agentGrants: Table_.tableDefinition(agentGrantsTable),
  articleBuckets: Table_.tableDefinition(articleBucketsTable),
  articleCatalog: Table_.tableDefinition(articleCatalogTable),
  articleCategories: Table_.tableDefinition(articleCategoriesTable),
  assessmentFlags: Table_.tableDefinition(assessmentFlagsTable),
  assessmentRows: Table_.tableDefinition(assessmentRowsTable),
  billingAccounts: Table_.tableDefinition(billingAccountsTable),
  billingCheckouts: Table_.tableDefinition(billingCheckoutsTable),
  billingCounters: Table_.tableDefinition(billingCountersTable),
  billingEvents: Table_.tableDefinition(billingEventsTable),
  billingGrants: Table_.tableDefinition(billingGrantsTable),
  billingInvoices: Table_.tableDefinition(billingInvoicesTable),
  billingPayments: Table_.tableDefinition(billingPaymentsTable),
  billingSubscriptions: Table_.tableDefinition(billingSubscriptionsTable),
  bucketFiles: Table_.tableDefinition(bucketFilesTable),
  bucketUse: Table_.tableDefinition(bucketUseTable),
  chatShares: Table_.tableDefinition(chatSharesTable),
  chats: Table_.tableDefinition(chatsTable),
  classGrades: Table_.tableDefinition(classGradesTable),
  classTeachers: Table_.tableDefinition(classTeachersTable),
  classes: Table_.tableDefinition(classesTable),
  classroomChannels: Table_.tableDefinition(classroomChannelsTable),
  classroomFileUse: Table_.tableDefinition(classroomFileUseTable),
  classroomFolders: Table_.tableDefinition(classroomFoldersTable),
  classroomLibrary: Table_.tableDefinition(classroomLibraryTable),
  classroomLibraryUploads: Table_.tableDefinition(classroomLibraryUploadsTable),
  classroomMessages: Table_.tableDefinition(classroomMessagesTable),
  classroomPassages: Table_.tableDefinition(classroomPassagesTable),
  classroomPostVotes: Table_.tableDefinition(classroomPostVotesTable),
  classroomPosts: Table_.tableDefinition(classroomPostsTable),
  classroomReads: Table_.tableDefinition(classroomReadsTable),
  classroomScheduled: Table_.tableDefinition(classroomScheduledTable),
  classroomStars: Table_.tableDefinition(classroomStarsTable),
  classroomSubmissions: Table_.tableDefinition(classroomSubmissionsTable),
  classroomTallies: Table_.tableDefinition(classroomTalliesTable),
  classroomTasks: Table_.tableDefinition(classroomTasksTable),
  classroomThreads: Table_.tableDefinition(classroomThreadsTable),
  classroomUploads: Table_.tableDefinition(classroomUploadsTable),
  commentCounts: Table_.tableDefinition(commentCountsTable),
  commentLikes: Table_.tableDefinition(commentLikesTable),
  commentReports: Table_.tableDefinition(commentReportsTable),
  commentUploads: Table_.tableDefinition(commentUploadsTable),
  comments: Table_.tableDefinition(commentsTable),
  connectorConnections: Table_.tableDefinition(connectorConnectionsTable),
  connectorEvents: Table_.tableDefinition(connectorEventsTable),
  connectorKeys: Table_.tableDefinition(connectorKeysTable),
  connectorLinks: Table_.tableDefinition(connectorLinksTable),
  connectorSecrets: Table_.tableDefinition(connectorSecretsTable),
  connectorStates: Table_.tableDefinition(connectorStatesTable),
  contentArtifactFacts: Table_.tableDefinition(contentArtifactFactsTable),
  contentArtifacts: Table_.tableDefinition(contentArtifactsTable),
  contentBindings: Table_.tableDefinition(contentBindingsTable),
  contentCompaction: Table_.tableDefinition(contentCompactionTable),
  contentHeads: Table_.tableDefinition(contentHeadsTable),
  contentIndex: Table_.tableDefinition(contentIndexTable),
  contentItems: Table_.tableDefinition(contentItemsTable),
  contentKeys: Table_.tableDefinition(contentKeysTable),
  contentModelBuilds: Table_.tableDefinition(contentModelBuildsTable),
  contentPaths: Table_.tableDefinition(contentPathsTable),
  contentReleases: Table_.tableDefinition(contentReleasesTable),
  contentSectionSources: Table_.tableDefinition(contentSectionSourcesTable),
  contentSectionState: Table_.tableDefinition(contentSectionStateTable),
  contentSections: Table_.tableDefinition(contentSectionsTable),
  contentSnapshots: Table_.tableDefinition(contentSnapshotsTable),
  contentState: Table_.tableDefinition(contentStateTable),
  creditLots: Table_.tableDefinition(creditLotsTable),
  creditPoolDays: Table_.tableDefinition(creditPoolDaysTable),
  creditPools: Table_.tableDefinition(creditPoolsTable),
  creditResetPeriods: Table_.tableDefinition(creditResetPeriodsTable),
  creditTransactions: Table_.tableDefinition(creditTransactionsTable),
  curriculumRoutes: Table_.tableDefinition(curriculumRoutesTable),
  editorClients: Table_.tableDefinition(editorClientsTable),
  editorDocuments: Table_.tableDefinition(editorDocumentsTable),
  editorSnapshots: Table_.tableDefinition(editorSnapshotsTable),
  editorSteps: Table_.tableDefinition(editorStepsTable),
  emailSuppressions: Table_.tableDefinition(emailSuppressionsTable),
  examAnswers: Table_.tableDefinition(examAnswersTable),
  examAssets: Table_.tableDefinition(examAssetsTable),
  examAttempts: Table_.tableDefinition(examAttemptsTable),
  examAudio: Table_.tableDefinition(examAudioTable),
  examQuestions: Table_.tableDefinition(examQuestionsTable),
  examResults: Table_.tableDefinition(examResultsTable),
  examScreens: Table_.tableDefinition(examScreensTable),
  examSignals: Table_.tableDefinition(examSignalsTable),
  examSittings: Table_.tableDefinition(examSittingsTable),
  exams: Table_.tableDefinition(examsTable),
  googleAccounts: Table_.tableDefinition(googleAccountsTable),
  gradingSchemes: Table_.tableDefinition(gradingSchemesTable),
  graduationLetters: Table_.tableDefinition(graduationLettersTable),
  graduations: Table_.tableDefinition(graduationsTable),
  guardianConsents: Table_.tableDefinition(guardianConsentsTable),
  guardianLinks: Table_.tableDefinition(guardianLinksTable),
  guardianRequests: Table_.tableDefinition(guardianRequestsTable),
  insightCalibrations: Table_.tableDefinition(insightCalibrationsTable),
  insightDrafts: Table_.tableDefinition(insightDraftsTable),
  insightMastery: Table_.tableDefinition(insightMasteryTable),
  insightNarratives: Table_.tableDefinition(insightNarrativesTable),
  insightScores: Table_.tableDefinition(insightScoresTable),
  insightShares: Table_.tableDefinition(insightSharesTable),
  insightTags: Table_.tableDefinition(insightTagsTable),
  integrationClients: Table_.tableDefinition(integrationClientsTable),
  integrationDeliveries: Table_.tableDefinition(integrationDeliveriesTable),
  integrationDevices: Table_.tableDefinition(integrationDevicesTable),
  integrationRequests: Table_.tableDefinition(integrationRequestsTable),
  integrationTokens: Table_.tableDefinition(integrationTokensTable),
  integrationWebhooks: Table_.tableDefinition(integrationWebhooksTable),
  irtCalibrationRuns: Table_.tableDefinition(irtCalibrationRunsTable),
  irtScaleItems: Table_.tableDefinition(irtScaleItemsTable),
  irtScaleVersions: Table_.tableDefinition(irtScaleVersionsTable),
  journalCursors: Table_.tableDefinition(journalCursorsTable),
  journalEntries: Table_.tableDefinition(journalEntriesTable),
  learningPreferences: Table_.tableDefinition(learningPreferencesTable),
  learningViews: Table_.tableDefinition(learningViewsTable),
  loginCards: Table_.tableDefinition(loginCardsTable),
  materialBuckets: Table_.tableDefinition(materialBucketsTable),
  materialCatalog: Table_.tableDefinition(materialCatalogTable),
  ninaFiles: Table_.tableDefinition(ninaFilesTable),
  ninaMemories: Table_.tableDefinition(ninaMemoriesTable),
  ninaMemoryKeys: Table_.tableDefinition(ninaMemoryKeysTable),
  ninaMemoryPortraits: Table_.tableDefinition(ninaMemoryPortraitsTable),
  ninaSummaries: Table_.tableDefinition(ninaSummariesTable),
  ninaTurns: Table_.tableDefinition(ninaTurnsTable),
  ninaUploads: Table_.tableDefinition(ninaUploadsTable),
  noticeMailBudget: Table_.tableDefinition(noticeMailBudgetTable),
  noticeMails: Table_.tableDefinition(noticeMailsTable),
  noticePreferences: Table_.tableDefinition(noticePreferencesTable),
  notifications: Table_.tableDefinition(notificationsTable),
  onboardingProfiles: Table_.tableDefinition(onboardingProfilesTable),
  operators: Table_.tableDefinition(operatorsTable),
  postLikes: Table_.tableDefinition(postLikesTable),
  posts: Table_.tableDefinition(postsTable),
  practiceAnswers: Table_.tableDefinition(practiceAnswersTable),
  practiceQuestions: Table_.tableDefinition(practiceQuestionsTable),
  practiceSessions: Table_.tableDefinition(practiceSessionsTable),
  programBuckets: Table_.tableDefinition(programBucketsTable),
  programCatalog: Table_.tableDefinition(programCatalogTable),
  progress: Table_.tableDefinition(progressTable),
  progressAwards: Table_.tableDefinition(progressAwardsTable),
  pushSubscriptions: Table_.tableDefinition(pushSubscriptionsTable),
  quranRows: Table_.tableDefinition(quranRowsTable),
  quranSearch: Table_.tableDefinition(quranSearchTable),
  reportCards: Table_.tableDefinition(reportCardsTable),
  rosterEntries: Table_.tableDefinition(rosterEntriesTable),
  schoolLogins: Table_.tableDefinition(schoolLoginsTable),
  snapshotBatches: Table_.tableDefinition(snapshotBatchesTable),
  tenantAssignments: Table_.tableDefinition(tenantAssignmentsTable),
  tenantCohortMembers: Table_.tableDefinition(tenantCohortMembersTable),
  tenantCohorts: Table_.tableDefinition(tenantCohortsTable),
  tenantDrafts: Table_.tableDefinition(tenantDraftsTable),
  tenantGrants: Table_.tableDefinition(tenantGrantsTable),
  tenantInvites: Table_.tableDefinition(tenantInvitesTable),
  tenantKeys: Table_.tableDefinition(tenantKeysTable),
  tenantPeople: Table_.tableDefinition(tenantPeopleTable),
  tenantPeriods: Table_.tableDefinition(tenantPeriodsTable),
  tenantUnits: Table_.tableDefinition(tenantUnitsTable),
  tenantVisits: Table_.tableDefinition(tenantVisitsTable),
  tenants: Table_.tableDefinition(tenantsTable),
  tryoutAttemptPlacements: Table_.tableDefinition(tryoutAttemptPlacementsTable),
  tryoutAttempts: Table_.tableDefinition(tryoutAttemptsTable),
  tryoutResponses: Table_.tableDefinition(tryoutResponsesTable),
  tryoutScores: Table_.tableDefinition(tryoutScoresTable),
  tryoutSectionAttempts: Table_.tableDefinition(tryoutSectionAttemptsTable),
  tryoutSetBests: Table_.tableDefinition(tryoutSetBestsTable),
  tryoutSetProgress: Table_.tableDefinition(tryoutSetProgressTable),
  userLearningRecents: Table_.tableDefinition(userLearningRecentsTable),
  users: Table_.tableDefinition(usersTable),
  vaultKeys: Table_.tableDefinition(vaultKeysTable),
  vendorEscrows: Table_.tableDefinition(vendorEscrowsTable),
  vendorSpend: Table_.tableDefinition(vendorSpendTable),
  welcomeEmailIntents: Table_.tableDefinition(welcomeEmailIntentsTable),
});
