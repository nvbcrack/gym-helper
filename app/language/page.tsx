import { chooseLanguage } from "@/app/actions";

export default async function LanguagePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const pick = async (formData: FormData) => {
    "use server";
    await chooseLanguage(formData.get("lang") === "es" ? "es" : "en", next ?? "/login");
  };
  return (
    <main className="flex min-h-dvh flex-col justify-between px-6 py-10">
      <div>
        <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Gym Helper</p>
      </div>
      <form action={pick} className="flex flex-col gap-3">
        <h1 className="display mb-6 text-3xl font-semibold">
          Language
          <br />
          <span className="text-muted">Idioma</span>
        </h1>
        <button name="lang" value="en" className="group flex items-center justify-between border-t border-line py-5 text-left">
          <span className="display text-2xl font-semibold">English</span>
          <span className="text-2xl transition group-hover:translate-x-1">→</span>
        </button>
        <button name="lang" value="es" className="group flex items-center justify-between border-y border-line py-5 text-left">
          <span className="display text-2xl font-semibold">Español</span>
          <span className="text-2xl transition group-hover:translate-x-1">→</span>
        </button>
      </form>
      <p className="text-sm text-muted">Choose one · Elige uno</p>
    </main>
  );
}
