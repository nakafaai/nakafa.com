import { DatabaseSchema as DatabaseSchema_ } from "@confect/server";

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
 * Registry of all application table handles. Import its type when a service or
 * helper needs the full database model.
 *
 * **Gotchas**
 *
 * A value import loads every table module. In handlers, import individual handles
 * from `_generated/tables` instead.
 *
 * @category schemas
 */
const databaseSchema: DatabaseSchema_.DatabaseSchema<{
  readonly agentClients: typeof agentClientsTable;
  readonly agentCodes: typeof agentCodesTable;
  readonly agentGrants: typeof agentGrantsTable;
  readonly articleBuckets: typeof articleBucketsTable;
  readonly articleCatalog: typeof articleCatalogTable;
  readonly articleCategories: typeof articleCategoriesTable;
  readonly assessmentFlags: typeof assessmentFlagsTable;
  readonly assessmentRows: typeof assessmentRowsTable;
  readonly billingAccounts: typeof billingAccountsTable;
  readonly billingCheckouts: typeof billingCheckoutsTable;
  readonly billingCounters: typeof billingCountersTable;
  readonly billingEvents: typeof billingEventsTable;
  readonly billingGrants: typeof billingGrantsTable;
  readonly billingInvoices: typeof billingInvoicesTable;
  readonly billingPayments: typeof billingPaymentsTable;
  readonly billingSubscriptions: typeof billingSubscriptionsTable;
  readonly bucketFiles: typeof bucketFilesTable;
  readonly bucketUse: typeof bucketUseTable;
  readonly chatShares: typeof chatSharesTable;
  readonly chats: typeof chatsTable;
  readonly classGrades: typeof classGradesTable;
  readonly classTeachers: typeof classTeachersTable;
  readonly classes: typeof classesTable;
  readonly classroomChannels: typeof classroomChannelsTable;
  readonly classroomFileUse: typeof classroomFileUseTable;
  readonly classroomFolders: typeof classroomFoldersTable;
  readonly classroomLibrary: typeof classroomLibraryTable;
  readonly classroomLibraryUploads: typeof classroomLibraryUploadsTable;
  readonly classroomMessages: typeof classroomMessagesTable;
  readonly classroomPassages: typeof classroomPassagesTable;
  readonly classroomPostVotes: typeof classroomPostVotesTable;
  readonly classroomPosts: typeof classroomPostsTable;
  readonly classroomReads: typeof classroomReadsTable;
  readonly classroomScheduled: typeof classroomScheduledTable;
  readonly classroomStars: typeof classroomStarsTable;
  readonly classroomSubmissions: typeof classroomSubmissionsTable;
  readonly classroomTallies: typeof classroomTalliesTable;
  readonly classroomTasks: typeof classroomTasksTable;
  readonly classroomThreads: typeof classroomThreadsTable;
  readonly classroomUploads: typeof classroomUploadsTable;
  readonly commentCounts: typeof commentCountsTable;
  readonly commentLikes: typeof commentLikesTable;
  readonly commentReports: typeof commentReportsTable;
  readonly commentUploads: typeof commentUploadsTable;
  readonly comments: typeof commentsTable;
  readonly connectorConnections: typeof connectorConnectionsTable;
  readonly connectorEvents: typeof connectorEventsTable;
  readonly connectorKeys: typeof connectorKeysTable;
  readonly connectorLinks: typeof connectorLinksTable;
  readonly connectorSecrets: typeof connectorSecretsTable;
  readonly connectorStates: typeof connectorStatesTable;
  readonly contentArtifactFacts: typeof contentArtifactFactsTable;
  readonly contentArtifacts: typeof contentArtifactsTable;
  readonly contentBindings: typeof contentBindingsTable;
  readonly contentCompaction: typeof contentCompactionTable;
  readonly contentHeads: typeof contentHeadsTable;
  readonly contentIndex: typeof contentIndexTable;
  readonly contentItems: typeof contentItemsTable;
  readonly contentKeys: typeof contentKeysTable;
  readonly contentModelBuilds: typeof contentModelBuildsTable;
  readonly contentPaths: typeof contentPathsTable;
  readonly contentReleases: typeof contentReleasesTable;
  readonly contentSectionSources: typeof contentSectionSourcesTable;
  readonly contentSectionState: typeof contentSectionStateTable;
  readonly contentSections: typeof contentSectionsTable;
  readonly contentSnapshots: typeof contentSnapshotsTable;
  readonly contentState: typeof contentStateTable;
  readonly creditLots: typeof creditLotsTable;
  readonly creditPoolDays: typeof creditPoolDaysTable;
  readonly creditPools: typeof creditPoolsTable;
  readonly creditResetPeriods: typeof creditResetPeriodsTable;
  readonly creditTransactions: typeof creditTransactionsTable;
  readonly curriculumRoutes: typeof curriculumRoutesTable;
  readonly editorClients: typeof editorClientsTable;
  readonly editorDocuments: typeof editorDocumentsTable;
  readonly editorSnapshots: typeof editorSnapshotsTable;
  readonly editorSteps: typeof editorStepsTable;
  readonly emailSuppressions: typeof emailSuppressionsTable;
  readonly examAnswers: typeof examAnswersTable;
  readonly examAssets: typeof examAssetsTable;
  readonly examAttempts: typeof examAttemptsTable;
  readonly examAudio: typeof examAudioTable;
  readonly examQuestions: typeof examQuestionsTable;
  readonly examResults: typeof examResultsTable;
  readonly examScreens: typeof examScreensTable;
  readonly examSignals: typeof examSignalsTable;
  readonly examSittings: typeof examSittingsTable;
  readonly exams: typeof examsTable;
  readonly googleAccounts: typeof googleAccountsTable;
  readonly gradingSchemes: typeof gradingSchemesTable;
  readonly graduationLetters: typeof graduationLettersTable;
  readonly graduations: typeof graduationsTable;
  readonly guardianConsents: typeof guardianConsentsTable;
  readonly guardianLinks: typeof guardianLinksTable;
  readonly guardianRequests: typeof guardianRequestsTable;
  readonly insightCalibrations: typeof insightCalibrationsTable;
  readonly insightDrafts: typeof insightDraftsTable;
  readonly insightMastery: typeof insightMasteryTable;
  readonly insightNarratives: typeof insightNarrativesTable;
  readonly insightScores: typeof insightScoresTable;
  readonly insightShares: typeof insightSharesTable;
  readonly insightTags: typeof insightTagsTable;
  readonly integrationClients: typeof integrationClientsTable;
  readonly integrationDeliveries: typeof integrationDeliveriesTable;
  readonly integrationDevices: typeof integrationDevicesTable;
  readonly integrationRequests: typeof integrationRequestsTable;
  readonly integrationTokens: typeof integrationTokensTable;
  readonly integrationWebhooks: typeof integrationWebhooksTable;
  readonly irtCalibrationRuns: typeof irtCalibrationRunsTable;
  readonly irtScaleItems: typeof irtScaleItemsTable;
  readonly irtScaleVersions: typeof irtScaleVersionsTable;
  readonly journalCursors: typeof journalCursorsTable;
  readonly journalEntries: typeof journalEntriesTable;
  readonly learningPreferences: typeof learningPreferencesTable;
  readonly learningViews: typeof learningViewsTable;
  readonly loginCards: typeof loginCardsTable;
  readonly materialBuckets: typeof materialBucketsTable;
  readonly materialCatalog: typeof materialCatalogTable;
  readonly ninaFiles: typeof ninaFilesTable;
  readonly ninaMemories: typeof ninaMemoriesTable;
  readonly ninaMemoryKeys: typeof ninaMemoryKeysTable;
  readonly ninaMemoryPortraits: typeof ninaMemoryPortraitsTable;
  readonly ninaSummaries: typeof ninaSummariesTable;
  readonly ninaTurns: typeof ninaTurnsTable;
  readonly ninaUploads: typeof ninaUploadsTable;
  readonly noticeMailBudget: typeof noticeMailBudgetTable;
  readonly noticeMails: typeof noticeMailsTable;
  readonly noticePreferences: typeof noticePreferencesTable;
  readonly notifications: typeof notificationsTable;
  readonly onboardingProfiles: typeof onboardingProfilesTable;
  readonly operators: typeof operatorsTable;
  readonly postLikes: typeof postLikesTable;
  readonly posts: typeof postsTable;
  readonly practiceAnswers: typeof practiceAnswersTable;
  readonly practiceQuestions: typeof practiceQuestionsTable;
  readonly practiceSessions: typeof practiceSessionsTable;
  readonly programBuckets: typeof programBucketsTable;
  readonly programCatalog: typeof programCatalogTable;
  readonly progress: typeof progressTable;
  readonly progressAwards: typeof progressAwardsTable;
  readonly pushSubscriptions: typeof pushSubscriptionsTable;
  readonly quranRows: typeof quranRowsTable;
  readonly quranSearch: typeof quranSearchTable;
  readonly reportCards: typeof reportCardsTable;
  readonly rosterEntries: typeof rosterEntriesTable;
  readonly schoolLogins: typeof schoolLoginsTable;
  readonly snapshotBatches: typeof snapshotBatchesTable;
  readonly tenantAssignments: typeof tenantAssignmentsTable;
  readonly tenantCohortMembers: typeof tenantCohortMembersTable;
  readonly tenantCohorts: typeof tenantCohortsTable;
  readonly tenantDrafts: typeof tenantDraftsTable;
  readonly tenantGrants: typeof tenantGrantsTable;
  readonly tenantInvites: typeof tenantInvitesTable;
  readonly tenantKeys: typeof tenantKeysTable;
  readonly tenantPeople: typeof tenantPeopleTable;
  readonly tenantPeriods: typeof tenantPeriodsTable;
  readonly tenantUnits: typeof tenantUnitsTable;
  readonly tenantVisits: typeof tenantVisitsTable;
  readonly tenants: typeof tenantsTable;
  readonly tryoutAttemptPlacements: typeof tryoutAttemptPlacementsTable;
  readonly tryoutAttempts: typeof tryoutAttemptsTable;
  readonly tryoutResponses: typeof tryoutResponsesTable;
  readonly tryoutScores: typeof tryoutScoresTable;
  readonly tryoutSectionAttempts: typeof tryoutSectionAttemptsTable;
  readonly tryoutSetBests: typeof tryoutSetBestsTable;
  readonly tryoutSetProgress: typeof tryoutSetProgressTable;
  readonly userLearningRecents: typeof userLearningRecentsTable;
  readonly users: typeof usersTable;
  readonly vaultKeys: typeof vaultKeysTable;
  readonly vendorEscrows: typeof vendorEscrowsTable;
  readonly vendorSpend: typeof vendorSpendTable;
  readonly welcomeEmailIntents: typeof welcomeEmailIntentsTable;
}> = DatabaseSchema_.make({
  agentClients: agentClientsTable,
  agentCodes: agentCodesTable,
  agentGrants: agentGrantsTable,
  articleBuckets: articleBucketsTable,
  articleCatalog: articleCatalogTable,
  articleCategories: articleCategoriesTable,
  assessmentFlags: assessmentFlagsTable,
  assessmentRows: assessmentRowsTable,
  billingAccounts: billingAccountsTable,
  billingCheckouts: billingCheckoutsTable,
  billingCounters: billingCountersTable,
  billingEvents: billingEventsTable,
  billingGrants: billingGrantsTable,
  billingInvoices: billingInvoicesTable,
  billingPayments: billingPaymentsTable,
  billingSubscriptions: billingSubscriptionsTable,
  bucketFiles: bucketFilesTable,
  bucketUse: bucketUseTable,
  chatShares: chatSharesTable,
  chats: chatsTable,
  classGrades: classGradesTable,
  classTeachers: classTeachersTable,
  classes: classesTable,
  classroomChannels: classroomChannelsTable,
  classroomFileUse: classroomFileUseTable,
  classroomFolders: classroomFoldersTable,
  classroomLibrary: classroomLibraryTable,
  classroomLibraryUploads: classroomLibraryUploadsTable,
  classroomMessages: classroomMessagesTable,
  classroomPassages: classroomPassagesTable,
  classroomPostVotes: classroomPostVotesTable,
  classroomPosts: classroomPostsTable,
  classroomReads: classroomReadsTable,
  classroomScheduled: classroomScheduledTable,
  classroomStars: classroomStarsTable,
  classroomSubmissions: classroomSubmissionsTable,
  classroomTallies: classroomTalliesTable,
  classroomTasks: classroomTasksTable,
  classroomThreads: classroomThreadsTable,
  classroomUploads: classroomUploadsTable,
  commentCounts: commentCountsTable,
  commentLikes: commentLikesTable,
  commentReports: commentReportsTable,
  commentUploads: commentUploadsTable,
  comments: commentsTable,
  connectorConnections: connectorConnectionsTable,
  connectorEvents: connectorEventsTable,
  connectorKeys: connectorKeysTable,
  connectorLinks: connectorLinksTable,
  connectorSecrets: connectorSecretsTable,
  connectorStates: connectorStatesTable,
  contentArtifactFacts: contentArtifactFactsTable,
  contentArtifacts: contentArtifactsTable,
  contentBindings: contentBindingsTable,
  contentCompaction: contentCompactionTable,
  contentHeads: contentHeadsTable,
  contentIndex: contentIndexTable,
  contentItems: contentItemsTable,
  contentKeys: contentKeysTable,
  contentModelBuilds: contentModelBuildsTable,
  contentPaths: contentPathsTable,
  contentReleases: contentReleasesTable,
  contentSectionSources: contentSectionSourcesTable,
  contentSectionState: contentSectionStateTable,
  contentSections: contentSectionsTable,
  contentSnapshots: contentSnapshotsTable,
  contentState: contentStateTable,
  creditLots: creditLotsTable,
  creditPoolDays: creditPoolDaysTable,
  creditPools: creditPoolsTable,
  creditResetPeriods: creditResetPeriodsTable,
  creditTransactions: creditTransactionsTable,
  curriculumRoutes: curriculumRoutesTable,
  editorClients: editorClientsTable,
  editorDocuments: editorDocumentsTable,
  editorSnapshots: editorSnapshotsTable,
  editorSteps: editorStepsTable,
  emailSuppressions: emailSuppressionsTable,
  examAnswers: examAnswersTable,
  examAssets: examAssetsTable,
  examAttempts: examAttemptsTable,
  examAudio: examAudioTable,
  examQuestions: examQuestionsTable,
  examResults: examResultsTable,
  examScreens: examScreensTable,
  examSignals: examSignalsTable,
  examSittings: examSittingsTable,
  exams: examsTable,
  googleAccounts: googleAccountsTable,
  gradingSchemes: gradingSchemesTable,
  graduationLetters: graduationLettersTable,
  graduations: graduationsTable,
  guardianConsents: guardianConsentsTable,
  guardianLinks: guardianLinksTable,
  guardianRequests: guardianRequestsTable,
  insightCalibrations: insightCalibrationsTable,
  insightDrafts: insightDraftsTable,
  insightMastery: insightMasteryTable,
  insightNarratives: insightNarrativesTable,
  insightScores: insightScoresTable,
  insightShares: insightSharesTable,
  insightTags: insightTagsTable,
  integrationClients: integrationClientsTable,
  integrationDeliveries: integrationDeliveriesTable,
  integrationDevices: integrationDevicesTable,
  integrationRequests: integrationRequestsTable,
  integrationTokens: integrationTokensTable,
  integrationWebhooks: integrationWebhooksTable,
  irtCalibrationRuns: irtCalibrationRunsTable,
  irtScaleItems: irtScaleItemsTable,
  irtScaleVersions: irtScaleVersionsTable,
  journalCursors: journalCursorsTable,
  journalEntries: journalEntriesTable,
  learningPreferences: learningPreferencesTable,
  learningViews: learningViewsTable,
  loginCards: loginCardsTable,
  materialBuckets: materialBucketsTable,
  materialCatalog: materialCatalogTable,
  ninaFiles: ninaFilesTable,
  ninaMemories: ninaMemoriesTable,
  ninaMemoryKeys: ninaMemoryKeysTable,
  ninaMemoryPortraits: ninaMemoryPortraitsTable,
  ninaSummaries: ninaSummariesTable,
  ninaTurns: ninaTurnsTable,
  ninaUploads: ninaUploadsTable,
  noticeMailBudget: noticeMailBudgetTable,
  noticeMails: noticeMailsTable,
  noticePreferences: noticePreferencesTable,
  notifications: notificationsTable,
  onboardingProfiles: onboardingProfilesTable,
  operators: operatorsTable,
  postLikes: postLikesTable,
  posts: postsTable,
  practiceAnswers: practiceAnswersTable,
  practiceQuestions: practiceQuestionsTable,
  practiceSessions: practiceSessionsTable,
  programBuckets: programBucketsTable,
  programCatalog: programCatalogTable,
  progress: progressTable,
  progressAwards: progressAwardsTable,
  pushSubscriptions: pushSubscriptionsTable,
  quranRows: quranRowsTable,
  quranSearch: quranSearchTable,
  reportCards: reportCardsTable,
  rosterEntries: rosterEntriesTable,
  schoolLogins: schoolLoginsTable,
  snapshotBatches: snapshotBatchesTable,
  tenantAssignments: tenantAssignmentsTable,
  tenantCohortMembers: tenantCohortMembersTable,
  tenantCohorts: tenantCohortsTable,
  tenantDrafts: tenantDraftsTable,
  tenantGrants: tenantGrantsTable,
  tenantInvites: tenantInvitesTable,
  tenantKeys: tenantKeysTable,
  tenantPeople: tenantPeopleTable,
  tenantPeriods: tenantPeriodsTable,
  tenantUnits: tenantUnitsTable,
  tenantVisits: tenantVisitsTable,
  tenants: tenantsTable,
  tryoutAttemptPlacements: tryoutAttemptPlacementsTable,
  tryoutAttempts: tryoutAttemptsTable,
  tryoutResponses: tryoutResponsesTable,
  tryoutScores: tryoutScoresTable,
  tryoutSectionAttempts: tryoutSectionAttemptsTable,
  tryoutSetBests: tryoutSetBestsTable,
  tryoutSetProgress: tryoutSetProgressTable,
  userLearningRecents: userLearningRecentsTable,
  users: usersTable,
  vaultKeys: vaultKeysTable,
  vendorEscrows: vendorEscrowsTable,
  vendorSpend: vendorSpendTable,
  welcomeEmailIntents: welcomeEmailIntentsTable,
});

export default databaseSchema;
