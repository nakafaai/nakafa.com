# ADR 0011: Schools Are Tenants That Accounts Join Through Persons

> Superseded in part by [ADR 0037](0037-cloudflare.md) and [ADR 0036](0036-boundary.md): the hosting and framework statements of this record describe the earlier stack. Cloudflare Workers through Alchemy and the TanStack Start boundary replace them.

## Status

Accepted for the Nakafa School foundation. Amended on 13 October 2026 for the
organisation tier, the neutral concepts, the country profile above units, and
the account's home cell. Amended on 14 October 2026 for periods, cohorts,
placements, people, invites, homeroom assignments, operators, and visits as
they are built. Amended on 16 October 2026 for the rule of a removed homeroom
teacher and the write modules that own the cohort, period, and homeroom writes.
The school subdomains and their URL tree are in ADR 0026, and the country
profile is in ADR 0032.

## Context

Nakafa School is the institution layer over the same platform: one account,
one content source, one assessment engine, and one Nina for learners and their
schools. A foundation (yayasan) often runs several schools, such as an SD, an
SMP, and an SMA, and a parent with children in two of them should need one
account. Schools control their students' data; Nakafa processes it for them.

The first School let any signed-in user create a school through a public
mutation, mapped roles to permissions in one static table, and kept member
counters on the school document that every member action rewrote. It is retired
and nothing of it is migrated (see Retirement).

## Decision

### Tenants, units, and the route slug

An organisation is a tenant. It is a school or a foundation (yayasan), served by
the web project and the Convex deployment of its data cell (ADR 0026). The
tenant's `kind` is `school` or `foundation`. A foundation runs several schools,
each held as a unit (SD, SMP, SMA, and so on) with its level, an optional NPSN,
and a status. An archived unit stays readable and refuses writes.

The concepts are neutral and the same in every country: an organisation holds
units (schools), a unit runs periods and cohorts, a person belongs to the
organisation, and a section or an enrolment links people to classes. The words of
a country, such as `SD`, `Halbjahr`, or `KKTP`, are labels from that country's
signed profile (ADR 0032). They never appear in code names. The first profile is
Indonesia.

The tenant slug is the tenant's public address: the `slug.nakafa.com` label, under the domain of the tenant's data cell (ADR 0026). School addresses have no locale prefix, because the
language comes from the `NAKAFA_LOCALE` cookie (ADR 0026). It is the context every tenant
function receives, never an authorization claim. The member middleware resolves
the tenant and the caller's Person from it; objects named by ID derive their
tenant from data (ADR 0012). Every tenant-owned table carries `tenantId`.

`confect/tenancy/slug.ts` is the single source of slug rules. `TenantSlug` is
the stored brand: one DNS label of 2 to 63 lowercase letters and digits with
single inner hyphens, so never `xn--`. It holds only rules that never change,
because Confect decodes stored documents and a stricter brand would make
existing tenants unreadable. `reservedSlugs`, an Effect `HashSet`, lists
labels that never name a tenant: every live `*.nakafa.com` host, product and account words, the
application locales, and static segments under `/[locale]/school`, which the old School retires (K11,
ADR 0026).
`NewTenantSlug` is a `TenantSlug` outside that set: what operators may give a
new tenant and what the proxy routes. A new host or School route segment is
added to `reservedSlugs` first.

`tenancy/profile:get` is the tenant's public identity (slug, name, kind,
status) for the sign-in page and the not-found page; it reads no identity and
returns only those fields, or none for a slug that no tenant uses. A probe of a
random School host is an expected answer, not a failure, so it logs no error.

### Subdomains

Planned. ADR 0026 lists what is live.

`slug.nakafa.com` serves the School routes through a host rewrite in the proxy,
which never reads the database and routes only labels that are a valid
`TenantSlug` outside `reservedSlugs`. Unknown tenants render the School
not-found page from `tenancy/profile:get`. One sign-in covers nakafa.com and
every tenant host of its cell through the domain-wide session cookies of Convex Auth (ADR 0009), sign-in from a
tenant host returns through the apex domain of the tenant's cell (`nakafa.com`
for `us`, ADR 0026), so the session cookie is set where that cell's hosts read
it, and tenant pages are private and
noindex. Schools' own domains come later through a domain map and a one-time
token handoff. The subdomain change records its configuration facts here.

### Persons and claims

A Person is someone in one tenant, separate from a User. A Person can exist
before any account, for example a student imported from a roster, and an
account claims it later. An account holds at most one Person per tenant, and a
Person is claimed by at most one account.

A Person document holds identity fields only: name, kind, status, and account.
Roster details such as national IDs and birth dates live in their own tables
under their own actions, because every School function loads the caller's
Person and any change reruns that caller's subscriptions. Persons of kind
`operator` exist only for audited Nakafa staff visits.

An invite names a Person and an email address. A claim binds the Person to the
account that controls the address: an invite is claimed automatically when an
account whose address Google verified and that equals the invite address
exists, the tenant is active, and the tenant's allowed email domains, one of its
policies, admit the address (an empty list admits every address). A tenant
that lists domains also admits the account only through Google Workspace: every
Google identity that signed in to the account carried a hosted domain (`hd`) on
the list at its latest sign-in, so a personal Google account made on a school's
address, and an account that never signed in with Google, leave the invite
pending. Convex Auth 2.1.0 names the claim in the Google profile
(`hostedDomain`), and each sign-in records it in `googleAccounts`, one row per
Google identity; a new identity or a new hosted domain asks for the claim again,
so an invite left pending is claimed at the account's next Workspace sign-in
(restored 20 November 2026, after the move to Convex Auth dropped it). An invite claim
is the one place where an account is matched by its verified email, and ADR 0009
names it as the exception to its rule that a school account is never matched by
its email address. An invite expires 14 days after it is created if nobody has
claimed it, and an expired invite is never claimed: the school invites again.
Claims run in a scheduled mutation after a Google sign-up, and after an invite
is created for an existing account, never inside
the sign-in transaction. The claim writes `person.claimed` with the claim method
(ADR 0016). An account that already holds a Person in the tenant, an address the
allowed email domains do not admit, and a suspended tenant leave the invite
pending for the school to resolve. The functions that create invites refuse an
address outside the list too: `open` and `tenancy/invites:invite` both do, so a
new tenant starts with an empty list and each invite is checked the same way.
A later channel extends the invite channel, a belajar.id match. A login card is
not an invite row, so this ADR's earlier plan of a card channel is withdrawn: an
invite names an email address and a card names none, so a card cannot be matched
to an account the way an invite is. A card is its own record, `loginCards`
(ADR 0009), and redeeming it binds the Person with the claim method `card`. A
claim hands the claimant the Person's standing grants, so creating an invite for
a Person that holds the Owner or Admin role needs the right to give that role,
`owner.manage` (ADR 0012). A login card never goes to such a Person (ADR 0009). A
card goes only to a Person with no account or with an account that a card made, so
an invite that claimed the Person first refuses it.

Account deletion releases the account's Persons instead of deleting them: the
school controls its records, so each Person and its standing grants stay,
unclaimed. The release also revokes the Person's accepted invite, which then names
no account and can never be claimed again. A released Person is claimed again
only through a new invite or a new login card. Deletion is never blocked by
tenant ownership; an operator of the tenant's cell restores an Owner when needed.

The Admin creates, renames, and removes the Persons of a school. Removing a
Person runs in one transaction: each standing grant ends through the access
lane's revoke path (ADR 0012), each cohort placement ends unless it is history
(its period or its cohort is archived, and then it stays as the record of where
the Person was placed), the pending invite is revoked and journaled, and the
account is released as account deletion releases it, so the account can be
invited again. The journal records `person.released` only when the Person held an
account, then `person.removed`, and the status becomes `removed`. A removed
Person refuses every write as `condition` (ADR 0012), and a claimed account
loses the school at once, because membership needs an active Person. Removal
keeps a homeroom row, so a removed teacher holds no slot: `assign` replaces their
row and journals `assignment.removed`.

The Admin invites a Person to an address that the school's allowed email
domains admit, and a Person has at most one pending invite. An invite waits 14
days from the moment it is written (`INVITE_TERM`). Its expiry is stored on the
invite and fixed when the invite is written, so a resend never moves it. A
scheduled mutation marks a still-pending invite `expired` at that moment and
journals `invite.expired`, and the claim path refuses an invite whose expiry has
passed even before that mutation runs. An hourly sweep (`tenancy/expiry:sweep`)
ends each due invite whose scheduled mutation never ran. An invite for a Person
whose last term
has ended expires that invite first and then writes a new one. An account that
already holds the address is claimed as `open` claims it, through the same
scheduled walk. A resend sends the same invite again to the same address, as a
new message. Each Person's resends pass a token bucket of one token that refills
three times an hour, through the existing rate limit component, so two resends
are at least twenty minutes apart and no hour holds more than three. A resend of
an invite that expired or is no longer pending is refused.

Every journal entry of this section holds IDs and reason codes only, never a
name, an address, or free text (ADR 0016).

### Periods, cohorts, and placements

A unit runs periods (a semester or a school year) and cohorts (its class groups,
which one period may hold several of). Both follow the unit's clock, and an
archived unit locks both, as it locks everything else in the unit.

A period has a name of one line, 1 to 80 characters, a `start` and an `end`
written as calendar dates `YYYY-MM-DD` on the unit's time zone, and a status:
`planned`, `active`, or `archived`. A date is read as midnight in the unit's
zone with `DateTime.makeZoned`, then formatted back with `DateTime.formatIsoDate`,
so a date the calendar does not have, such as 30 February, does not format back
to itself and is refused, and so is text that is not written that way. The
start must be before the end. A period may not share a day with another period
of its unit. The create check reads one index: among the periods of the unit,
the one that starts last on or before the new end is the only one that can
overlap, because no two periods of a unit overlap. At most one period of a unit
is `active`. A planned period opens to `active` while no other period of its
unit is active. Only an active period archives, and an archived period stays
readable and refuses writes, as does every cohort of it.

A cohort has a name of one line, 1 to 40 characters, unique within its period
without regard to case (`nameKey`, the lowercase name, is what the index
compares), a grade its unit's level teaches, and a status of `active` or
`archived`. `tenancy/grades.ts` owns the grades of each level: SD and MI 1 to 6,
SMP and MTs 7 to 9, and SMA, MA, and SMK 10 to 12, while PAUD, SLB, and other
take any grade from 1 to 13. The dialogs offer only those grades, and create and
edit refuse another as `CohortGradeOutsideLevel`; a rename keeps a grade written
before the unit changed level. A period holds at most 200 cohorts, archived
ones included, and every list of cohorts reads at most that many. The cohort list carries no member count,
because a count would read every placement of the period.

A placement is one Person in one cohort of one period: the `cohortMember`
relation of ADR 0012. The Person must be a student: an active Student grant over
the cohort's unit or over the whole school. A Person holds at most one placement
per period, and a move keeps them in the same period. The cohort a move enters
needs `cohort.manage`, so an archived cohort takes no one new and refuses it as
`condition`. The cohort it leaves needs only `cohort.view`, so a student moves
out of an archived cohort and no placement is stuck where no one can change it;
`person.moved` keeps both cohorts in the journal. The Add student picker of a
cohort offers only the students of its unit who hold no placement in its period,
so a student placed elsewhere is moved from that cohort. The placement opens
`cohort.view` of its cohort to the Person, through the relation and nothing
else; the relation is
read from the placement table for each request and never copied onto the
Person. A Person holds at most 64 placements in all, across every period, and
`tenancy/placement.ts` derives that limit. Removal reads at most those
placements, and each one's period and cohort, in one transaction.

### Homeroom assignments

A homeroom teacher (wali kelas) is a teacher assigned to one cohort in one period:
a `homeroom` row of `tenantAssignments`. A cohort holds at most one, and a teacher
leads at most one cohort of a period, so each check reads one index. The teacher
must be an active Teacher of the cohort's unit, and the assignment opens that
cohort to them through the `homeroom` relation of ADR 0012. Assigning and ending
one write `assignment.created` and `assignment.removed` in the same transaction.

When `assign` refuses, the cohort is checked first: a cohort that holds an active
homeroom teacher refuses with `CohortHasHomeroom`, before a teacher who already leads
another cohort of the period is refused with `TeacherHasHomeroom`.

A removed teacher holds no slot. Removing a Person keeps their homeroom row as the
record, and every reader of a cohort's homeroom treats that row as no homeroom
teacher. `unassign` answers `null` and keeps the row, and the delete of a cohort
does not count the row as a holder. The writes that need the slot replace the row
first and journal `assignment.removed`: `assign` replaces it, and the delete of a
cohort clears it together with the cohort.
The `homeroom` relation names the active holder of the cohort (`activeHomeroomOf`), so
a removed teacher opens nothing, even if a caller of a removed Person ever reached it:
the member gate admits active Persons only.

### Tenant settings

A tenant holds its settings on its own row: the country (the profile of ADR
0032), the contract currency, and its `policies`, which are whether students may
open forum threads, whether Nina is on, and the allowed email domains. Each
school holds its time zone and its content language. Provisioning writes every
field: the operator gives the country and the contract currency, and sets the
two switches. Only the allowed email domains have a default, an empty list, and
an empty list means no restriction. A tenant that sets domains keeps the claims
of its invites, and later its Google sign-in, on them (ADR 0009). An Owner or a
tenant-wide Admin changes the organisation's settings with `tenant.manage`, and
a school's Admin changes that school's with `unit.manage`. Each change of a
policy writes `tenant.policy.set`, a change type declared on the tenant kind,
because each authority accepts only the change types of its own kind (ADR 0016).
The change names the policy and holds no domain, because a change holds IDs,
enums, and reason codes only.

### Operators

Operators are Nakafa staff, listed in an `operators` table that only internal
mutations write. Every cell's deployment holds its own `operators` rows (ADR
0026). A staff member who serves two cells holds one account and one operator row
in each, and the first operator of a cell is granted through a production
operation on that cell's deployment. The onboarding role on `users` is a
learner's self-description and never grants privilege; an environment allowlist
would match emails instead of accounts and keep no history; an admin role in the
auth component would move platform privilege into the auth component's schema.

Each `operators` row holds its account, its status (`active` or `revoked`), and
the times it was granted and last changed. The journal records tenant changes
only, and a platform entry has no space to live in (ADR 0016), so the row keeps
its own change times and no second audit table exists. Staff grant and revoke
access with `operators/staff:grant` and `operators/staff:revoke`, which are
internal, so only the deployment's key runs them. A revoked operator is refused
at once in every tenant: the member middleware refuses an operator Person whose
operator row is not active, and every operator command refuses the account.

Operators open tenants with `operators/tenants:open` from the console at
`/operators` in the main app, which runs the same Effect as the internal
`tenancy/provision:open` and journals each write under the operator actor (ADR
0016), which a school sees as Nakafa staff. The journal
retention that the data processing agreement states is not stored yet. A school
that opens itself accepts the current version of that agreement in the same
transaction, and the journal records it as `tenant.dpa.accepted`. The
operator also suspends and reactivates a tenant, both idempotently. A suspended
tenant stays readable and refuses every write except the transitions that ADR
0012 exempts (Decisions), such as the operator's reactivation.
`operators/tenants:replaceOwner` is the audited break-glass: it refuses a
suspended school, refuses while a signed-in Owner holds the school, and otherwise
removes each unclaimed Owner
with its invite and its grant, then invites a new Owner. Its journal entries
carry the reason `break-glass`, and the ended grant the reason `replaced`.

Operators enter a tenant only through an audited visit, a temporary Auditor
grant that ends by its length of 15 to 1,440 minutes (at most 24 hours). An
operator requests a visit with a reason code (`support`, `onboarding`, or
`incident`), a note of up to 500 characters that stays out of the journal, and
a length. The school's Owner or Admin approves or declines it, through the
tenant action `visit.approve`. Approval admits the operator's Person of kind
`operator`, claimed by the operator's account with method `operator` and named
`Operator Nakafa`, and gives it the Auditor role over the whole tenant for the
length. A visit grant is always the Auditor role, so approving a visit never
mints an Admin. An operator holds at most one open visit, requested or approved,
to each tenant, and a suspended tenant refuses a request. The operator or the
school's Owner or Admin ends an approved visit at any time, and a suspended
tenant does not refuse the end (ADR 0012). A scheduled mutation ends each
approved visit at its term, and an hourly sweep ends any whose scheduled end
never ran. An operator whose account is deleted ends its approved visit as
`left`, and its Person is suspended, so no account can claim that Person again.
A request or an approval for an operator whose account is being deleted is
refused as `NotOperator`. When a school removes an operator's Person, the visit's
later end leaves the removed Person and its ended grant as they are.

The operator directory of a cell, `operators/tenants:list`, is the one public
read across tenants. It lists each tenant's name, slug, kind, status, unit count,
and the calling operator's open visit, and it reads no Person and no personal
data. Everything inside a tenant needs a visit.

### Journal

Every privileged or record-of-truth change writes one journal entry in the same
transaction as its data (ADR 0016). The tenant audit log, `journal/audit:list`,
reads the tenant's entries newest first.

### Time

Queries never read the clock. Grant expiry, invite expiry, and every other
time-driven state is written by a scheduled mutation, with a cron sweep as the
backstop for a job that never ran.

### Retirement of the first School

The first School was retired before the new School was built (K11), in steps:
#1051 removed its web app, #1037 deleted its backend and erased its rows, and a
later release dropped its tables. It took no backup and no production export,
because nobody used the old School. ADR 0025 replaces ADR 0005, which #1037
deleted. Retired data is deleted, not kept.

## Implementation Contract

- Tables: `tenants` (`by_slug`), `tenantUnits` (`by_tenantId_and_status`),
  `tenantPeriods` (`by_unitId_and_start`, `by_unitId_and_status`),
  `tenantCohorts` (`by_periodId_and_nameKey`,
  `by_periodId_and_grade_and_nameKey`), `tenantCohortMembers`
  (`by_periodId_and_personId`, `by_cohortId_and_personId`, `by_personId`),
  `tenantPeople` (`by_tenantId_and_account_userId`, `by_tenantId_and_status`,
  `by_account_userId_and_kind_and_status`), `tenantInvites`
  (`by_channel_email_and_state_status`, `by_personId_and_state_status`,
  `by_state_status_and_expiresAt` for the expiry sweep,
  `by_tenantId_and_state_status`), `tenantAssignments`
  (`by_cohortId_and_kind`, `by_periodId_and_personId_and_kind`),
  `tenantGrants` (ADR 0012), `journalEntries`
  (ADR 0016), and the school login and login card tables of ADR 0009,
  `schoolLogins` (`by_personId`, `by_tenantId_and_name`) and `loginCards`
  (`by_codeHash`, `by_personId`).
- Public: `tenancy/profile:get`, `tenancy/viewer:get` (the School shell for one
  slug: the tenant with its settings, its units with theirs, archived units
  last, the caller's Person and grants, and the tenant capabilities `can`),
  `tenancy/memberships:list` (the caller's own active member Persons, identity
  scoped), `journal/audit:list`, and the grant functions of ADR 0012. The
  period, cohort, placement, people, and invite functions are the groups
  `tenancy/periods` (`list`, `create`, `open`, `archive`), `tenancy/cohorts`
  (`list`, `members`, `create`, `rename`, `archive`), `tenancy/placements`
  (`place`, `move`), `tenancy/people` (`list`, `create`, `rename`, `remove`),
  and `tenancy/invites` (`list`, `invite`, `revoke`, `resend`). Each decides
  through the access lane, and each returns the row its list shows.
- Homeroom: `tenancy/assignments` (`assign` and `unassign`), which decide
  through the access lane; ADR 0012 lists their actions.
- Settings, public mutations that answer with the value now stored and that
  write and record nothing for a value already stored: `tenancy/settings`
  (`setLocale` for the country and the contract currency, `setPolicy` for one
  policy) and `tenancy/units` (`setLocale` for a school's time zone and content
  language, `archive`, and `unarchive`). Organisation settings, archiving, and
  restoring are `tenant.manage`, held by Owners and tenant-wide Admins. A
  school's own settings are `unit.manage`, so an Admin of one school changes
  that school only and an archived school refuses them. Restoring is decided on
  the tenant because an archived school refuses every write.
- Internal: `tenancy/provision:open` opens an organisation (the tenant, its
  schools, the school key that ADR 0030 gives it, its first Owner as an
  unclaimed Person with the Owner role, the invite, and the journal) in one
  transaction, and starts the invitation email through `emails/invite`, since
  `emails` is the only sender. Nakafa staff run
  it with the deployment's key. `tenancy/claims:run` claims the pending invites of one
  account whose address Google verified and the tenant admits, a page at a
  time. It is scheduled by the Google sign-up (`confect/auth/account.ts`), only
  when an invite waits for the address, and for an
  account that already holds the address of a new invite by
  `tenancy/holders:schedule`, which `open` starts and which pages through those
  accounts, so no number of them is assumed.
- The organisation holds `country`, `currency`, and `policies` (students may
  open threads, Nina, and the allowed email domains; an empty list admits every
  address, and a claim checks a longer one), and each unit holds `timeZone` and
  `contentLanguage`. They are required fields, because no code wrote a tenant
  before this change. Nina and student threads are stored until the School
  features they switch exist. The country is checked for its shape only, two
  uppercase letters: ADR 0032 moves the countries Nakafa serves to the signed
  country profile, so no list of countries is kept in code. A tenant's, a
  school's, and a Person's name are one line: names fill list rows, and the
  tenant's name goes in the subject of its invitation email. `tenant.provisioned`
  records the contract (plan, modules, data processing agreement version, and
  content licence version); the entitlements it grants are built later.
- Scheduled: `tenancy/expiry:invite`, one run for the moment each invite stores
  as its expiry. It is internal, and it marks a still-pending invite expired.
  `tenancy/expiry:sweep` runs every hour as the backstop for a run that never
  happened: it expires each pending invite whose expiry has passed.
- Writes: the cohort, period, and homeroom writes that more than one function
  makes are owned by one module of `tenancy/write/` each, with their rule checks and
  their journal records. `cohort` holds `checkCohort` and `insertCohort`, which
  `create` of `tenancy/cohorts` calls, and `insertCohort` also writes the cohort of
  the class that an acceptance run seeds (`classroom/seed`). `assignment` holds `checkHomeroom`, `insertHomeroom`, and
  `removeHomeroom`, which `assign` and `unassign` call, and `clearRemovedHomeroom`,
  which the delete of a cohort calls. `period` holds `archivePeriod`, which `archive`
  of `tenancy/periods` calls, and `reactivatePeriod`, which its restore calls. The
  folder sits outside the modules that the table definitions import
  (`tenancy/cohort`, `tenancy/assignment`, and `tenancy/period`): a write needs
  `authority.ts`, which imports the generated schema, and that schema imports every
  table, so a write placed in one of those modules would import itself through the
  table.
- Operators and visits are built in `operators`: the tables `operators`
  (`by_userId`) and `tenantVisits` (`by_tenantId_and_operatorId_and_state_status`,
  `by_tenantId_and_state_status`, `by_state_status_and_state_expiresAt`), the
  public functions of `operators/tenants` and `operators/visits`, and the
  internal functions of `operators/staff` and `operators/expiry`. Invite expiry
  is built in `tenancy/expiry`, and the account release in `tenancy/release.ts`,
  which account deletion and removal both call. The removal of a Person is
  `tenancy/remove.ts`, which the school and the operator's replacement of an
  Owner share.
- A tenant holds at most 24 units, at most 8 Owners, and at most 16 allowed
  email domains. A period holds at most 200 cohorts, a Person holds at most 64
  placements, and a Person's invite is sent again at most 3 times in any hour.

## Consequences

- One account reaches every school of its home cell that it belongs to with one
  sign-in, and the consumer product lives in the `us` cell. A school in another
  cell is joined with an account of that cell (ADR 0026, Data cells).
- An invite address works like a credential: whoever holds a verified account
  with that address claims the Person, an Owner invite included, until the
  invite expires after 14 days. Schools invite only addresses they or the
  invitee control. A tenant that sets allowed email domains keeps the claims of
  its invites, and later its Google sign-in, on them, and a tenant with an empty
  list has no domain restriction.
- A tenant whose only Owner deleted their account has no Owner until an operator
  of its cell replaces it.

## Rejected Alternatives

- An organization model of the auth component would move tenancy into the auth
  component's schema and its role model.
- Client-supplied tenant IDs would make the client choose its authorization
  scope.
- A deployment per tenant would multiply cost and split one account across
  schools.
- Accepting every invite by hand, for example with an emailed one-time code,
  would add a step before each invited teacher, student, and parent reaches
  their school; automatic matching of verified addresses, limited to the
  tenant's allowed email domains when it sets any, keeps joining a school to one
  sign-in.
