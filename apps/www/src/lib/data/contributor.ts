import type { Contributor } from "@repo/contents/contributor";
import { Array as Arr, Option, Result } from "effect";

export const contributors: Contributor[] = [
  {
    name: "Nabil Akbarazzima Fatih",
    username: "nabilfatih",
    type: "official",
    social: {
      twitter: "https://x.com/nabilfatih_",
      github: "https://github.com/nabilfatih",
      linkedin: "https://www.linkedin.com/in/nabilfatih",
    },
  },
  {
    name: "Nur Sita Utami",
    username: "utamisita",
    type: "official",
    social: {
      linkedin: "https://www.linkedin.com/in/nursitautami",
    },
  },
  {
    name: "Zuhdi Guntur Aditya",
    username: "zuhdi",
    type: "official",
    social: {
      linkedin: "https://www.linkedin.com/in/zuhdi-guntur-aditya-3910321b8",
    },
  },
  {
    name: "Shifna Zihdatal Haq",
    username: "shifnahaq",
    type: "former-official",
    social: {
      linkedin: "https://www.linkedin.com/in/shifnazihdatalhaq",
    },
  },
  {
    name: "Nisrina Hana Nabilah",
    username: "nisrina",
    type: "former-official",
  },
  {
    name: "Juju",
    username: "juju",
    type: "community",
  },
  {
    name: "Eliezer Rizky",
    username: "eliezerrizky",
    type: "community",
    social: {
      linkedin: "https://www.linkedin.com/in/eliezer-rizky-triaputra-6b92b627b",
    },
  },
  {
    name: "Alfeus Xiesi Delroy",
    username: "alfeus",
    type: "community",
  },
  {
    name: "Achmad Miftahul Ulum",
    username: "ulum",
    type: "community",
    social: {
      linkedin: "https://www.linkedin.com/in/achmad-miftahul-ulum-84b92a237/",
    },
  },
  {
    name: "Asfira Chisara Hasan",
    username: "asfira",
    type: "community",
    social: {
      linkedin: "https://www.linkedin.com/in/asfira-chisara-hasan-38a6aa24a/",
    },
  },
  {
    name: "Reka Tiyasayu Sapitri",
    username: "reka",
    type: "community",
    social: {
      linkedin: "https://www.linkedin.com/in/reka-tiyasayu-sapitri/",
    },
  },
  {
    name: "Emerald Durra",
    username: "emerald",
    type: "community",
    social: {
      linkedin: "https://www.linkedin.com/in/emeralddurra/",
    },
  },
  {
    name: "Rahmawati Rahayu",
    username: "yayu",
    type: "community",
    social: {
      linkedin: "https://www.linkedin.com/in/rahmawati-rahayu-a884b7205/",
    },
  },
  {
    name: "Salsa Putri Regitamadari",
    username: "nyawsal",
    type: "community",
  },
  {
    name: "Muhammad Zidan Anandika",
    username: "zidan",
    type: "community",
    social: {
      linkedin: "https://www.linkedin.com/in/zidananandika/",
    },
  },
  {
    name: "Keefa Abian Wijdan",
    username: "keefa",
    type: "community",
  },
];

/**
 * The contributors of `people` who check the lessons of one lesson's subject before they are
 * published, by the material domain its key names (`lesson.<domain>.<topic>`). A
 * subject no contributor reviews has none, so no page claims a review that did not
 * happen.
 */
export function readLessonReviewers(
  people: readonly Contributor[],
  materialKey: string
) {
  const domain = Arr.get(materialKey.split("."), 1);
  return Arr.filterMap(people, (contributor) =>
    Option.isSome(domain) &&
    Arr.contains(contributor.reviews ?? [], domain.value)
      ? Result.succeed({ name: contributor.name })
      : Result.failVoid
  );
}
