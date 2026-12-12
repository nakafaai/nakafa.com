import { GroupSpec as GroupSpec_, Spec } from "@confect/core";
import acceptance_accountsSpec from "../acceptance/accounts.spec";
import access_grantsSpec from "../access/grants.spec";
import analytics_captureSpec from "../analytics/capture.spec";
import analytics_erasure_actionSpec from "../analytics/erasure/action.spec";
import auth_accountSpec from "../auth/account.spec";
import auth_callerSpec from "../auth/caller.spec";
import auth_cleanupSpec from "../auth/cleanup.spec";
import auth_coreSpec from "../auth/core.spec";
import auth_deletionSpec from "../auth/deletion.spec";
import auth_deletion_cleanupSpec from "../auth/deletion/cleanup.spec";
import auth_deletion_workflowSpec from "../auth/deletion/workflow.spec";
import auth_grantSpec from "../auth/grant.spec";
import auth_queriesSpec from "../auth/queries.spec";
import auth_schoolSpec from "../auth/school.spec";
import billing_accountsSpec from "../billing/accounts.spec";
import billing_checkoutSpec from "../billing/checkout.spec";
import billing_contractsSpec from "../billing/contracts.spec";
import billing_deletionSpec from "../billing/deletion.spec";
import billing_drawSpec from "../billing/draw.spec";
import billing_eventsSpec from "../billing/events.spec";
import billing_grantsSpec from "../billing/grants.spec";
import billing_polar_schoolSpec from "../billing/polar/school.spec";
import billing_queriesSpec from "../billing/queries.spec";
import billing_receiptsSpec from "../billing/receipts.spec";
import billing_reconcileSpec from "../billing/reconcile.spec";
import billing_reminder_deliverySpec from "../billing/reminder/delivery.spec";
import billing_reminder_internalSpec from "../billing/reminder/internal.spec";
import billing_schoolSpec from "../billing/school.spec";
import billing_sessionsSpec from "../billing/sessions.spec";
import billing_topupSpec from "../billing/topup.spec";
import billing_xendit_cancelSpec from "../billing/xendit/cancel.spec";
import billing_xendit_checkoutSpec from "../billing/xendit/checkout.spec";
import billing_xendit_invoiceSpec from "../billing/xendit/invoice.spec";
import billing_xendit_renewalSpec from "../billing/xendit/renewal.spec";
import bucketSpec from "../bucket.spec";
import chats_mutationsSpec from "../chats/mutations.spec";
import chats_queriesSpec from "../chats/queries.spec";
import classroom_classesSpec from "../classroom/classes.spec";
import classroom_foldersSpec from "../classroom/folders.spec";
import classroom_forum_channelsSpec from "../classroom/forum/channels.spec";
import classroom_forum_filesSpec from "../classroom/forum/files.spec";
import classroom_forum_messagesSpec from "../classroom/forum/messages.spec";
import classroom_forum_ninaSpec from "../classroom/forum/nina.spec";
import classroom_forum_peopleSpec from "../classroom/forum/people.spec";
import classroom_forum_readsSpec from "../classroom/forum/reads.spec";
import classroom_forum_seedSpec from "../classroom/forum/seed.spec";
import classroom_forum_talliesSpec from "../classroom/forum/tallies.spec";
import classroom_forum_threadsSpec from "../classroom/forum/threads.spec";
import classroom_librarySpec from "../classroom/library.spec";
import classroom_passagesSpec from "../classroom/passages.spec";
import classroom_peopleSpec from "../classroom/people.spec";
import classroom_postsSpec from "../classroom/posts.spec";
import classroom_scheduledSpec from "../classroom/scheduled.spec";
import classroom_seedSpec from "../classroom/seed.spec";
import classroom_tasksSpec from "../classroom/tasks.spec";
import classroom_teachersSpec from "../classroom/teachers.spec";
import comments_filesSpec from "../comments/files.spec";
import comments_mutationsSpec from "../comments/mutations.spec";
import comments_queriesSpec from "../comments/queries.spec";
import connectors_classroomSpec from "../connectors/classroom.spec";
import connectors_connectionsSpec from "../connectors/connections.spec";
import connectors_driveSpec from "../connectors/drive.spec";
import connectors_eventsSpec from "../connectors/events.spec";
import connectors_formsSpec from "../connectors/forms.spec";
import connectors_googleSpec from "../connectors/google.spec";
import connectors_seedSpec from "../connectors/seed.spec";
import connectors_syncSpec from "../connectors/sync.spec";
import contentRelease_acceptSpec from "../contentRelease/accept.spec";
import contentRelease_activateSpec from "../contentRelease/activate.spec";
import contentRelease_articleSpec from "../contentRelease/article.spec";
import contentRelease_article_internalSpec from "../contentRelease/article/internal.spec";
import contentRelease_artifactsSpec from "../contentRelease/artifacts.spec";
import contentRelease_cleanupSpec from "../contentRelease/cleanup.spec";
import contentRelease_compactSpec from "../contentRelease/compact.spec";
import contentRelease_envelopeSpec from "../contentRelease/envelope.spec";
import contentRelease_headsSpec from "../contentRelease/heads.spec";
import contentRelease_ingress_dispatchSpec from "../contentRelease/ingress/dispatch.spec";
import contentRelease_itemsSpec from "../contentRelease/items.spec";
import contentRelease_manifestSpec from "../contentRelease/manifest.spec";
import contentRelease_materialSpec from "../contentRelease/material.spec";
import contentRelease_modelsSpec from "../contentRelease/models.spec";
import contentRelease_ownershipSpec from "../contentRelease/ownership.spec";
import contentRelease_pageSpec from "../contentRelease/page.spec";
import contentRelease_programSpec from "../contentRelease/program.spec";
import contentRelease_proof_catalogSpec from "../contentRelease/proof/catalog.spec";
import contentRelease_proof_commitSpec from "../contentRelease/proof/commit.spec";
import contentRelease_proof_pollSpec from "../contentRelease/proof/poll.spec";
import contentRelease_proof_readSpec from "../contentRelease/proof/read.spec";
import contentRelease_proof_routesSpec from "../contentRelease/proof/routes.spec";
import contentRelease_proof_verifySpec from "../contentRelease/proof/verify.spec";
import contentRelease_proof_workflowSpec from "../contentRelease/proof/workflow.spec";
import contentRelease_quranSpec from "../contentRelease/quran.spec";
import contentRelease_recoverySpec from "../contentRelease/recovery.spec";
import contentRelease_referenceSpec from "../contentRelease/reference.spec";
import contentRelease_reference_internalSpec from "../contentRelease/reference/internal.spec";
import contentRelease_rollbackSpec from "../contentRelease/rollback.spec";
import contentRelease_routesSpec from "../contentRelease/routes.spec";
import contentRelease_runtime_activeSpec from "../contentRelease/runtime/active.spec";
import contentRelease_runtime_publication_internalSpec from "../contentRelease/runtime/publication/internal.spec";
import contentRelease_snapshot_batchSpec from "../contentRelease/snapshot/batch.spec";
import contentRelease_snapshot_manifestSpec from "../contentRelease/snapshot/manifest.spec";
import contentRelease_snapshot_readSpec from "../contentRelease/snapshot/read.spec";
import contentRelease_statusSpec from "../contentRelease/status.spec";
import contentRelease_tryoutSpec from "../contentRelease/tryout.spec";
import contentRelease_verifySpec from "../contentRelease/verify.spec";
import contents_mutations_viewsSpec from "../contents/mutations/views.spec";
import contents_queries_recentSpec from "../contents/queries/recent.spec";
import contents_queries_searchSpec from "../contents/queries/search.spec";
import contents_sections_buildSpec from "../contents/sections/build.spec";
import contents_sections_hitsSpec from "../contents/sections/hits.spec";
import contents_sections_rowsSpec from "../contents/sections/rows.spec";
import contents_sections_stateSpec from "../contents/sections/state.spec";
import credits_lotsSpec from "../credits/lots.spec";
import credits_mutationsSpec from "../credits/mutations.spec";
import editor_deletionSpec from "../editor/deletion.spec";
import editor_documentsSpec from "../editor/documents.spec";
import editor_foldSpec from "../editor/fold.spec";
import editor_pruneSpec from "../editor/prune.spec";
import editor_stepsSpec from "../editor/steps.spec";
import emails_digest_deliverySpec from "../emails/digest/delivery.spec";
import emails_digest_internalSpec from "../emails/digest/internal.spec";
import emails_invite_deliverySpec from "../emails/invite/delivery.spec";
import emails_invite_internalSpec from "../emails/invite/internal.spec";
import emails_invite_workflowSpec from "../emails/invite/workflow.spec";
import emails_notice_deliverySpec from "../emails/notice/delivery.spec";
import emails_notice_internalSpec from "../emails/notice/internal.spec";
import emails_retentionSpec from "../emails/retention.spec";
import emails_unsubscribe_requestsSpec from "../emails/unsubscribe/requests.spec";
import emails_welcome_deliverySpec from "../emails/welcome/delivery.spec";
import emails_welcome_internalSpec from "../emails/welcome/internal.spec";
import emails_welcome_reconciliationSpec from "../emails/welcome/reconciliation.spec";
import emails_welcome_workflowSpec from "../emails/welcome/workflow.spec";
import exams_assetsSpec from "../exams/assets.spec";
import exams_examsSpec from "../exams/exams.spec";
import exams_importsSpec from "../exams/imports.spec";
import exams_joinsSpec from "../exams/joins.spec";
import exams_presenceSpec from "../exams/presence.spec";
import exams_questionsSpec from "../exams/questions.spec";
import exams_readsSpec from "../exams/reads.spec";
import exams_results_resultsSpec from "../exams/results/results.spec";
import exams_roomsSpec from "../exams/rooms.spec";
import exams_screensSpec from "../exams/screens.spec";
import exams_seedSpec from "../exams/seed.spec";
import exams_sittingsSpec from "../exams/sittings.spec";
import exams_sittings_timersSpec from "../exams/sittings/timers.spec";
import guardians_familySpec from "../guardians/family.spec";
import guardians_linksSpec from "../guardians/links.spec";
import guardians_requestsSpec from "../guardians/requests.spec";
import guardians_seedSpec from "../guardians/seed.spec";
import identity_cardsSpec from "../identity/cards.spec";
import identity_loginsSpec from "../identity/logins.spec";
import identity_seedSpec from "../identity/seed.spec";
import insight_calibrationSpec from "../insight/calibration.spec";
import insight_draftsSpec from "../insight/drafts.spec";
import insight_narrativesSpec from "../insight/narratives.spec";
import insight_observeSpec from "../insight/observe.spec";
import insight_practiceSpec from "../insight/practice.spec";
import insight_readsSpec from "../insight/reads.spec";
import insight_retentionSpec from "../insight/retention.spec";
import insight_tagsSpec from "../insight/tags.spec";
import integrations_clientsSpec from "../integrations/clients.spec";
import integrations_devicesSpec from "../integrations/devices.spec";
import integrations_hooksSpec from "../integrations/hooks.spec";
import integrations_readsSpec from "../integrations/reads.spec";
import integrations_tokensSpec from "../integrations/tokens.spec";
import integrations_webhooksSpec from "../integrations/webhooks.spec";
import integrations_writesSpec from "../integrations/writes.spec";
import journal_auditSpec from "../journal/audit.spec";
import learningPreferences_mutationsSpec from "../learningPreferences/mutations.spec";
import learningPreferences_queriesSpec from "../learningPreferences/queries.spec";
import nina_briefSpec from "../nina/brief.spec";
import nina_conversationSpec from "../nina/conversation.spec";
import nina_documentsSpec from "../nina/documents.spec";
import nina_focusSpec from "../nina/focus.spec";
import nina_judgmentSpec from "../nina/judgment.spec";
import nina_lifecycleSpec from "../nina/lifecycle.spec";
import nina_memorySpec from "../nina/memory.spec";
import nina_messagesSpec from "../nina/messages.spec";
import nina_phaseSpec from "../nina/phase.spec";
import nina_portraitSpec from "../nina/portrait.spec";
import nina_portrait_buildSpec from "../nina/portrait/build.spec";
import nina_presentationSpec from "../nina/presentation.spec";
import nina_responseSpec from "../nina/response.spec";
import nina_sealedSpec from "../nina/sealed.spec";
import nina_summariesSpec from "../nina/summaries.spec";
import nina_turnsSpec from "../nina/turns.spec";
import nina_uploadsSpec from "../nina/uploads.spec";
import nina_usageSpec from "../nina/usage.spec";
import nina_waitsSpec from "../nina/waits.spec";
import notifications_consumeSpec from "../notifications/consume.spec";
import notifications_deliverSpec from "../notifications/deliver.spec";
import notifications_fanoutSpec from "../notifications/fanout.spec";
import notifications_inboxSpec from "../notifications/inbox.spec";
import notifications_personalSpec from "../notifications/personal.spec";
import notifications_preferencesSpec from "../notifications/preferences.spec";
import notifications_purgeSpec from "../notifications/purge.spec";
import notifications_pushSpec from "../notifications/push.spec";
import notifications_readSpec from "../notifications/read.spec";
import notifications_sittingsSpec from "../notifications/sittings.spec";
import notifications_tasksSpec from "../notifications/tasks.spec";
import onboarding_mutationsSpec from "../onboarding/mutations.spec";
import onboarding_queriesSpec from "../onboarding/queries.spec";
import operators_expirySpec from "../operators/expiry.spec";
import operators_staffSpec from "../operators/staff.spec";
import operators_tenantsSpec from "../operators/tenants.spec";
import operators_visitsSpec from "../operators/visits.spec";
import posts_cleanupSpec from "../posts/cleanup.spec";
import posts_mutationsSpec from "../posts/mutations.spec";
import posts_queriesSpec from "../posts/queries.spec";
import practice_sessionsSpec from "../practice/sessions.spec";
import privacy_recoverySpec from "../privacy/recovery.spec";
import progress_queriesSpec from "../progress/queries.spec";
import records_checksSpec from "../records/checks.spec";
import records_drawSpec from "../records/draw.spec";
import records_exportsSpec from "../records/exports.spec";
import records_gradesSpec from "../records/grades.spec";
import records_graduationsSpec from "../records/graduations.spec";
import records_lettersSpec from "../records/letters.spec";
import records_printsSpec from "../records/prints.spec";
import records_reportsSpec from "../records/reports.spec";
import records_schemesSpec from "../records/schemes.spec";
import records_seedSpec from "../records/seed.spec";
import roster_entriesSpec from "../roster/entries.spec";
import roster_exportsSpec from "../roster/exports.spec";
import roster_importsSpec from "../roster/imports.spec";
import routes_agent_quotaSpec from "../routes/agent/quota.spec";
import spend_escrowSpec from "../spend/escrow.spec";
import tenancy_assignmentsSpec from "../tenancy/assignments.spec";
import tenancy_claimsSpec from "../tenancy/claims.spec";
import tenancy_cohortsSpec from "../tenancy/cohorts.spec";
import tenancy_expirySpec from "../tenancy/expiry.spec";
import tenancy_holdersSpec from "../tenancy/holders.spec";
import tenancy_invitesSpec from "../tenancy/invites.spec";
import tenancy_logoSpec from "../tenancy/logo.spec";
import tenancy_membershipsSpec from "../tenancy/memberships.spec";
import tenancy_peopleSpec from "../tenancy/people.spec";
import tenancy_periodsSpec from "../tenancy/periods.spec";
import tenancy_placementsSpec from "../tenancy/placements.spec";
import tenancy_profileSpec from "../tenancy/profile.spec";
import tenancy_provisionSpec from "../tenancy/provision.spec";
import tenancy_rosterSpec from "../tenancy/roster.spec";
import tenancy_seedSpec from "../tenancy/seed.spec";
import tenancy_settingsSpec from "../tenancy/settings.spec";
import tenancy_setupSpec from "../tenancy/setup.spec";
import tenancy_startSpec from "../tenancy/start.spec";
import tenancy_unitsSpec from "../tenancy/units.spec";
import tenancy_viewerSpec from "../tenancy/viewer.spec";
import triggers_chats_cleanupSpec from "../triggers/chats/cleanup.spec";
import triggers_comments_cleanupSpec from "../triggers/comments/cleanup.spec";
import tryouts_mutations_accessSpec from "../tryouts/mutations/access.spec";
import tryouts_mutations_attemptsSpec from "../tryouts/mutations/attempts.spec";
import tryouts_mutations_expirySpec from "../tryouts/mutations/expiry.spec";
import tryouts_mutations_responsesSpec from "../tryouts/mutations/responses.spec";
import tryouts_mutations_sectionsSpec from "../tryouts/mutations/sections.spec";
import tryouts_queries_accessSpec from "../tryouts/queries/access.spec";
import tryouts_queries_attemptPageSpec from "../tryouts/queries/attemptPage.spec";
import tryouts_queries_catalogSpec from "../tryouts/queries/catalog.spec";
import tryouts_queries_historySpec from "../tryouts/queries/history.spec";
import tryouts_queries_ranksSpec from "../tryouts/queries/ranks.spec";
import tryouts_queries_runtimeSpec from "../tryouts/queries/runtime.spec";
import tryouts_queries_setsSpec from "../tryouts/queries/sets.spec";
import tryouts_reminders_deliverySpec from "../tryouts/reminders/delivery.spec";
import tryouts_reminders_jobsSpec from "../tryouts/reminders/jobs.spec";
import users_mutationsSpec from "../users/mutations.spec";
import users_queriesSpec from "../users/queries.spec";
import vault_keysSpec from "../vault/keys.spec";

/**
 * Function contract for the application, assembled from its group specs. Use it
 * to inspect the complete function tree without loading handler implementations
 * or evaluating the functions' schema factories.
 *
 * @category models
 */
const spec: Spec.Spec<{
  readonly acceptance: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "acceptance", never, GroupSpec_.NamedAt<typeof acceptance_accountsSpec, "accounts">>, "acceptance">;
  readonly access: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "access", never, GroupSpec_.NamedAt<typeof access_grantsSpec, "grants">>, "access">;
  readonly analytics: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "analytics", never, GroupSpec_.NamedAt<typeof analytics_captureSpec, "capture"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "erasure", never, GroupSpec_.NamedAt<typeof analytics_erasure_actionSpec, "action">>, "erasure">>, "analytics">;
  readonly auth: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "auth", never, GroupSpec_.NamedAt<typeof auth_accountSpec, "account"> | GroupSpec_.NamedAt<typeof auth_callerSpec, "caller"> | GroupSpec_.NamedAt<typeof auth_cleanupSpec, "cleanup"> | GroupSpec_.NamedAt<typeof auth_coreSpec, "core"> | GroupSpec_.NamedAt<GroupSpec_.AddGroups<typeof auth_deletionSpec, GroupSpec_.NamedAt<typeof auth_deletion_cleanupSpec, "cleanup"> | GroupSpec_.NamedAt<typeof auth_deletion_workflowSpec, "workflow">>, "deletion"> | GroupSpec_.NamedAt<typeof auth_grantSpec, "grant"> | GroupSpec_.NamedAt<typeof auth_queriesSpec, "queries"> | GroupSpec_.NamedAt<typeof auth_schoolSpec, "school">>, "auth">;
  readonly billing: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "billing", never, GroupSpec_.NamedAt<typeof billing_accountsSpec, "accounts"> | GroupSpec_.NamedAt<typeof billing_checkoutSpec, "checkout"> | GroupSpec_.NamedAt<typeof billing_contractsSpec, "contracts"> | GroupSpec_.NamedAt<typeof billing_deletionSpec, "deletion"> | GroupSpec_.NamedAt<typeof billing_drawSpec, "draw"> | GroupSpec_.NamedAt<typeof billing_eventsSpec, "events"> | GroupSpec_.NamedAt<typeof billing_grantsSpec, "grants"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "polar", never, GroupSpec_.NamedAt<typeof billing_polar_schoolSpec, "school">>, "polar"> | GroupSpec_.NamedAt<typeof billing_queriesSpec, "queries"> | GroupSpec_.NamedAt<typeof billing_receiptsSpec, "receipts"> | GroupSpec_.NamedAt<typeof billing_reconcileSpec, "reconcile"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "reminder", never, GroupSpec_.NamedAt<typeof billing_reminder_deliverySpec, "delivery"> | GroupSpec_.NamedAt<typeof billing_reminder_internalSpec, "internal">>, "reminder"> | GroupSpec_.NamedAt<typeof billing_schoolSpec, "school"> | GroupSpec_.NamedAt<typeof billing_sessionsSpec, "sessions"> | GroupSpec_.NamedAt<typeof billing_topupSpec, "topup"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "xendit", never, GroupSpec_.NamedAt<typeof billing_xendit_cancelSpec, "cancel"> | GroupSpec_.NamedAt<typeof billing_xendit_checkoutSpec, "checkout"> | GroupSpec_.NamedAt<typeof billing_xendit_invoiceSpec, "invoice"> | GroupSpec_.NamedAt<typeof billing_xendit_renewalSpec, "renewal">>, "xendit">>, "billing">;
  readonly bucket: GroupSpec_.NamedAt<typeof bucketSpec, "bucket">;
  readonly chats: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "chats", never, GroupSpec_.NamedAt<typeof chats_mutationsSpec, "mutations"> | GroupSpec_.NamedAt<typeof chats_queriesSpec, "queries">>, "chats">;
  readonly classroom: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "classroom", never, GroupSpec_.NamedAt<typeof classroom_classesSpec, "classes"> | GroupSpec_.NamedAt<typeof classroom_foldersSpec, "folders"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "forum", never, GroupSpec_.NamedAt<typeof classroom_forum_channelsSpec, "channels"> | GroupSpec_.NamedAt<typeof classroom_forum_filesSpec, "files"> | GroupSpec_.NamedAt<typeof classroom_forum_messagesSpec, "messages"> | GroupSpec_.NamedAt<typeof classroom_forum_ninaSpec, "nina"> | GroupSpec_.NamedAt<typeof classroom_forum_peopleSpec, "people"> | GroupSpec_.NamedAt<typeof classroom_forum_readsSpec, "reads"> | GroupSpec_.NamedAt<typeof classroom_forum_seedSpec, "seed"> | GroupSpec_.NamedAt<typeof classroom_forum_talliesSpec, "tallies"> | GroupSpec_.NamedAt<typeof classroom_forum_threadsSpec, "threads">>, "forum"> | GroupSpec_.NamedAt<typeof classroom_librarySpec, "library"> | GroupSpec_.NamedAt<typeof classroom_passagesSpec, "passages"> | GroupSpec_.NamedAt<typeof classroom_peopleSpec, "people"> | GroupSpec_.NamedAt<typeof classroom_postsSpec, "posts"> | GroupSpec_.NamedAt<typeof classroom_scheduledSpec, "scheduled"> | GroupSpec_.NamedAt<typeof classroom_seedSpec, "seed"> | GroupSpec_.NamedAt<typeof classroom_tasksSpec, "tasks"> | GroupSpec_.NamedAt<typeof classroom_teachersSpec, "teachers">>, "classroom">;
  readonly comments: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "comments", never, GroupSpec_.NamedAt<typeof comments_filesSpec, "files"> | GroupSpec_.NamedAt<typeof comments_mutationsSpec, "mutations"> | GroupSpec_.NamedAt<typeof comments_queriesSpec, "queries">>, "comments">;
  readonly connectors: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "connectors", never, GroupSpec_.NamedAt<typeof connectors_classroomSpec, "classroom"> | GroupSpec_.NamedAt<typeof connectors_connectionsSpec, "connections"> | GroupSpec_.NamedAt<typeof connectors_driveSpec, "drive"> | GroupSpec_.NamedAt<typeof connectors_eventsSpec, "events"> | GroupSpec_.NamedAt<typeof connectors_formsSpec, "forms"> | GroupSpec_.NamedAt<typeof connectors_googleSpec, "google"> | GroupSpec_.NamedAt<typeof connectors_seedSpec, "seed"> | GroupSpec_.NamedAt<typeof connectors_syncSpec, "sync">>, "connectors">;
  readonly contentRelease: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "contentRelease", never, GroupSpec_.NamedAt<typeof contentRelease_acceptSpec, "accept"> | GroupSpec_.NamedAt<typeof contentRelease_activateSpec, "activate"> | GroupSpec_.NamedAt<GroupSpec_.AddGroups<typeof contentRelease_articleSpec, GroupSpec_.NamedAt<typeof contentRelease_article_internalSpec, "internal">>, "article"> | GroupSpec_.NamedAt<typeof contentRelease_artifactsSpec, "artifacts"> | GroupSpec_.NamedAt<typeof contentRelease_cleanupSpec, "cleanup"> | GroupSpec_.NamedAt<typeof contentRelease_compactSpec, "compact"> | GroupSpec_.NamedAt<typeof contentRelease_envelopeSpec, "envelope"> | GroupSpec_.NamedAt<typeof contentRelease_headsSpec, "heads"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "ingress", never, GroupSpec_.NamedAt<typeof contentRelease_ingress_dispatchSpec, "dispatch">>, "ingress"> | GroupSpec_.NamedAt<typeof contentRelease_itemsSpec, "items"> | GroupSpec_.NamedAt<typeof contentRelease_manifestSpec, "manifest"> | GroupSpec_.NamedAt<typeof contentRelease_materialSpec, "material"> | GroupSpec_.NamedAt<typeof contentRelease_modelsSpec, "models"> | GroupSpec_.NamedAt<typeof contentRelease_ownershipSpec, "ownership"> | GroupSpec_.NamedAt<typeof contentRelease_pageSpec, "page"> | GroupSpec_.NamedAt<typeof contentRelease_programSpec, "program"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "proof", never, GroupSpec_.NamedAt<typeof contentRelease_proof_catalogSpec, "catalog"> | GroupSpec_.NamedAt<typeof contentRelease_proof_commitSpec, "commit"> | GroupSpec_.NamedAt<typeof contentRelease_proof_pollSpec, "poll"> | GroupSpec_.NamedAt<typeof contentRelease_proof_readSpec, "read"> | GroupSpec_.NamedAt<typeof contentRelease_proof_routesSpec, "routes"> | GroupSpec_.NamedAt<typeof contentRelease_proof_verifySpec, "verify"> | GroupSpec_.NamedAt<typeof contentRelease_proof_workflowSpec, "workflow">>, "proof"> | GroupSpec_.NamedAt<typeof contentRelease_quranSpec, "quran"> | GroupSpec_.NamedAt<typeof contentRelease_recoverySpec, "recovery"> | GroupSpec_.NamedAt<GroupSpec_.AddGroups<typeof contentRelease_referenceSpec, GroupSpec_.NamedAt<typeof contentRelease_reference_internalSpec, "internal">>, "reference"> | GroupSpec_.NamedAt<typeof contentRelease_rollbackSpec, "rollback"> | GroupSpec_.NamedAt<typeof contentRelease_routesSpec, "routes"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "runtime", never, GroupSpec_.NamedAt<typeof contentRelease_runtime_activeSpec, "active"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "publication", never, GroupSpec_.NamedAt<typeof contentRelease_runtime_publication_internalSpec, "internal">>, "publication">>, "runtime"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "snapshot", never, GroupSpec_.NamedAt<typeof contentRelease_snapshot_batchSpec, "batch"> | GroupSpec_.NamedAt<typeof contentRelease_snapshot_manifestSpec, "manifest"> | GroupSpec_.NamedAt<typeof contentRelease_snapshot_readSpec, "read">>, "snapshot"> | GroupSpec_.NamedAt<typeof contentRelease_statusSpec, "status"> | GroupSpec_.NamedAt<typeof contentRelease_tryoutSpec, "tryout"> | GroupSpec_.NamedAt<typeof contentRelease_verifySpec, "verify">>, "contentRelease">;
  readonly contents: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "contents", never, GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "mutations", never, GroupSpec_.NamedAt<typeof contents_mutations_viewsSpec, "views">>, "mutations"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "queries", never, GroupSpec_.NamedAt<typeof contents_queries_recentSpec, "recent"> | GroupSpec_.NamedAt<typeof contents_queries_searchSpec, "search">>, "queries"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "sections", never, GroupSpec_.NamedAt<typeof contents_sections_buildSpec, "build"> | GroupSpec_.NamedAt<typeof contents_sections_hitsSpec, "hits"> | GroupSpec_.NamedAt<typeof contents_sections_rowsSpec, "rows"> | GroupSpec_.NamedAt<typeof contents_sections_stateSpec, "state">>, "sections">>, "contents">;
  readonly credits: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "credits", never, GroupSpec_.NamedAt<typeof credits_lotsSpec, "lots"> | GroupSpec_.NamedAt<typeof credits_mutationsSpec, "mutations">>, "credits">;
  readonly editor: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "editor", never, GroupSpec_.NamedAt<typeof editor_deletionSpec, "deletion"> | GroupSpec_.NamedAt<typeof editor_documentsSpec, "documents"> | GroupSpec_.NamedAt<typeof editor_foldSpec, "fold"> | GroupSpec_.NamedAt<typeof editor_pruneSpec, "prune"> | GroupSpec_.NamedAt<typeof editor_stepsSpec, "steps">>, "editor">;
  readonly emails: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "emails", never, GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "digest", never, GroupSpec_.NamedAt<typeof emails_digest_deliverySpec, "delivery"> | GroupSpec_.NamedAt<typeof emails_digest_internalSpec, "internal">>, "digest"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "invite", never, GroupSpec_.NamedAt<typeof emails_invite_deliverySpec, "delivery"> | GroupSpec_.NamedAt<typeof emails_invite_internalSpec, "internal"> | GroupSpec_.NamedAt<typeof emails_invite_workflowSpec, "workflow">>, "invite"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "notice", never, GroupSpec_.NamedAt<typeof emails_notice_deliverySpec, "delivery"> | GroupSpec_.NamedAt<typeof emails_notice_internalSpec, "internal">>, "notice"> | GroupSpec_.NamedAt<typeof emails_retentionSpec, "retention"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "unsubscribe", never, GroupSpec_.NamedAt<typeof emails_unsubscribe_requestsSpec, "requests">>, "unsubscribe"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "welcome", never, GroupSpec_.NamedAt<typeof emails_welcome_deliverySpec, "delivery"> | GroupSpec_.NamedAt<typeof emails_welcome_internalSpec, "internal"> | GroupSpec_.NamedAt<typeof emails_welcome_reconciliationSpec, "reconciliation"> | GroupSpec_.NamedAt<typeof emails_welcome_workflowSpec, "workflow">>, "welcome">>, "emails">;
  readonly exams: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "exams", never, GroupSpec_.NamedAt<typeof exams_assetsSpec, "assets"> | GroupSpec_.NamedAt<typeof exams_examsSpec, "exams"> | GroupSpec_.NamedAt<typeof exams_importsSpec, "imports"> | GroupSpec_.NamedAt<typeof exams_joinsSpec, "joins"> | GroupSpec_.NamedAt<typeof exams_presenceSpec, "presence"> | GroupSpec_.NamedAt<typeof exams_questionsSpec, "questions"> | GroupSpec_.NamedAt<typeof exams_readsSpec, "reads"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "results", never, GroupSpec_.NamedAt<typeof exams_results_resultsSpec, "results">>, "results"> | GroupSpec_.NamedAt<typeof exams_roomsSpec, "rooms"> | GroupSpec_.NamedAt<typeof exams_screensSpec, "screens"> | GroupSpec_.NamedAt<typeof exams_seedSpec, "seed"> | GroupSpec_.NamedAt<GroupSpec_.AddGroups<typeof exams_sittingsSpec, GroupSpec_.NamedAt<typeof exams_sittings_timersSpec, "timers">>, "sittings">>, "exams">;
  readonly guardians: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "guardians", never, GroupSpec_.NamedAt<typeof guardians_familySpec, "family"> | GroupSpec_.NamedAt<typeof guardians_linksSpec, "links"> | GroupSpec_.NamedAt<typeof guardians_requestsSpec, "requests"> | GroupSpec_.NamedAt<typeof guardians_seedSpec, "seed">>, "guardians">;
  readonly identity: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "identity", never, GroupSpec_.NamedAt<typeof identity_cardsSpec, "cards"> | GroupSpec_.NamedAt<typeof identity_loginsSpec, "logins"> | GroupSpec_.NamedAt<typeof identity_seedSpec, "seed">>, "identity">;
  readonly insight: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "insight", never, GroupSpec_.NamedAt<typeof insight_calibrationSpec, "calibration"> | GroupSpec_.NamedAt<typeof insight_draftsSpec, "drafts"> | GroupSpec_.NamedAt<typeof insight_narrativesSpec, "narratives"> | GroupSpec_.NamedAt<typeof insight_observeSpec, "observe"> | GroupSpec_.NamedAt<typeof insight_practiceSpec, "practice"> | GroupSpec_.NamedAt<typeof insight_readsSpec, "reads"> | GroupSpec_.NamedAt<typeof insight_retentionSpec, "retention"> | GroupSpec_.NamedAt<typeof insight_tagsSpec, "tags">>, "insight">;
  readonly integrations: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "integrations", never, GroupSpec_.NamedAt<typeof integrations_clientsSpec, "clients"> | GroupSpec_.NamedAt<typeof integrations_devicesSpec, "devices"> | GroupSpec_.NamedAt<typeof integrations_hooksSpec, "hooks"> | GroupSpec_.NamedAt<typeof integrations_readsSpec, "reads"> | GroupSpec_.NamedAt<typeof integrations_tokensSpec, "tokens"> | GroupSpec_.NamedAt<typeof integrations_webhooksSpec, "webhooks"> | GroupSpec_.NamedAt<typeof integrations_writesSpec, "writes">>, "integrations">;
  readonly journal: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "journal", never, GroupSpec_.NamedAt<typeof journal_auditSpec, "audit">>, "journal">;
  readonly learningPreferences: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "learningPreferences", never, GroupSpec_.NamedAt<typeof learningPreferences_mutationsSpec, "mutations"> | GroupSpec_.NamedAt<typeof learningPreferences_queriesSpec, "queries">>, "learningPreferences">;
  readonly nina: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "nina", never, GroupSpec_.NamedAt<typeof nina_briefSpec, "brief"> | GroupSpec_.NamedAt<typeof nina_conversationSpec, "conversation"> | GroupSpec_.NamedAt<typeof nina_documentsSpec, "documents"> | GroupSpec_.NamedAt<typeof nina_focusSpec, "focus"> | GroupSpec_.NamedAt<typeof nina_judgmentSpec, "judgment"> | GroupSpec_.NamedAt<typeof nina_lifecycleSpec, "lifecycle"> | GroupSpec_.NamedAt<typeof nina_memorySpec, "memory"> | GroupSpec_.NamedAt<typeof nina_messagesSpec, "messages"> | GroupSpec_.NamedAt<typeof nina_phaseSpec, "phase"> | GroupSpec_.NamedAt<GroupSpec_.AddGroups<typeof nina_portraitSpec, GroupSpec_.NamedAt<typeof nina_portrait_buildSpec, "build">>, "portrait"> | GroupSpec_.NamedAt<typeof nina_presentationSpec, "presentation"> | GroupSpec_.NamedAt<typeof nina_responseSpec, "response"> | GroupSpec_.NamedAt<typeof nina_sealedSpec, "sealed"> | GroupSpec_.NamedAt<typeof nina_summariesSpec, "summaries"> | GroupSpec_.NamedAt<typeof nina_turnsSpec, "turns"> | GroupSpec_.NamedAt<typeof nina_uploadsSpec, "uploads"> | GroupSpec_.NamedAt<typeof nina_usageSpec, "usage"> | GroupSpec_.NamedAt<typeof nina_waitsSpec, "waits">>, "nina">;
  readonly notifications: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "notifications", never, GroupSpec_.NamedAt<typeof notifications_consumeSpec, "consume"> | GroupSpec_.NamedAt<typeof notifications_deliverSpec, "deliver"> | GroupSpec_.NamedAt<typeof notifications_fanoutSpec, "fanout"> | GroupSpec_.NamedAt<typeof notifications_inboxSpec, "inbox"> | GroupSpec_.NamedAt<typeof notifications_personalSpec, "personal"> | GroupSpec_.NamedAt<typeof notifications_preferencesSpec, "preferences"> | GroupSpec_.NamedAt<typeof notifications_purgeSpec, "purge"> | GroupSpec_.NamedAt<typeof notifications_pushSpec, "push"> | GroupSpec_.NamedAt<typeof notifications_readSpec, "read"> | GroupSpec_.NamedAt<typeof notifications_sittingsSpec, "sittings"> | GroupSpec_.NamedAt<typeof notifications_tasksSpec, "tasks">>, "notifications">;
  readonly onboarding: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "onboarding", never, GroupSpec_.NamedAt<typeof onboarding_mutationsSpec, "mutations"> | GroupSpec_.NamedAt<typeof onboarding_queriesSpec, "queries">>, "onboarding">;
  readonly operators: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "operators", never, GroupSpec_.NamedAt<typeof operators_expirySpec, "expiry"> | GroupSpec_.NamedAt<typeof operators_staffSpec, "staff"> | GroupSpec_.NamedAt<typeof operators_tenantsSpec, "tenants"> | GroupSpec_.NamedAt<typeof operators_visitsSpec, "visits">>, "operators">;
  readonly posts: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "posts", never, GroupSpec_.NamedAt<typeof posts_cleanupSpec, "cleanup"> | GroupSpec_.NamedAt<typeof posts_mutationsSpec, "mutations"> | GroupSpec_.NamedAt<typeof posts_queriesSpec, "queries">>, "posts">;
  readonly practice: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "practice", never, GroupSpec_.NamedAt<typeof practice_sessionsSpec, "sessions">>, "practice">;
  readonly privacy: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "privacy", never, GroupSpec_.NamedAt<typeof privacy_recoverySpec, "recovery">>, "privacy">;
  readonly progress: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "progress", never, GroupSpec_.NamedAt<typeof progress_queriesSpec, "queries">>, "progress">;
  readonly records: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "records", never, GroupSpec_.NamedAt<typeof records_checksSpec, "checks"> | GroupSpec_.NamedAt<typeof records_drawSpec, "draw"> | GroupSpec_.NamedAt<typeof records_exportsSpec, "exports"> | GroupSpec_.NamedAt<typeof records_gradesSpec, "grades"> | GroupSpec_.NamedAt<typeof records_graduationsSpec, "graduations"> | GroupSpec_.NamedAt<typeof records_lettersSpec, "letters"> | GroupSpec_.NamedAt<typeof records_printsSpec, "prints"> | GroupSpec_.NamedAt<typeof records_reportsSpec, "reports"> | GroupSpec_.NamedAt<typeof records_schemesSpec, "schemes"> | GroupSpec_.NamedAt<typeof records_seedSpec, "seed">>, "records">;
  readonly roster: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "roster", never, GroupSpec_.NamedAt<typeof roster_entriesSpec, "entries"> | GroupSpec_.NamedAt<typeof roster_exportsSpec, "exports"> | GroupSpec_.NamedAt<typeof roster_importsSpec, "imports">>, "roster">;
  readonly routes: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "routes", never, GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "agent", never, GroupSpec_.NamedAt<typeof routes_agent_quotaSpec, "quota">>, "agent">>, "routes">;
  readonly spend: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "spend", never, GroupSpec_.NamedAt<typeof spend_escrowSpec, "escrow">>, "spend">;
  readonly tenancy: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "tenancy", never, GroupSpec_.NamedAt<typeof tenancy_assignmentsSpec, "assignments"> | GroupSpec_.NamedAt<typeof tenancy_claimsSpec, "claims"> | GroupSpec_.NamedAt<typeof tenancy_cohortsSpec, "cohorts"> | GroupSpec_.NamedAt<typeof tenancy_expirySpec, "expiry"> | GroupSpec_.NamedAt<typeof tenancy_holdersSpec, "holders"> | GroupSpec_.NamedAt<typeof tenancy_invitesSpec, "invites"> | GroupSpec_.NamedAt<typeof tenancy_logoSpec, "logo"> | GroupSpec_.NamedAt<typeof tenancy_membershipsSpec, "memberships"> | GroupSpec_.NamedAt<typeof tenancy_peopleSpec, "people"> | GroupSpec_.NamedAt<typeof tenancy_periodsSpec, "periods"> | GroupSpec_.NamedAt<typeof tenancy_placementsSpec, "placements"> | GroupSpec_.NamedAt<typeof tenancy_profileSpec, "profile"> | GroupSpec_.NamedAt<typeof tenancy_provisionSpec, "provision"> | GroupSpec_.NamedAt<typeof tenancy_rosterSpec, "roster"> | GroupSpec_.NamedAt<typeof tenancy_seedSpec, "seed"> | GroupSpec_.NamedAt<typeof tenancy_settingsSpec, "settings"> | GroupSpec_.NamedAt<typeof tenancy_setupSpec, "setup"> | GroupSpec_.NamedAt<typeof tenancy_startSpec, "start"> | GroupSpec_.NamedAt<typeof tenancy_unitsSpec, "units"> | GroupSpec_.NamedAt<typeof tenancy_viewerSpec, "viewer">>, "tenancy">;
  readonly triggers: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "triggers", never, GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "chats", never, GroupSpec_.NamedAt<typeof triggers_chats_cleanupSpec, "cleanup">>, "chats"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "comments", never, GroupSpec_.NamedAt<typeof triggers_comments_cleanupSpec, "cleanup">>, "comments">>, "triggers">;
  readonly tryouts: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "tryouts", never, GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "mutations", never, GroupSpec_.NamedAt<typeof tryouts_mutations_accessSpec, "access"> | GroupSpec_.NamedAt<typeof tryouts_mutations_attemptsSpec, "attempts"> | GroupSpec_.NamedAt<typeof tryouts_mutations_expirySpec, "expiry"> | GroupSpec_.NamedAt<typeof tryouts_mutations_responsesSpec, "responses"> | GroupSpec_.NamedAt<typeof tryouts_mutations_sectionsSpec, "sections">>, "mutations"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "queries", never, GroupSpec_.NamedAt<typeof tryouts_queries_accessSpec, "access"> | GroupSpec_.NamedAt<typeof tryouts_queries_attemptPageSpec, "attemptPage"> | GroupSpec_.NamedAt<typeof tryouts_queries_catalogSpec, "catalog"> | GroupSpec_.NamedAt<typeof tryouts_queries_historySpec, "history"> | GroupSpec_.NamedAt<typeof tryouts_queries_ranksSpec, "ranks"> | GroupSpec_.NamedAt<typeof tryouts_queries_runtimeSpec, "runtime"> | GroupSpec_.NamedAt<typeof tryouts_queries_setsSpec, "sets">>, "queries"> | GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "reminders", never, GroupSpec_.NamedAt<typeof tryouts_reminders_deliverySpec, "delivery"> | GroupSpec_.NamedAt<typeof tryouts_reminders_jobsSpec, "jobs">>, "reminders">>, "tryouts">;
  readonly users: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "users", never, GroupSpec_.NamedAt<typeof users_mutationsSpec, "mutations"> | GroupSpec_.NamedAt<typeof users_queriesSpec, "queries">>, "users">;
  readonly vault: GroupSpec_.NamedAt<GroupSpec_.GroupSpec<"Convex", "vault", never, GroupSpec_.NamedAt<typeof vault_keysSpec, "keys">>, "vault">;
}> = Spec.fromGroups({
  ["acceptance"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["accounts"]: acceptance_accountsSpec,
  }),
  ["access"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["grants"]: access_grantsSpec,
  }),
  ["analytics"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["capture"]: analytics_captureSpec,
    ["erasure"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["action"]: analytics_erasure_actionSpec,
    }),
  }),
  ["auth"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["account"]: auth_accountSpec,
    ["caller"]: auth_callerSpec,
    ["cleanup"]: auth_cleanupSpec,
    ["core"]: auth_coreSpec,
    ["deletion"]: GroupSpec_.addGroupsAt(auth_deletionSpec, {
      ["cleanup"]: auth_deletion_cleanupSpec,
      ["workflow"]: auth_deletion_workflowSpec,
    }),
    ["grant"]: auth_grantSpec,
    ["queries"]: auth_queriesSpec,
    ["school"]: auth_schoolSpec,
  }),
  ["billing"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["accounts"]: billing_accountsSpec,
    ["checkout"]: billing_checkoutSpec,
    ["contracts"]: billing_contractsSpec,
    ["deletion"]: billing_deletionSpec,
    ["draw"]: billing_drawSpec,
    ["events"]: billing_eventsSpec,
    ["grants"]: billing_grantsSpec,
    ["polar"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["school"]: billing_polar_schoolSpec,
    }),
    ["queries"]: billing_queriesSpec,
    ["receipts"]: billing_receiptsSpec,
    ["reconcile"]: billing_reconcileSpec,
    ["reminder"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["delivery"]: billing_reminder_deliverySpec,
      ["internal"]: billing_reminder_internalSpec,
    }),
    ["school"]: billing_schoolSpec,
    ["sessions"]: billing_sessionsSpec,
    ["topup"]: billing_topupSpec,
    ["xendit"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["cancel"]: billing_xendit_cancelSpec,
      ["checkout"]: billing_xendit_checkoutSpec,
      ["invoice"]: billing_xendit_invoiceSpec,
      ["renewal"]: billing_xendit_renewalSpec,
    }),
  }),
  ["bucket"]: bucketSpec,
  ["chats"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["mutations"]: chats_mutationsSpec,
    ["queries"]: chats_queriesSpec,
  }),
  ["classroom"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["classes"]: classroom_classesSpec,
    ["folders"]: classroom_foldersSpec,
    ["forum"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["channels"]: classroom_forum_channelsSpec,
      ["files"]: classroom_forum_filesSpec,
      ["messages"]: classroom_forum_messagesSpec,
      ["nina"]: classroom_forum_ninaSpec,
      ["people"]: classroom_forum_peopleSpec,
      ["reads"]: classroom_forum_readsSpec,
      ["seed"]: classroom_forum_seedSpec,
      ["tallies"]: classroom_forum_talliesSpec,
      ["threads"]: classroom_forum_threadsSpec,
    }),
    ["library"]: classroom_librarySpec,
    ["passages"]: classroom_passagesSpec,
    ["people"]: classroom_peopleSpec,
    ["posts"]: classroom_postsSpec,
    ["scheduled"]: classroom_scheduledSpec,
    ["seed"]: classroom_seedSpec,
    ["tasks"]: classroom_tasksSpec,
    ["teachers"]: classroom_teachersSpec,
  }),
  ["comments"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["files"]: comments_filesSpec,
    ["mutations"]: comments_mutationsSpec,
    ["queries"]: comments_queriesSpec,
  }),
  ["connectors"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["classroom"]: connectors_classroomSpec,
    ["connections"]: connectors_connectionsSpec,
    ["drive"]: connectors_driveSpec,
    ["events"]: connectors_eventsSpec,
    ["forms"]: connectors_formsSpec,
    ["google"]: connectors_googleSpec,
    ["seed"]: connectors_seedSpec,
    ["sync"]: connectors_syncSpec,
  }),
  ["contentRelease"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["accept"]: contentRelease_acceptSpec,
    ["activate"]: contentRelease_activateSpec,
    ["article"]: GroupSpec_.addGroupsAt(contentRelease_articleSpec, {
      ["internal"]: contentRelease_article_internalSpec,
    }),
    ["artifacts"]: contentRelease_artifactsSpec,
    ["cleanup"]: contentRelease_cleanupSpec,
    ["compact"]: contentRelease_compactSpec,
    ["envelope"]: contentRelease_envelopeSpec,
    ["heads"]: contentRelease_headsSpec,
    ["ingress"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["dispatch"]: contentRelease_ingress_dispatchSpec,
    }),
    ["items"]: contentRelease_itemsSpec,
    ["manifest"]: contentRelease_manifestSpec,
    ["material"]: contentRelease_materialSpec,
    ["models"]: contentRelease_modelsSpec,
    ["ownership"]: contentRelease_ownershipSpec,
    ["page"]: contentRelease_pageSpec,
    ["program"]: contentRelease_programSpec,
    ["proof"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["catalog"]: contentRelease_proof_catalogSpec,
      ["commit"]: contentRelease_proof_commitSpec,
      ["poll"]: contentRelease_proof_pollSpec,
      ["read"]: contentRelease_proof_readSpec,
      ["routes"]: contentRelease_proof_routesSpec,
      ["verify"]: contentRelease_proof_verifySpec,
      ["workflow"]: contentRelease_proof_workflowSpec,
    }),
    ["quran"]: contentRelease_quranSpec,
    ["recovery"]: contentRelease_recoverySpec,
    ["reference"]: GroupSpec_.addGroupsAt(contentRelease_referenceSpec, {
      ["internal"]: contentRelease_reference_internalSpec,
    }),
    ["rollback"]: contentRelease_rollbackSpec,
    ["routes"]: contentRelease_routesSpec,
    ["runtime"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["active"]: contentRelease_runtime_activeSpec,
      ["publication"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
        ["internal"]: contentRelease_runtime_publication_internalSpec,
      }),
    }),
    ["snapshot"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["batch"]: contentRelease_snapshot_batchSpec,
      ["manifest"]: contentRelease_snapshot_manifestSpec,
      ["read"]: contentRelease_snapshot_readSpec,
    }),
    ["status"]: contentRelease_statusSpec,
    ["tryout"]: contentRelease_tryoutSpec,
    ["verify"]: contentRelease_verifySpec,
  }),
  ["contents"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["mutations"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["views"]: contents_mutations_viewsSpec,
    }),
    ["queries"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["recent"]: contents_queries_recentSpec,
      ["search"]: contents_queries_searchSpec,
    }),
    ["sections"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["build"]: contents_sections_buildSpec,
      ["hits"]: contents_sections_hitsSpec,
      ["rows"]: contents_sections_rowsSpec,
      ["state"]: contents_sections_stateSpec,
    }),
  }),
  ["credits"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["lots"]: credits_lotsSpec,
    ["mutations"]: credits_mutationsSpec,
  }),
  ["editor"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["deletion"]: editor_deletionSpec,
    ["documents"]: editor_documentsSpec,
    ["fold"]: editor_foldSpec,
    ["prune"]: editor_pruneSpec,
    ["steps"]: editor_stepsSpec,
  }),
  ["emails"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["digest"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["delivery"]: emails_digest_deliverySpec,
      ["internal"]: emails_digest_internalSpec,
    }),
    ["invite"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["delivery"]: emails_invite_deliverySpec,
      ["internal"]: emails_invite_internalSpec,
      ["workflow"]: emails_invite_workflowSpec,
    }),
    ["notice"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["delivery"]: emails_notice_deliverySpec,
      ["internal"]: emails_notice_internalSpec,
    }),
    ["retention"]: emails_retentionSpec,
    ["unsubscribe"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["requests"]: emails_unsubscribe_requestsSpec,
    }),
    ["welcome"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["delivery"]: emails_welcome_deliverySpec,
      ["internal"]: emails_welcome_internalSpec,
      ["reconciliation"]: emails_welcome_reconciliationSpec,
      ["workflow"]: emails_welcome_workflowSpec,
    }),
  }),
  ["exams"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["assets"]: exams_assetsSpec,
    ["exams"]: exams_examsSpec,
    ["imports"]: exams_importsSpec,
    ["joins"]: exams_joinsSpec,
    ["presence"]: exams_presenceSpec,
    ["questions"]: exams_questionsSpec,
    ["reads"]: exams_readsSpec,
    ["results"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["results"]: exams_results_resultsSpec,
    }),
    ["rooms"]: exams_roomsSpec,
    ["screens"]: exams_screensSpec,
    ["seed"]: exams_seedSpec,
    ["sittings"]: GroupSpec_.addGroupsAt(exams_sittingsSpec, {
      ["timers"]: exams_sittings_timersSpec,
    }),
  }),
  ["guardians"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["family"]: guardians_familySpec,
    ["links"]: guardians_linksSpec,
    ["requests"]: guardians_requestsSpec,
    ["seed"]: guardians_seedSpec,
  }),
  ["identity"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["cards"]: identity_cardsSpec,
    ["logins"]: identity_loginsSpec,
    ["seed"]: identity_seedSpec,
  }),
  ["insight"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["calibration"]: insight_calibrationSpec,
    ["drafts"]: insight_draftsSpec,
    ["narratives"]: insight_narrativesSpec,
    ["observe"]: insight_observeSpec,
    ["practice"]: insight_practiceSpec,
    ["reads"]: insight_readsSpec,
    ["retention"]: insight_retentionSpec,
    ["tags"]: insight_tagsSpec,
  }),
  ["integrations"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["clients"]: integrations_clientsSpec,
    ["devices"]: integrations_devicesSpec,
    ["hooks"]: integrations_hooksSpec,
    ["reads"]: integrations_readsSpec,
    ["tokens"]: integrations_tokensSpec,
    ["webhooks"]: integrations_webhooksSpec,
    ["writes"]: integrations_writesSpec,
  }),
  ["journal"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["audit"]: journal_auditSpec,
  }),
  ["learningPreferences"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["mutations"]: learningPreferences_mutationsSpec,
    ["queries"]: learningPreferences_queriesSpec,
  }),
  ["nina"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["brief"]: nina_briefSpec,
    ["conversation"]: nina_conversationSpec,
    ["documents"]: nina_documentsSpec,
    ["focus"]: nina_focusSpec,
    ["judgment"]: nina_judgmentSpec,
    ["lifecycle"]: nina_lifecycleSpec,
    ["memory"]: nina_memorySpec,
    ["messages"]: nina_messagesSpec,
    ["phase"]: nina_phaseSpec,
    ["portrait"]: GroupSpec_.addGroupsAt(nina_portraitSpec, {
      ["build"]: nina_portrait_buildSpec,
    }),
    ["presentation"]: nina_presentationSpec,
    ["response"]: nina_responseSpec,
    ["sealed"]: nina_sealedSpec,
    ["summaries"]: nina_summariesSpec,
    ["turns"]: nina_turnsSpec,
    ["uploads"]: nina_uploadsSpec,
    ["usage"]: nina_usageSpec,
    ["waits"]: nina_waitsSpec,
  }),
  ["notifications"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["consume"]: notifications_consumeSpec,
    ["deliver"]: notifications_deliverSpec,
    ["fanout"]: notifications_fanoutSpec,
    ["inbox"]: notifications_inboxSpec,
    ["personal"]: notifications_personalSpec,
    ["preferences"]: notifications_preferencesSpec,
    ["purge"]: notifications_purgeSpec,
    ["push"]: notifications_pushSpec,
    ["read"]: notifications_readSpec,
    ["sittings"]: notifications_sittingsSpec,
    ["tasks"]: notifications_tasksSpec,
  }),
  ["onboarding"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["mutations"]: onboarding_mutationsSpec,
    ["queries"]: onboarding_queriesSpec,
  }),
  ["operators"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["expiry"]: operators_expirySpec,
    ["staff"]: operators_staffSpec,
    ["tenants"]: operators_tenantsSpec,
    ["visits"]: operators_visitsSpec,
  }),
  ["posts"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["cleanup"]: posts_cleanupSpec,
    ["mutations"]: posts_mutationsSpec,
    ["queries"]: posts_queriesSpec,
  }),
  ["practice"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["sessions"]: practice_sessionsSpec,
  }),
  ["privacy"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["recovery"]: privacy_recoverySpec,
  }),
  ["progress"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["queries"]: progress_queriesSpec,
  }),
  ["records"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["checks"]: records_checksSpec,
    ["draw"]: records_drawSpec,
    ["exports"]: records_exportsSpec,
    ["grades"]: records_gradesSpec,
    ["graduations"]: records_graduationsSpec,
    ["letters"]: records_lettersSpec,
    ["prints"]: records_printsSpec,
    ["reports"]: records_reportsSpec,
    ["schemes"]: records_schemesSpec,
    ["seed"]: records_seedSpec,
  }),
  ["roster"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["entries"]: roster_entriesSpec,
    ["exports"]: roster_exportsSpec,
    ["imports"]: roster_importsSpec,
  }),
  ["routes"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["agent"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["quota"]: routes_agent_quotaSpec,
    }),
  }),
  ["spend"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["escrow"]: spend_escrowSpec,
  }),
  ["tenancy"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["assignments"]: tenancy_assignmentsSpec,
    ["claims"]: tenancy_claimsSpec,
    ["cohorts"]: tenancy_cohortsSpec,
    ["expiry"]: tenancy_expirySpec,
    ["holders"]: tenancy_holdersSpec,
    ["invites"]: tenancy_invitesSpec,
    ["logo"]: tenancy_logoSpec,
    ["memberships"]: tenancy_membershipsSpec,
    ["people"]: tenancy_peopleSpec,
    ["periods"]: tenancy_periodsSpec,
    ["placements"]: tenancy_placementsSpec,
    ["profile"]: tenancy_profileSpec,
    ["provision"]: tenancy_provisionSpec,
    ["roster"]: tenancy_rosterSpec,
    ["seed"]: tenancy_seedSpec,
    ["settings"]: tenancy_settingsSpec,
    ["setup"]: tenancy_setupSpec,
    ["start"]: tenancy_startSpec,
    ["units"]: tenancy_unitsSpec,
    ["viewer"]: tenancy_viewerSpec,
  }),
  ["triggers"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["chats"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["cleanup"]: triggers_chats_cleanupSpec,
    }),
    ["comments"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["cleanup"]: triggers_comments_cleanupSpec,
    }),
  }),
  ["tryouts"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["mutations"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["access"]: tryouts_mutations_accessSpec,
      ["attempts"]: tryouts_mutations_attemptsSpec,
      ["expiry"]: tryouts_mutations_expirySpec,
      ["responses"]: tryouts_mutations_responsesSpec,
      ["sections"]: tryouts_mutations_sectionsSpec,
    }),
    ["queries"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["access"]: tryouts_queries_accessSpec,
      ["attemptPage"]: tryouts_queries_attemptPageSpec,
      ["catalog"]: tryouts_queries_catalogSpec,
      ["history"]: tryouts_queries_historySpec,
      ["ranks"]: tryouts_queries_ranksSpec,
      ["runtime"]: tryouts_queries_runtimeSpec,
      ["sets"]: tryouts_queries_setsSpec,
    }),
    ["reminders"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
      ["delivery"]: tryouts_reminders_deliverySpec,
      ["jobs"]: tryouts_reminders_jobsSpec,
    }),
  }),
  ["users"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["mutations"]: users_mutationsSpec,
    ["queries"]: users_queriesSpec,
  }),
  ["vault"]: GroupSpec_.addGroupsAt(GroupSpec_.make(), {
    ["keys"]: vault_keysSpec,
  }),
}) as typeof spec;

export default spec;
