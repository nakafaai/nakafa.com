import { getRouteApi } from "@tanstack/react-router";
import { useLocale, useMessages, useTimeZone } from "use-intl";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { homeSections } from "@/components/marketing/about/later";
import { MarketingPageBody } from "@/components/marketing/page/body";
import { MarketingCurriculaProvider } from "@/components/marketing/page/curricula";
import { MarketingPageHero } from "@/components/marketing/page/hero";
import { schoolSections } from "@/components/marketing/school/later";
import { MarketingFaq } from "@/components/marketing/shared/faq";
import { PageField } from "@/components/marketing/shared/field";
import { LaterSection } from "@/components/marketing/shared/later";
import { MessagesProvider } from "@/lib/i18n/provider";

const siteRoute = getRouteApi("/$locale/_marketing/$");

/**
 * A signed marketing page: its hero drawn from the page metadata, its plain MDX
 * body with full-width live product showcases, its FAQs, and the closing band of
 * its audience. The in-app School namespaces join the shell messages, because a
 * School showcase draws the product's own screens.
 */
export function MarketingPage() {
  const data = siteRoute.useLoaderData();
  const locale = useLocale();
  const messages = useMessages();
  const timeZone = useTimeZone();
  if (data._tag !== "Marketing") {
    return null;
  }
  return (
    <MessagesProvider
      locale={locale}
      messages={{ ...messages, ...data.inApp }}
      {...(timeZone === undefined ? {} : { timeZone })}
    >
      <MarketingCurriculaProvider curricula={data.curricula}>
        <PageField />
        <div className="relative grid grid-cols-1">
          <MarketingPageHero
            action={data.action}
            lead={data.metadata.description}
            title={data.metadata.title}
          />
          <MarketingPageBody>{data.body}</MarketingPageBody>
          <MarketingFaq title={data.faqTitle}>
            <FaqAccordion faqs={data.faqs} openFirst />
          </MarketingFaq>
          {data.audience === "school" ? (
            <LaterSection code={schoolSections.closing}>
              {(SchoolClosing) => <SchoolClosing />}
            </LaterSection>
          ) : (
            <LaterSection code={homeSections.closing}>
              {(Closing) => <Closing />}
            </LaterSection>
          )}
        </div>
      </MarketingCurriculaProvider>
    </MessagesProvider>
  );
}
