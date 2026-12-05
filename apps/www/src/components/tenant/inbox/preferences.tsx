import { QueryResult, useMutation, useQuery } from "@confect/react";
import notifications from "@repo/backend/confect/_generated/refs/notifications";
import { Option } from "effect";
import { useConvexAuth } from "@/components/auth/convex";
import { ChoiceContext } from "@/components/notifications/choice";
import { relationOfRole } from "@/components/notifications/preferences";
import {
  NoticePreferences,
  PreferenceTable,
} from "@/components/notifications/settings";
import { LoadFailure } from "@/components/state/failure";
import { useTenant } from "@/components/tenant/context";
import { runSchoolWrite, schoolCall } from "@/components/tenant/write";

/** The School inbox's preferences: each kind of notice this member gets, with a switch for each channel. */
export function SchoolPreferences() {
  return (
    <NoticePreferences>
      <SchoolChoices />
    </NoticePreferences>
  );
}

/** What the member switched off in this school, and how a switch saves there. */
function SchoolChoices() {
  const { role, slug } = useTenant();
  const isSettled = useConvexAuth((auth) => !auth.isLoading);
  const off = useQuery(
    notifications.preferences.list,
    isSettled ? { slug } : "skip"
  );
  const set = useMutation(notifications.preferences.set);

  if (QueryResult.isFailure(off)) {
    return <LoadFailure />;
  }
  const isRead = QueryResult.isSuccess(off);

  return (
    <ChoiceContext
      value={
        isRead
          ? (channel, kind, on) =>
              runSchoolWrite(schoolCall(() => set({ channel, kind, on, slug })))
          : null
      }
    >
      <PreferenceTable
        off={isRead ? off.value : []}
        relations={[
          role.pipe(
            Option.getOrElse(() => "teacher"),
            relationOfRole
          ),
        ]}
      />
    </ChoiceContext>
  );
}
