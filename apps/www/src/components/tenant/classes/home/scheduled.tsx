import { useMutation } from "@confect/react";
import {
  Cancel01Icon,
  Clock01Icon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import classroom from "@repo/backend/confect/_generated/refs/classroom";
import { PostText } from "@repo/backend/confect/classroom/posts/schema";
import { Button } from "@repo/design-system/components/ui/button";
import { DateTimePicker } from "@repo/design-system/components/ui/date";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@repo/design-system/components/ui/dropdown-menu";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@repo/design-system/components/ui/field";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemTitle,
} from "@repo/design-system/components/ui/item";
import { ResponsiveDialog } from "@repo/design-system/components/ui/responsive-dialog";
import { Textarea } from "@repo/design-system/components/ui/textarea";
import { Array as Arr, Option, Schema, String as Str } from "effect";
import { useId, useState } from "react";
import { useFormatter, useTranslations } from "use-intl";
import { useDialogs } from "@/components/shared/dialogs";
import { PostMenuTrigger } from "@/components/tenant/classes/home/more";
import type { WaitingPost } from "@/components/tenant/classes/home/waiting";
import {
  cancelWaitingUpdate,
  editWaitingUpdate,
  isSavedWaiting,
} from "@/components/tenant/classes/home/waiting";
import { useClassScope } from "@/components/tenant/classes/scope";
import {
  deadlineOf,
  localDeadline,
} from "@/components/tenant/classes/tasks/deadline";
import { useClockZone } from "@/components/tenant/settings/time";
import { runSchoolWrite, schoolCall } from "@/components/tenant/write";

/**
 * The announcements the viewer keeps for later, above the class's posts, the soonest first. Nobody else in the class
 * reads them until their time, and a viewer who posts in no class sees none of this.
 */
export function WaitingPosts({ posts }: { posts: readonly WaitingPost[] }) {
  const t = useTranslations("Classroom");

  if (Arr.isReadonlyArrayEmpty(posts)) {
    return null;
  }

  return (
    <ItemGroup aria-label={t("post-scheduled")} className="mb-3">
      {Arr.map(posts, (post) => (
        <WaitingRow key={post.clientKey} post={post} />
      ))}
    </ItemGroup>
  );
}

/** One waiting announcement: when it goes out and its text, with a menu once the server keeps it. */
function WaitingRow({ post }: { post: WaitingPost }) {
  const t = useTranslations("Classroom");
  const format = useFormatter();
  const timeZone = useClockZone();
  const when = format.dateTime(post.publishAt, "dateTime", { timeZone });

  return (
    <Item data-slot="post" render={<li />} variant="outline">
      <ItemHeader>
        <ItemContent className="min-w-0">
          <ItemTitle>{t("post-scheduled")}</ItemTitle>
          <ItemDescription className="flex items-center gap-1.5">
            <HugeIcons aria-hidden="true" icon={Clock01Icon} />
            {when}
          </ItemDescription>
        </ItemContent>
        {isSavedWaiting(post) ? <WaitingMenu post={post} /> : null}
      </ItemHeader>
      <p
        className="basis-full text-sm wrap-anywhere whitespace-pre-wrap"
        dir="auto"
      >
        {post.text}
      </p>
    </Item>
  );
}

/** The menu of a waiting announcement: Edit, which opens its dialog, and Cancel, which takes it away at once. */
function WaitingMenu({ post }: { post: WaitingPost }) {
  const t = useTranslations("Classroom");
  const common = useTranslations("Common");
  const { classId, slug } = useClassScope();
  const cancel = useMutation(classroom.scheduled.cancel);
  // Each opening of the dialog mounts it again, so it starts from the announcement as it is then.
  const dialogs = useDialogs<"edit">();

  return (
    <ItemActions>
      <DropdownMenu>
        <PostMenuTrigger />
        <DropdownMenuContent
          align="end"
          className="w-44"
          label={common("menu-actions")}
        >
          <DropdownMenuItem
            icon={PencilEdit02Icon}
            onSelect={() => dialogs.show("edit")}
          >
            {t("message-edit")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            icon={Cancel01Icon}
            onSelect={() => {
              // Optimistic writes apply at once, so returning void closes the menu instead of holding it pending.
              runSchoolWrite(
                schoolCall(() =>
                  cancel.withOptimisticUpdate(cancelWaitingUpdate)({
                    classId,
                    scheduledId: post.id,
                    slug,
                  })
                )
              );
            }}
            variant="destructive"
          >
            {t("post-schedule-cancel")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {dialogs.kind === "edit" ? (
        <WaitingDialog
          key={dialogs.key}
          open={dialogs.isOpen("edit")}
          post={post}
          setOpen={dialogs.setOpen}
        />
      ) : null}
    </ItemActions>
  );
}

/** The dialog that rewrites a waiting announcement and moves its time. The row shows the change at once. */
function WaitingDialog({
  open,
  post,
  setOpen,
}: {
  open: boolean;
  post: WaitingPost;
  setOpen: (open: boolean) => void;
}) {
  const t = useTranslations("Classroom");
  const tCommon = useTranslations("Common");
  const { classId, slug } = useClassScope();
  const id = useId();
  const edit = useMutation(classroom.scheduled.edit);
  const [writtenText, setText] = useState<string | null>(null);
  const [writtenWhen, setWhen] = useState<string | null>(null);
  const timeZone = useClockZone();
  const text = writtenText ?? post.text;
  const when = writtenWhen ?? localDeadline(post.publishAt, timeZone);
  const body = Str.trim(text);
  const publishAt = deadlineOf(when, timeZone);
  const ready =
    Schema.is(PostText)(body) &&
    Option.isSome(publishAt) &&
    (body !== post.text || publishAt.value !== post.publishAt);

  const save = () => {
    if (!ready) {
      return;
    }
    setOpen(false);
    runSchoolWrite(
      schoolCall(() =>
        edit.withOptimisticUpdate(editWaitingUpdate)({
          classId,
          publishAt: publishAt.value,
          scheduledId: post.id,
          slug,
          text: body,
        })
      ),
      {
        onFailed: () => {
          setOpen(true);
        },
      }
    );
  };

  return (
    <ResponsiveDialog
      action={
        <Button disabled={!ready} onClick={save}>
          {tCommon("save")}
        </Button>
      }
      description={t("post-schedule-description")}
      open={open}
      setOpen={setOpen}
      title={t("post-waiting-edit")}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-text`}>{t("post-text")}</FieldLabel>
          <Textarea
            className="min-h-32"
            dir="auto"
            id={`${id}-text`}
            onValueChange={setText}
            placeholder={t("announcement-placeholder")}
            value={text}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-when`}>
            {t("post-schedule-when")}
          </FieldLabel>
          <DateTimePicker
            dayPlaceholder={t("task-day-placeholder")}
            id={`${id}-when`}
            onValueChange={setWhen}
            timePlaceholder={t("task-time-placeholder")}
            value={when}
          />
        </Field>
      </FieldGroup>
    </ResponsiveDialog>
  );
}
