const LEVELS = [
  { id: 'yeterlik-muezzin', title: 'Müezzin yeterliği', items: [
    'Beş vaktin ezanını ve kameti ezbere, doğru okuyorum',
    'Cuma ve teravih müezzinliği sırasını biliyorum',
    'Namaz sonrası tesbihatı yönetebiliyorum',
    'Âyetü’l-Kürsî, Âmenerrasûlü ve Haşr sonunu ezbere okuyorum',
    'Salâ ve salavatları biliyorum',
    'Okuyuşumu bir hocaya dinlettim',
  ] },
  { id: 'yeterlik-imam', title: 'İmam yeterliği', items: [
    'Fâtiha ve namaz sûrelerini tecvidle, bir hoca onayıyla okuyorum',
    'Sübhâneke, Ettehiyyâtü, Salli-Bârik ve Kunutu ezbere biliyorum',
    'Sehiv secdesi, okuma hatası ve mesbuk durumlarını biliyorum',
    'Cuma ve bayram hutbesini sunabiliyorum',
    'Cenaze yıkama, kefen, namaz ve defni bir görevliyle uyguladım',
    'Bilgi testlerini başarıyla tamamladım',
  ] },
];

export function QualificationChecklist({ checks, onToggle, onOpenTests }: {
  checks: Record<string, boolean>;
  onToggle: (id: string, index: number) => void;
  onOpenTests: () => void;
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-[#1F1C18]">Yeterlik takibi</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {LEVELS.map((level) => {
          const done = level.items.filter((_, i) => checks[`${level.id}:${i}`]).length;
          return (
            <div key={level.id} className="rounded-2xl border border-[#E5DEC9] bg-white p-4">
              <h3 className="font-bold text-[#064E3B]">{level.title} · {done}/{level.items.length}</h3>
              <ul className="mt-2 space-y-1">
                {level.items.map((item, i) => (
                  <li key={item}>
                    <label className="flex min-h-11 items-center gap-3 text-sm text-[#1F1C18]">
                      <input type="checkbox" className="size-5 shrink-0 accent-[#064E3B]"
                        checked={Boolean(checks[`${level.id}:${i}`])} onChange={() => onToggle(level.id, i)} />
                      {item}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <button type="button" onClick={onOpenTests}
        className="min-h-11 rounded-lg bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white">Bilgi testlerine git</button>
    </section>
  );
}
